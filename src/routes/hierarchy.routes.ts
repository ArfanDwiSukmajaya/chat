import { Router } from 'express';
import { prisma } from '../lib/prisma';

const router = Router();

// GET /api/hierarchy/gerbang — ambil semua gerbang
router.get('/gerbang', async (req, res) => {
  try {
    const data = await prisma.gerbang.findMany({
      include: { ruas: true }
    });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/hierarchy/ruas — ambil semua ruas
router.get('/ruas', async (req, res) => {
  try {
    const data = await prisma.ruas.findMany({
      include: { regional: true }
    });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
