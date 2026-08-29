import express from 'express';
import {
  getExchangeRates,
  updateExchangeRates,
  getProducts,
  recordStockIn,
  createOrder,
  completeWaitingOrder,
  getWaitingOrders,
  getFinancialReport,
} from '../controllers/shopController.js';
import { authenticateJWT, requireRole } from '../middlewares/authMiddleware.js';
import { ensureShopContext } from '../middlewares/tenantMiddleware.js';

const router = express.Router();

router.use(authenticateJWT);
router.use(ensureShopContext);

// POS & Currency
router.get('/exchange-rates', getExchangeRates);
router.post('/exchange-rates', requireRole(['SHOP_ADMIN']), updateExchangeRates);

// Inventory
router.get('/products', getProducts);
router.post('/stock-in', requireRole(['SHOP_ADMIN']), recordStockIn);

// Orders & Hold Cart
router.post('/orders', createOrder);
router.get('/orders/waiting', getWaitingOrders);
router.patch('/orders/:id/complete', completeWaitingOrder);

// Financial Reports
router.get('/reports', requireRole(['SHOP_ADMIN']), getFinancialReport);

export default router;