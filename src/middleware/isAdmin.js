function isAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ message: "No autenticado." });
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Requiere rol admin." });
  }
  return next();
}

module.exports = { isAdmin };
