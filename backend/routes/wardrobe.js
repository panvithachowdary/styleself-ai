const express = require("express");
const router = express.Router();
const Wardrobe = require("../models/Wardrobe");
const authenticate = require("../middleware/auth");

router.use(authenticate);

router.post("/add", async (req, res) => {
  try {
    const { image, category, color, size, style, occasion } = req.body || {};
    if (!image || !category || !color || !size || !style || !occasion) return res.status(400).json({ message: "All wardrobe item fields are required" });
    if (typeof image !== "string" || image.length > 7_000_000) return res.status(413).json({ message: "Image payload is too large" });
    const item = await Wardrobe.create({ userId: req.user._id.toString(), image, category, color, size, style, occasion });
    return res.status(201).json({ message: "Wardrobe item saved", item });
  } catch {
    return res.status(500).json({ message: "Unable to save wardrobe item" });
  }
});

router.get("/", async (req, res) => {
  try {
    const items = await Wardrobe.find({ userId: req.user._id.toString() });
    return res.json(items);
  } catch {
    return res.status(500).json({ message: "Unable to fetch wardrobe items" });
  }
});

// Backward-compatible URL shape; requested userId is ignored for authorization.
router.get("/:userId", async (req, res) => {
  try {
    const items = await Wardrobe.find({ userId: req.user._id.toString() });
    return res.json(items);
  } catch {
    return res.status(500).json({ message: "Unable to fetch wardrobe items" });
  }
});

module.exports = router;
