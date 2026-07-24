import express from 'express';
import * as adminController from '../controllers/adminController.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import { requireRoles } from '../middlewares/tenantMiddleware.js';
import { createShop } from '../controllers/adminController.js';

const router = express.Router();

router.use(authMiddleware);
router.use(requireRoles(['SUPER_ADMIN']));

router.get('/shops', adminController.getAllShops);
router.patch('/shops/:shopId/toggle-status', adminController.toggleShopStatus);
router.get('/users', adminController.getAllUsers);
router.patch('/users/:userId/toggle-status', adminController.toggleUserStatus);
router.post('/shops', createShop);

export default router;
