const User = require("../models/User");
const bcrypt = require("bcryptjs");
const { isDemoMode } = require("../config/runtime");
const { createUser, findUserByEmail } = require("../config/demoStore");

exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const existingUser = isDemoMode()
      ? findUserByEmail(email)
      : await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = isDemoMode()
      ? createUser({
          name,
          email,
          password: hashedPassword,
          role,
        })
      : await User.create({
          name,
          email,
          password: hashedPassword,
          role,
        });

    res.status(201).json(user);

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
