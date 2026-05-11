import { prisma } from '../lib/prisma';
import redis from '../lib/redis';

/**
 * Mencari semua conversation (RFI) yang relevan untuk seorang user berdasarkan ATURAN ISOLASI.
 */
export const getUserConversations = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { ruas: true, gerbang: true }
  });

  if (!user) return [];

  let whereClause: any = {};

  if (user.role === 'MT' && user.gerbangId) {
    // MT hanya melihat RFI yang ada di Gerbang-nya (dibuat oleh RO)
    whereClause = { gerbangId: user.gerbangId };
  } else if (user.role === 'RO') {
    whereClause = {
      OR: [
        // 1. RFI yang dia buat sendiri (untuk MT di Gerbang)
        { startedById: userId },
        // 2. RFI yang dibuat oleh Regional untuk Ruas-nya
        { ruasId: user.ruasId, startedBy: { role: 'Regional' } }
      ]
    };
  } else if (user.role === 'Regional') {
    // Regional HANYA melihat RFI yang dia buat sendiri (untuk para RO)
    whereClause = { startedById: userId };
  }

  return prisma.conversation.findMany({
    where: whereClause,
    include: {
      startedBy:   { select: { id: true, fullName: true, role: true } },
      ruas:        { select: { id: true, name: true, regionalId: true } },
      gerbang:     { select: { id: true, name: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
};

/**
 * Membuat RFI baru (Room Chat Baru).
 * - Jika RO: harus pilih Gerbang (untuk MT).
 * - Jika Regional: harus pilih Ruas (untuk RO).
 */
export const createRfiConversation = async (
  creatorId: string, 
  targetId: string, // Bisa gerbangId atau ruasId
  title: string
) => {
  const creator = await prisma.user.findUnique({ where: { id: creatorId } });
  if (!creator) throw new Error('USER_NOT_FOUND');

  let data: any = { title, startedById: creatorId };

  if (creator.role === 'RO') {
    // RO membuat chat untuk Gerbang (Target: MT)
    const gerbang = await prisma.gerbang.findUnique({ where: { id: targetId } });
    if (!gerbang) throw new Error('GERBANG_NOT_FOUND');
    data.gerbangId = targetId;
    data.ruasId = gerbang.ruasId;
  } else if (creator.role === 'Regional') {
    // Regional membuat chat untuk Ruas (Target: RO)
    const ruas = await prisma.ruas.findUnique({ where: { id: targetId } });
    if (!ruas) throw new Error('RUAS_NOT_FOUND');
    data.ruasId = targetId;
    // gerbangId tetap null karena ini level Ruas (untuk para RO)
  } else {
    throw new Error('ROLE_RESTRICTION: Hanya RO atau Regional yang bisa membuat RFI.');
  }

  return prisma.conversation.create({
    data,
    include: {
      startedBy: { select: { id: true, fullName: true, role: true } },
      ruas:      { select: { id: true, name: true } },
      gerbang:   { select: { id: true, name: true } },
    },
  });
};

/**
 * Kirim pesan ke dalam sebuah conversation (room).
 */
export const sendChat = async (
  senderId: string,
  conversationId: string,
  content: string,
) => {
  // Buat pesan
  return prisma.message.create({
    data: { content, senderId, conversationId },
    include: {
      sender: { select: { id: true, username: true, fullName: true, role: true } },
    },
  });
};

/**
 * Ambil semua pesan dalam satu conversation (room).
 */
export const getMessages = async (conversationId: string) => {
  return prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: 'asc' },
    include: {
      sender: { select: { id: true, username: true, fullName: true, role: true } },
    },
  });
};

