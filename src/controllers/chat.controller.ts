import { Request, Response } from 'express';
import { sendChat, getMessages, createRfiConversation, getUserConversations } from '../services/chat.service';

/**
 * POST /api/chat/rfi
 * Body: { roId, gerbangId, title }
 * RO membuat RFI baru untuk Gerbang tertentu.
 */
export const createRfi = async (req: Request, res: Response) => {
  const { creatorId, targetId, title } = req.body;

  if (!creatorId || !targetId || !title) {
    res.status(400).json({ success: false, message: 'creatorId, targetId, dan title wajib diisi.' });
    return;
  }

  try {
    const conversation = await createRfiConversation(creatorId, targetId, title);

    // [Socket.io] Beritahu semua pihak yang berhak
    const io = req.app.get('io');
    if (io) {
      // 1. Selalu kirim ke room Ruas (agar para RO tahu)
      io.to(`location:ruas:${conversation.ruasId}`).emit('new_thread', conversation);
      
      // 2. Jika ada Gerbang-nya, kirim juga ke room Gerbang (agar para MT tahu)
      if (conversation.gerbangId) {
        io.to(`location:gerbang:${conversation.gerbangId}`).emit('new_thread', conversation);
      }
    }

    res.status(201).json({ success: true, data: conversation });
  } catch (error: any) {
    console.error('[createRfi] Error:', error);
    res.status(error.message.includes('NOT_FOUND') ? 404 : 403).json({ success: false, message: error.message });
  }
};


/**
 * GET /api/chat/list/:userId
 * Ambil semua RFI (Conversation) yang melibatkan user ini.
 */
export const listConversations = async (req: Request, res: Response) => {
  const userId = req.params.userId as string;

  try {
    const conversations = await getUserConversations(userId);
    res.status(200).json({ success: true, data: conversations });
  } catch (error) {
    console.error('[listConversations] Error:', error);
    res.status(500).json({ success: false, message: 'Terjadi kesalahan di server.' });
  }
};

/**
 * POST /api/chat/send
 * Body: { senderId, conversationId, content }
 *
 * FE hanya perlu tahu conversationId (dari step openConversation).
 * Tidak perlu kirim recipientId lagi!
 */
export const sendMessage = async (req: Request, res: Response) => {
  const { senderId, conversationId, content } = req.body;

  if (!senderId || !conversationId || !content) {
    res.status(400).json({
      success: false,
      message: 'senderId, conversationId, dan content wajib diisi.',
    });
    return;
  }

  try {
    const message = await sendChat(senderId, conversationId, content);

    // [Socket.io] Broadcast pesan baru ke semua user di room ini
    const io = req.app.get('io');
    if (io) {
      io.to(conversationId).emit('new_message', message);
    }

    res.status(201).json({ success: true, message: 'Pesan berhasil dikirim.', data: message });
  } catch (error: any) {
    console.error('[sendMessage] Error:', error);
    const isNotFound = error.message === 'Conversation tidak ditemukan.';
    res.status(isNotFound ? 404 : 500).json({
      success: false,
      message: error.message || 'Terjadi kesalahan di server.',
    });
  }
};

/**
 * GET /api/chat/messages/:conversationId
 * Ambil semua pesan dalam satu conversation (room)
 */
export const fetchMessages = async (req: Request, res: Response) => {
  const conversationId = req.params.conversationId as string;

  if (!conversationId) {
    res.status(400).json({ success: false, message: 'conversationId wajib diisi.' });
    return;
  }

  try {
    const messages = await getMessages(conversationId);
    res.status(200).json({ success: true, data: messages });
  } catch (error) {
    console.error('[fetchMessages] Error:', error);
    res.status(500).json({ success: false, message: 'Terjadi kesalahan di server.' });
  }
};
