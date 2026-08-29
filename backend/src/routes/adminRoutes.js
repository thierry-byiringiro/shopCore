import express from 'express';
import { getAllShops, createShop, toggleShopStatus } from '../controllers/adminController.js';
import { authenticateJWT, requireRole } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(authenticateJWT);
router.use(requireRole(['SUPER_ADMIN']));

router.get('/shops', getAllShops);
router.post('/shops', createShop);
router.patch('/shops/:id/status', toggleShopStatus);

export default router;