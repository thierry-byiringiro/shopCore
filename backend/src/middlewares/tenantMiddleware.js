const resolveShopId = (req) => {
  const headerValue = req.headers['x-shop-id'];
  if (headerValue) {
    const parsed = Number(headerValue);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  }

  return req.user?.shopId ?? req.shop_id ?? null;
};

export const requireRoles = (allowedRoles = []) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Authentication token is required' });
  }

  const role = req.user.role;
  if (!allowedRoles.includes(role)) {
    return res.status(403).json({ message: 'Insufficient permissions' });
  }

  const userShopId = Number(req.user.shopId ?? null);
  const requestedShopId = resolveShopId(req);

  if (role === 'SUPER_ADMIN') {
    req.shop_id = requestedShopId;
    return next();
  }

  if (!userShopId) {
    return res.status(403).json({ message: 'This account is not assigned to a shop' });
  }

  if (requestedShopId && requestedShopId !== userShopId) {
    return res.status(403).json({ message: 'You can only access data for your assigned shop' });
  }

  req.shop_id = userShopId;
  return next();
};

export default function tenantMiddleware(req, res, next) {
  return requireRoles(['SUPER_ADMIN', 'SHOP_OWNER', 'CASHIER'])(req, res, next);
}
