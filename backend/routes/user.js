import express from "express";
import User from "../models/user.js";
import bcrypt from "bcrypt";
import jwt from 'jsonwebtoken';

const router = express.Router();

router.post("/signup", async (req, res) => {
  console.log(req.body);
  const { username, email, password } = req.body;

  const saltRounds = 10; // tingkat kompleksitas
  const hashedPassword = await bcrypt.hash(password, saltRounds);

  const newUser = new User({
    username,
    email,
    password: hashedPassword, // Catatan: untuk produksi harusnya password di-hash dulu!
  });
  try {
    const savedUser = await newUser.save();
    res.status(201).json(savedUser);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: "Username atau password salah" });
    }
      const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'User atau password salah' });
    }

    // Buat token JWT (payload berisi ID dan username)
    const token = jwt.sign(
      { userId: user._id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    // Buat data user untuk response (exclude password)
    const { password: pwd, ...userData } = user.toObject();

    // Kirim response dengan token dan data user (tanpa password)
    res.json({ token, user: userData });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});


export default router;
