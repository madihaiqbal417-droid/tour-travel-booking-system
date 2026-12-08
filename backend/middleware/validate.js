// Checks that the listed fields exist and are not empty
const requireFields = (fields) => {
  return (req, res, next) => {
    const body = req.body || {};

    const missing = fields.filter((field) => {
      return (
        body[field] === undefined ||
        body[field] === null ||
        String(body[field]).trim() === ""
      );
    });

    if (missing.length > 0) {
      return res.status(400).json({
        message: `Missing required field(s): ${missing.join(", ")}`
      });
    }

    next();
  };
};

// Checks the rules for the register form
const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body || {};

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!name || name.trim().length < 2) {
    return res.status(400).json({ message: "Name must be at least 2 characters" });
  }

  if (!email || !emailPattern.test(email)) {
    return res.status(400).json({ message: "Enter a valid email address" });
  }

  if (!password || password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  next();
};

module.exports = { requireFields, validateRegister };