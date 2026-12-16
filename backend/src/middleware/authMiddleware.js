const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return res.status(401).json({ message: 'Not authorized, no token' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).populate('department');

    if (!user || !user.isActive) {
      return res.status(403).json({ message: 'Account inactive or not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token invalid or expired' });
  }
};

const authorize = (requiredPermission, requiredDeptCode = null) => {
  return (req, res, next) => {
    const user = req.user;

    // Super Admin always has unrestricted access
    if (user.role === 'SUPER_ADMIN') return next();

    const userDeptCode = user.department ? user.department.code : null;

    // Enforce department boundary
    if (requiredDeptCode && userDeptCode !== requiredDeptCode) {
      if (!user.permissions.includes(requiredPermission)) {
        return res.status(403).json({ message: `Restricted to ${requiredDeptCode} department` });
      }
    }

    // Check exact permission string
    if (!user.permissions.includes(requiredPermission)) {
      return res.status(403).json({ message: `Missing permission: ${requiredPermission}` });
    }

    next();
  };
};

const superAdminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'SUPER_ADMIN') return next();
  return res.status(403).json({ message: 'Super Admin access required' });
};

module.exports = { protect, authorize, superAdminOnly };