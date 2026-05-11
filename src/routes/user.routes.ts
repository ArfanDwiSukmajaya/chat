import { Router } from 'express';
import { listUsers } from '../controllers/user.controller';

const router = Router();

// GET /api/users?excludeId=<uuid> — ambil daftar user untuk dipilih sebagai recipient
router.get('/', listUsers);

export default router;
