const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const SavedOutfit = require("../models/SavedOutfit");
const authenticate = require("../middleware/auth");

router.use(authenticate);

router.post("/add", async (req, res) => {
  try {
    const { title, products } = req.body || {};
    if (!title || !Array.isArray(products)) return res.status(400).json({ message: "A title and products array are required" });
    if (products.length > 20) return res.status(400).json({ message: "An outfit can contain at most 20 products" });
    const outfit = await SavedOutfit.create({ userId: req.user._id.toString(), title: String(title).slice(0, 160), products });
    return res.status(201).json({ message: "Saved successfully", outfit });
  } catch {
    return res.status(500).json({ message: "Unable to save outfit" });
  }
});

router.get("/", async (req, res) => {
  try {
    const data = await SavedOutfit.find({ userId: req.user._id.toString() }).sort({ createdAt: -1 });
    return res.json(data);
  } catch {
    return res.status(500).json({ message: "Unable to fetch saved outfits" });
  }
});

// Backward-compatible URL shape; ownership is always derived from the verified token.
router.get("/:userId", async (req, res) => {
  try {
    const data = await SavedOutfit.find({ userId: req.user._id.toString() }).sort({ createdAt: -1 });
    return res.json(data);
  } catch {
    return res.status(500).json({ message: "Unable to fetch saved outfits" });
  }
});

router.delete("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid outfit id" });
  try {
    const deleted = await SavedOutfit.findOneAndDelete({ _id: req.params.id, userId: req.user._id.toString() });
    if (!deleted) return res.status(404).json({ message: "Outfit not found" });
    return res.json({ message: "Deleted successfully" });
  } catch {
    return res.status(500).json({ message: "Unable to delete outfit" });
  }
});

module.exports = router;
