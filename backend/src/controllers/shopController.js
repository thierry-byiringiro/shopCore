import prisma from '../prismaClient.js';

// --- Exchange Rates ---
export const getExchangeRates = async (req, res, next) => {
  try {
    const rates = await prisma.exchangeRate.findMany({
      where: { shopId: req.shopId },
    });
    res.json(rates);
  } catch (error) {
    next(error);
  }
};

export const updateExchangeRates = async (req, res, next) => {
  try {
    const { rates } = req.body; // array of { currencyCode, rateToBase }
    for (const r of rates) {
      await prisma.exchangeRate.upsert({
        where: { shopId_currencyCode: { shopId: req.shopId, currencyCode: r.currencyCode } },
        update: { rateToBase: r.rateToBase },
        create: { shopId: req.shopId, currencyCode: r.currencyCode, rateToBase: r.rateToBase },
      });
    }
    res.json({ message: 'Exchange rates updated successfully' });
  } catch (error) {
    next(error);
  }
};

// --- Product Catalog & Stock-In ---
export const getProducts = async (req, res, next) => {
  try {
    const products = await prisma.product.findMany({
      where: { shopId: req.shopId },
      orderBy: { name: 'asc' },
    });
    res.json(products);
  } catch (error) {
    next(error);
  }
};

export const recordStockIn = async (req, res, next) => {
  try {
    const { productId, sku, name, costPrice, sellingPrice, defaultCurrency, quantity, supplierName } = req.body;

    let targetProductId = productId;

    await prisma.$transaction(async (tx) => {
      if (targetProductId) {
        // Restocking an existing product
        await tx.product.update({
          where: { id: targetProductId, shopId: req.shopId },
          data: {
            currentStock: { increment: parseInt(quantity, 10) },
            costPrice: costPrice !== undefined ? costPrice : undefined,
            sellingPrice: sellingPrice !== undefined ? sellingPrice : undefined,
          },
        });
      } else {
        // Creating a new SKU stock entry
        const newProduct = await tx.product.create({
          data: {
            shopId: req.shopId,
            sku,
            name,
            costPrice,
            sellingPrice,
            defaultCurrency: defaultCurrency || 'RWF',
            currentStock: parseInt(quantity, 10),
          },
        });
        targetProductId = newProduct.id;
      }

      await tx.stockInRecord.create({
        data: {
          shopId: req.shopId,
          productId: targetProductId,
          quantity: parseInt(quantity, 10),
          unitCost: costPrice,
          supplierName,
        },
      });
    });

    res.json({ message: 'Stock-in logged successfully' });
  } catch (error) {
    next(error);
  }
};

// --- Orders & Hold/Waiting Cart Mechanism ---
export const createOrder = async (req, res, next) => {
  try {
    const { items, status, paymentMethod, orderNumber } = req.body;
    // status can be 'PAID' or 'PENDING_PAYMENT' (Hold/Waiting)

    const rates = await prisma.exchangeRate.findMany({ where: { shopId: req.shopId } });
    const rateMap = {};
    rates.forEach((r) => { rateMap[r.currencyCode] = Number(r.rateToBase); });

    let totalBase = 0;
    const itemData = items.map((i) => {
      const rate = rateMap[i.currencyCode] || 1;
      const totalInBase = Number(i.unitPrice) * Number(i.quantity) * rate;
      totalBase += totalInBase;
      return {
        productId: i.productId || null,
        productName: i.productName,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        currencyCode: i.currencyCode,
        exchangeRateUsed: rate,
        totalInBase,
      };
    });

    const generatedOrderNum = orderNumber || `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const order = await prisma.$transaction(async (tx) => {
      const createdOrder = await tx.order.create({
        data: {
          shopId: req.shopId,
          cashierId: req.user.id,
          orderNumber: generatedOrderNum,
          status: status || 'PAID',
          totalBaseCurrency: totalBase,
          paymentMethod: paymentMethod || 'CASH',
          items: { create: itemData },
        },
        include: { items: true },
      });

      // If PAID immediately, deduct inventory stock
      if (status === 'PAID') {
        for (const it of items) {
          if (it.productId) {
            await tx.product.update({
              where: { id: it.productId, shopId: req.shopId },
              data: { currentStock: { decrement: it.quantity } },
            });
          }
        }
      }

      return createdOrder;
    });

    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
};

export const completeWaitingOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { paymentMethod } = req.body;

    const existingOrder = await prisma.order.findUnique({
      where: { id: parseInt(id, 10) },
      include: { items: true },
    });

    if (!existingOrder || existingOrder.shopId !== req.shopId) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (existingOrder.status === 'PAID') {
      return res.status(400).json({ error: 'Order is already marked as paid' });
    }

    const completed = await prisma.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id: existingOrder.id },
        data: {
          status: 'PAID',
          paymentMethod: paymentMethod || existingOrder.paymentMethod,
        },
        include: { items: true },
      });

      // Deduct stock upon final payment confirmation
      for (const it of existingOrder.items) {
        if (it.productId) {
          await tx.product.update({
            where: { id: it.productId, shopId: req.shopId },
            data: { currentStock: { decrement: it.quantity } },
          });
        }
      }

      return updated;
    });

    res.json(completed);
  } catch (error) {
    next(error);
  }
};

export const getWaitingOrders = async (req, res, next) => {
  try {
    const waitingOrders = await prisma.order.findMany({
      where: { shopId: req.shopId, status: 'PENDING_PAYMENT' },
      include: { items: true, cashier: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(waitingOrders);
  } catch (error) {
    next(error);
  }
};

// --- Financial Analytics & Income Reports ---
export const getFinancialReport = async (req, res, next) => {
  try {
    const { range = 'daily', date } = req.query;
    const targetDate = date ? new Date(date) : new Date();

    let startDate = new Date(targetDate);
    let endDate = new Date(targetDate);

    if (range === 'daily') {
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(23, 59, 59, 999);
    } else if (range === 'weekly') {
      const day = startDate.getDay();
      const diff = startDate.getDate() - day + (day === 0 ? -6 : 1);
      startDate.setDate(diff);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);
    } else if (range === 'monthly') {
      startDate.setDate(1);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0, 23, 59, 59, 999);
    } else if (range === 'annual') {
      startDate = new Date(startDate.getFullYear(), 0, 1, 0, 0, 0, 0);
      endDate = new Date(startDate.getFullYear(), 11, 31, 23, 59, 59, 999);
    }

    const paidOrders = await prisma.order.findMany({
      where: {
        shopId: req.shopId,
        status: 'PAID',
        createdAt: { gte: startDate, lte: endDate },
      },
      include: {
        items: {
          include: { product: true },
        },
      },
    });

    let totalRevenue = 0;
    let totalCost = 0;
    const currencyBreakdown = {};

    paidOrders.forEach((ord) => {
      totalRevenue += Number(ord.totalBaseCurrency);
      ord.items.forEach((it) => {
        const itemCostInBase = it.product ? Number(it.product.costPrice) * it.quantity * Number(it.exchangeRateUsed) : 0;
        totalCost += itemCostInBase;

        if (!currencyBreakdown[it.currencyCode]) {
          currencyBreakdown[it.currencyCode] = 0;
        }
        currencyBreakdown[it.currencyCode] += Number(it.unitPrice) * it.quantity;
      });
    });

    res.json({
      period: range,
      startDate,
      endDate,
      orderCount: paidOrders.length,
      totalRevenueBase: totalRevenue,
      totalCostBase: totalCost,
      netIncomeBase: totalRevenue - totalCost,
      currencyBreakdown,
      orders: paidOrders,
    });
  } catch (error) {
    next(error);
  }
};