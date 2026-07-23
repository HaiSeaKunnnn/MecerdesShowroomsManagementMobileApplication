const jwt = require('jsonwebtoken');

/**
 * Verify JWT and attach req.user = { id, username, role, showroom_id }
 */
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, username, role, showroom_id }
    next();
  } catch (err) {
    return res.status(403).json({ success: false, message: 'Invalid or expired token' });
  }
};

/**
 * Inject req.scopedShowroomId:
 *   - admin/ceo → null (no restriction; may optionally use ?showroom_id= from query)
 *   - manager → their showroom_id from JWT  (client param ignored)
 *   - staff   → their showroom_id from JWT  (client param ignored)
 *
 * Must run AFTER authMiddleware.
 */
const scopeToShowroom = (req, res, next) => {
  const { role, showroom_id } = req.user;
  if (role === 'admin' || role === 'ceo') {
    // Admin/CEO may pass an optional filter; if absent → sees everything
    const qParam = req.query.showroom_id;
    req.scopedShowroomId = qParam ? parseInt(qParam, 10) : null;
  } else {
    // Manager / Staff: enforce their own showroom, never trust client
    req.scopedShowroomId = showroom_id;
  }
  next();
};

/**
 * Guard that allows only the listed roles through.
 * Usage: requireRole('admin')  or  requireRole('admin', 'manager')
 */
const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: `Yêu cầu quyền: ${roles.join(' hoặc ')}`,
    });
  }
  next();
};

/** Convenience: admin only */
const adminOnly = requireRole('admin');

/** Convenience: admin or manager */
const managerOrAbove = requireRole('admin', 'manager');

module.exports = { authMiddleware, scopeToShowroom, requireRole, adminOnly, managerOrAbove };

