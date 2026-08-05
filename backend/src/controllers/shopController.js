import bcrypt from 'bcrypt';
import { z } from 'zod';
import prisma from '../prismaClient.js';

const isValidQuantity = (value) => Number.isInteger(Number(value)) && Number(value) >= 0;
const saleItemSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().positive(),
});
const processSaleSchema = z.object({
  items: z.array(saleItemSchema).min(1),
});

export const createProduct = async (req, res, next) => {
  try {
    const shopId = Number(req.shop_id);
    const { name, price, quantity } = req.body;

    if (!shopId || !name || price == null || quantity == null) {
      return res.status(400).json({ message: 'shopId, name, price, and quantity are required' });
    }

    if (!isValidQuantity(quantity) || Number(quantity) < 0) {
      return res.status(400).json({ message: 'Quantity must be a non-negative integer' });
    }

    const product = await prisma.product.create({
      data: {
        name,
        price: Number(price),
        quantity: Number(quantity),
        shopId,
      },
    });

    return res.status(201).json(product);
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const shopId = Number(req.shop_id);
    const productId = Number(req.params.productId);
    const { name, price, quantity } = req.body;

    if (!shopId || !productId) {
      return res.status(400).json({ message: 'shopId and productId are required' });
    }

    const existing = await prisma.product.findFirst({
      where: {
        id: productId,
        shopId,
      },
    });

    if (!existing) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (price !== undefined) updateData.price = Number(price);
    if (quantity !== undefined) {
      if (!isValidQuantity(quantity)) {
        return res.status(400).json({ message: 'Quantity must be a non-negative integer' });
      }
      updateData.quantity = Number(quantity);
    }

    const product = await prisma.product.update({
      where: { id: productId },
      data: updateData,
    });

    return res.status(200).json(product);
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const shopId = Number(req.shop_id);
    const productId = Number(req.params.productId);

    if (!shopId || !productId) {
      return res.status(400).json({ message: 'shopId and productId are required' });
    }

    const existing = await prisma.product.findFirst({
      where: {
        id: productId,
        shopId,
      },
    });

    if (!existing) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await prisma.product.delete({ where: { id: productId } });
    return res.status(200).json({ message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const getInventory = async (req, res, next) => {
  try {
    const shopId = Number(req.shop_id);
    if (!shopId) {
      return res.status(400).json({ message: 'shopId is required' });
    }

    const products = await prisma.product.findMany({
      where: { shopId },
    });

    return res.status(200).json(products);
  } catch (error) {
    next(error);
  }
};

export const createCashier = async (req, res, next) => {
  try {
    const currentUser = req.user;
    const shopId = Number(req.shop_id || currentUser?.shopId);
    const { email, password, name } = req.body;

    if (!currentUser || currentUser.role !== 'SHOP_OWNER') {
      return res.status(403).json({ message: 'Only SHOP_OWNER can create cashiers' });
    }

    if (!shopId || !email || !password || !name) {
      return res.status(400).json({ message: 'email, password, name, and a valid shopId are required' });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({ message: 'Email is already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const cashier = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: 'CASHIER',
        shopId,
      },
    });

    const { password: removedPassword, ...safeCashier } = cashier;
    return res.status(201).json(safeCashier);
  } catch (error) {
    next(error);
  }
};

export const getReports = async (req, res, next) => {
  try {
    const shopId = Number(req.shop_id);
    if (!shopId) {
      return res.status(400).json({ message: 'shopId is required' });
    }

    const { startDate, endDate } = req.query;

    // Default to the last 30 days if no range is supplied
    const rangeEnd = endDate ? new Date(`${endDate}T23:59:59.999Z`) : new Date();
    const rangeStart = startDate
      ? new Date(`${startDate}T00:00:00.000Z`)
      : new Date(rangeEnd.getTime() - 29 * 24 * 60 * 60 * 1000);

    if (Number.isNaN(rangeStart.getTime()) || Number.isNaN(rangeEnd.getTime())) {
      return res.status(400).json({ message: 'startDate and endDate must be valid dates' });
    }

    const sales = await prisma.sale.findMany({
      where: {
        shopId,
        createdAt: {
          gte: rangeStart,
          lte: rangeEnd,
        },
      },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    // Daily breakdown: revenue + order count per calendar day (UTC)
    const dailyMap = new Map();
    // Top products: aggregate quantity sold + revenue per product
    const productMap = new Map();

    let totalRevenue = 0;

    for (const sale of sales) {
      const dayKey = sale.createdAt.toISOString().slice(0, 10);
      const dayEntry = dailyMap.get(dayKey) || { date: dayKey, revenue: 0, orders: 0 };
      dayEntry.revenue += sale.total;
      dayEntry.orders += 1;
      dailyMap.set(dayKey, dayEntry);

      totalRevenue += sale.total;

      for (const item of sale.items) {
        const key = item.productId;
        const productEntry = productMap.get(key) || {
          productId: item.productId,
          name: item.product?.name || 'Unknown product',
          quantitySold: 0,
          revenue: 0,
        };
        productEntry.quantitySold += item.quantity;
        productEntry.revenue += item.price * item.quantity;
        productMap.set(key, productEntry);
      }
    }

    const dailyBreakdown = Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date));
    const topProducts = Array.from(productMap.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    const totalOrders = sales.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    return res.status(200).json({
      range: {
        startDate: rangeStart.toISOString().slice(0, 10),
        endDate: rangeEnd.toISOString().slice(0, 10),
      },
      summary: {
        totalRevenue,
        totalOrders,
        averageOrderValue,
      },
      dailyBreakdown,
      topProducts,
    });
  } catch (error) {
    next(error);
  }
};

export const processSale = async (req, res, next) => {
  try {
    const shopId = Number(req.shop_id);
    const parsed = processSaleSchema.safeParse(req.body);

    if (!shopId) {
      return res.status(400).json({ message: 'shopId is required' });
    }

    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0]?.message || 'Invalid sale payload' });
    }

    const items = parsed.data.items;
    const normalizedItems = items.reduce((acc, item) => {
      const productId = Number(item.productId);
      const quantity = Number(item.quantity);

      if (!productId || quantity <= 0 || !Number.isInteger(quantity)) {
        return acc;
      }

      const existing = acc.get(productId);
      if (existing) {
        existing.quantity += quantity;
      } else {
        acc.set(productId, { productId, quantity });
      }

      return acc;
    }, new Map());

    if (normalizedItems.size === 0) {
      return res.status(400).json({ message: 'items must include valid productId and quantity values' });
    }

    const productIds = Array.from(normalizedItems.keys());
    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
        shopId,
      },
    });

    if (products.length !== productIds.length) {
      return res.status(400).json({ message: 'One or more products are invalid for this shop' });
    }

    const saleItems = [];
    let total = 0;

    for (const product of products) {
      const item = normalizedItems.get(product.id);
      if (!item) {
        continue;
      }

      if (product.quantity < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for product ${product.name}`,
        });
      }

      total += item.quantity * product.price;
      saleItems.push({
        productId: product.id,
        quantity: item.quantity,
        price: product.price,
      });
    }

    const sale = await prisma.$transaction(async (tx) => {
      const updatePromises = saleItems.map((saleItem) =>
        tx.product.update({
          where: { id: saleItem.productId },
          data: {
            quantity: {
              decrement: saleItem.quantity,
            },
          },
        })
      );

      await Promise.all(updatePromises);

      return tx.sale.create({
        data: {
          total,
          shopId,
          items: {
            create: saleItems.map((saleItem) => ({
              productId: saleItem.productId,
              quantity: saleItem.quantity,
              price: saleItem.price,
            })),
          },
        },
      });
    });

    return res.status(201).json(sale);
  } catch (error) {
    next(error);
  }
};
