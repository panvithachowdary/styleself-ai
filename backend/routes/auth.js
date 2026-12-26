const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const userResponse = require("../utils/userResponse");

const publicFields = ["name", "email", "gender", "skinTone", "bodyType", "bodyShape", "height", "size", "topSize", "bottomSize", "shoeSize", "budget", "aesthetics", "pinterest"];

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, ...profile } = req.body || {};
    if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required" });
    if (typeof password !== "string" || password.length < 8 || password.length > 128) return res.status(400).json({ message: "Password must be 8-128 characters" });
    const normalizedEmail = String(email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return res.status(400).json({ message: "Enter a valid email address" });
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) return res.status(409).json({ message: "User already exists" });
    const safeProfile = Object.fromEntries(publicFields.filter((key) => key !== "name" && key !== "email").map((key) => [key, profile[key]]).filter(([, value]) => value !== undefined));
    const user = await User.create({ name: String(name).trim(), email: normalizedEmail, ...safeProfile, password: await bcrypt.hash(password, 12) });
    return res.status(201).json({ message: "User registered successfully", user: userResponse(user) });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "User already exists" });
    return res.status(500).json({ message: "Unable to register user" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ message: "Email and password are required" });
    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: "Invalid email or password" });
    const secret = process.env.JWT_SECRET;
    if (!secret) return res.status(500).json({ message: "Authentication is not configured" });
    const token = jwt.sign({ id: user._id.toString() }, secret, { expiresIn: process.env.JWT_EXPIRES_IN || "7d", algorithm: "HS256" });
    return res.json({ token, user: userResponse(user) });
  } catch {
    return res.status(500).json({ message: "Unable to log in" });
  }
});

module.exports = router;
