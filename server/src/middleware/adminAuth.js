// Purpose: protect admin-only actions (change status, delete) with a simple secret key.
// Connects to: used in routes/complaintRoutes.js.
// Limitation: this is a learning-level check, not real user login. For a real
// product you would use accounts and tokens (for example JWT).

function requireAdminKey(req, res, next) {
  const sentKey = req.header("x-admin-key");

  if (!process.env.ADMIN_KEY || sentKey !== process.env.ADMIN_KEY) {
    return res.status(401).json({ message: "Admin key is missing or wrong" });
  }
  next();
}

module.exports = requireAdminKey;
