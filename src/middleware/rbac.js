export function allowRoles(...roles) {
  return function (req, res, next) {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: insufficient role' });
    }
    return next();
  };
}

export function allowSelfOrAdmin() {
  return function (req, res, next) {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    if (req.user.role === 'admin' || req.user.id === req.params.id) {
      return next();
    }
    return res.status(403).json({ error: 'Forbidden' });
  }
}
