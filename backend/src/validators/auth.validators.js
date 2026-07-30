export const validateUsername = (req, res, next) => {
  const { username } = req.body;

  if (!username) {
    return res.status(400).json({ message: "Username is required" });
  }

  if (username.trim().length < 3) {
    return res.status(400).json({ message: "Username must be at least 3 characters" });
  }

  if (username.trim().length > 20) {
    return res.status(400).json({ message: "Username must be under 20 characters" });
  }

  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return res.status(400).json({ message: "Username can only contain letters, numbers, underscore" });
  }

  next();
};
