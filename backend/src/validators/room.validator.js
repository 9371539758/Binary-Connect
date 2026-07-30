const roomRules = [
  {
    test: (r) => !r,
    message: "Room name is required",
  },
  {
    test: (r) => r.trim().length < 3,
    message: "Room name must be at least 3 characters",
  },
  {
    test: (r) => r.trim().length > 30,
    message: "Room name must be under 30 characters",
  },
  {
    test: (r) => !/^[a-zA-Z0-9_ ]+$/.test(r),
    message: "Room name can only contain letters, numbers, underscore, spaces",
  },
];

export const validateRoom = (req, res, next) => {
  const { roomName } = req.body;

  for (const rule of roomRules) {
    if (rule.test(roomName)) {
      return res.status(400).json({ message: rule.message });
    }
  }

  next();
};