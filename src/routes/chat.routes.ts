import { Router } from 'express';
import { sendMessage, fetchMessages, createRfi, listConversations } from '../controllers/chat.controller';

const router = Router();

// POST /api/chat/rfi — RO buat RFI baru (otomatis cari MT)
router.post('/rfi', createRfi);

// GET /api/chat/list/:userId — daftar RFI untuk user tertentu
router.get('/list/:userId', listConversations);

// POST /api/chat/send — kirim pesan ke dalam room
router.post('/send', sendMessage);

// GET /api/chat/messages/:conversationId — ambil riwayat pesan
router.get('/messages/:conversationId', fetchMessages);

export default router;
