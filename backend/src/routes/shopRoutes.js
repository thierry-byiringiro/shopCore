import express from 'express';
import * as shopController from '../controllers/shopController.js';
import authMiddleware from '../middlewares/authMiddleware.js';
import tenantMiddleware from '../middlewares/tenantMiddleware.js';

const router = express.Router();

router.use(authMiddleware);
router.use(tenantMiddleware);

router.get('/inventory', shopController.getInventory);
router.get('/reports', shopController.getReports);
router.post('/products', shopController.createProduct);
router.put('/products/:productId', shopController.updateProduct);
router.delete('/products/:productId', shopController.deleteProduct);
router.post('/cashiers', shopController.createCashier);
router.post('/processSale', shopController.processSale);

export default router;
