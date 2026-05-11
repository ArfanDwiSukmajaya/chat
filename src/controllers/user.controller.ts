import { Request, Response } from 'express';
import { getAllUsers } from '../services/user.service';

/**
 * GET /api/users?excludeId=<uuid>
 * Ambil semua user. Kirim excludeId (= ID diri sendiri) supaya
 * tidak muncul di daftar penerima pesan.
 */
export const listUsers = async (req: Request, res: Response) => {
  const excludeId = req.query.excludeId as string | undefined;

  try {
    const users = await getAllUsers(excludeId);
    res.status(200).json({ success: true, data: users });
  } catch (error) {
    console.error('[listUsers] Error:', error);
    res.status(500).json({ success: false, message: 'Terjadi kesalahan di server.' });
  }
};
