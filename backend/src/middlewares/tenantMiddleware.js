export const ensureShopContext = (req, res, next) => {
  if (req.user.role === 'SUPER_ADMIN') {
    return next();
  }

  if (!req.user.shopId) {
    return res.status(400).json({ error: 'User does not belong to any shop' });
  }

  req.shopId = req.user.shopId;
  next();
};