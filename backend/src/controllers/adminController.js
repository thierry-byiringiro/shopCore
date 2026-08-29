import bcrypt from 'bcryptjs';
import prisma from '../prismaClient.js';

export const getAllShops = async (req, res, next) => {
  try {
    const shops = await prisma.shop.findMany({
      include: {
        _count: {
          select: { users: true, products: true, orders: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(shops);
  } catch (error) {
    next(error);
  }
};

export const createShop = async (req, res, next) => {
  try {
    const { name, ownerName, phone, baseCurrency, adminEmail, adminPassword } = req.body;
    const passwordHash = await bcrypt.hash(adminPassword || 'password123', 10);

    const shop = await prisma.shop.create({
      data: {
        name,
        ownerName,
        phone,
        baseCurrency: baseCurrency || 'RWF',
        users: {
          create: {
            name: ownerName,
            email: adminEmail,
            passwordHash,
            role: 'SHOP_ADMIN',
          },
        },
        exchangeRates: {
          create: [
            { currencyCode: baseCurrency || 'RWF', rateToBase: 1.0 },
            { currencyCode: 'USD', rateToBase: 1350.0 },
            { currencyCode: 'CDF', rateToBase: 0.5 },
          ],
        },
      },
      include: { users: true },
    });

    res.status(201).json(shop);
  } catch (error) {
    next(error);
  }
};

export const toggleShopStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'ACTIVE' or 'BLOCKED'

    const updated = await prisma.shop.update({
      where: { id: parseInt(id, 10) },
      data: { status },
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
};