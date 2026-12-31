import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = Router();

const sendUser = (res, user) => {
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.json({ token, user: { id: user._id, name: user.name, role: user.role } });
};

router.post("/signup", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || password.length < 6)
      return res.status(400).json({ message: "Sab fields bharo, password kam se kam 6 characters" });

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hash, role });
    sendUser(res, user);
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: "Ye email pehle se registered hai" });
    res.status(500).json({ message: "Signup fail ho gaya" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").toLowerCase().trim();
    const user = await User.findOne({ email });
    const ok = user && (await bcrypt.compare(String(req.body.password || ""), user.password));
    if (!ok) return res.status(400).json({ message: "Email ya password galat hai" });
    sendUser(res, user);
  } catch (err) {
    res.status(500).json({ message: "Login fail ho gaya" });
  }
});

export default router;