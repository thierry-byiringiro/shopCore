import jwt from 'jsonwebtoken';
import prisma from '../prismaClient.js';

export const authenticateJWT = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Access token required' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret123');
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: { shop: true },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'User account is inactive or not found' });
    }

    if (user.role !== 'SUPER_ADMIN' && user.shop?.status === 'BLOCKED') {
      return res.status(403).json({ error: 'Your shop subscription has been suspended. Please contact administration.' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

export const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Unauthorized role access' });
    }
    next();
  };
};