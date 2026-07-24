import bcrypt from 'bcrypt';
import prisma from '../prismaClient.js';

export const getAllShops = async (req, res) => {
  try {
    const shops = await prisma.shop.findMany({
      include: {
        owner: true,
      },
    });

    return res.status(200).json(shops);
  } catch (error) {
    console.error('adminController.getAllShops error:', error);
    return res.status(500).json({ message: 'Unable to fetch shops' });
  }
};

export const toggleShopStatus = async (req, res) => {
  try {
    const shopId = Number(req.body.shopId ?? req.params.shopId);
    if (!shopId) {
      return res.status(400).json({ message: 'shopId is required' });
    }

    const shop = await prisma.shop.findUnique({
      where: { id: shopId },
    });

    if (!shop) {
      return res.status(404).json({ message: 'Shop not found' });
    }

    const updatedShop = await prisma.shop.update({
      where: { id: shopId },
      data: { isActive: !shop.isActive },
    });

    return res.status(200).json(updatedShop);
  } catch (error) {
    console.error('adminController.toggleShopStatus error:', error);
    return res.status(500).json({ message: 'Unable to toggle shop status' });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany();
    return res.status(200).json(users);
  } catch (error) {
    console.error('adminController.getAllUsers error:', error);
    return res.status(500).json({ message: 'Unable to fetch users' });
  }
};

export const toggleUserStatus = async (req, res) => {
  try {
    const userId = Number(req.body.userId ?? req.params.userId);
    if (!userId) {
      return res.status(400).json({ message: 'userId is required' });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { isActive: !user.isActive },
    });

    return res.status(200).json(updatedUser);
  } catch (error) {
    console.error('adminController.toggleUserStatus error:', error);
    return res.status(500).json({ message: 'Unable to toggle user status' });
  }
};

export const createShop = async (req, res) => {
  try {
    const { shopName, ownerName, ownerEmail, ownerPassword } = req.body;
    
    if (!shopName || !ownerName || !ownerEmail || !ownerPassword) {
      return res.status(400).json({ message: 'All fields (Shop Name, Owner Name, Email, Password) are required.' });
    }

    // 1. Check if the email is already in use
    const existingUser = await prisma.user.findUnique({ where: { email: ownerEmail } });
    if (existingUser) {
      return res.status(400).json({ message: 'A user with this email already exists.' });
    }

    // 2. Hash the default password
    const hashedPassword = await bcrypt.hash(ownerPassword, 10);

    // 3. Create the User and Shop in a sequential flow
    const newUser = await prisma.user.create({
      data: {
        name: ownerName,
        email: ownerEmail,
        password: hashedPassword,
        role: 'SHOP_OWNER',
        isActive: true,
      },
    });

    const newShop = await prisma.shop.create({
      data: {
        name: shopName,
        ownerId: newUser.id,
        isActive: true,
      },
    });

    await prisma.user.update({
      where: { id: newUser.id },
      data: { shopId: newShop.id },
    });

    return res.status(201).json(newShop);
  } catch (error) {
    console.error('adminController.createShop error:', error);
    return res.status(500).json({ message: 'Unable to create shop and owner credentials.' });
  }
};