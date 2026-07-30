const activeUsers = new Map();

export const registerUsername = (req, res) => {
  const { username } = req.body;
  const trimmed = username?.trim();

  if (!trimmed) {
    return res.status(400).json({ message: "Username is required" });
  }

  if (activeUsers.has(trimmed)) {
    return res.status(409).json({ message: "Username already taken" });
  }

  activeUsers.set(trimmed, {
    username: trimmed,
    joinedAt: new Date(),
  });

  console.log(`✅ User registered: ${trimmed}`);

  return res.status(201).json({
    message: "Username registered successfully",
    username: trimmed,
  });
};

export const removeUser = (username) => {
  activeUsers.delete(username);
};

export const getActiveUsers = () => [...activeUsers.values()];
