const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const authRoutes = require("./routes/auth");
const styleRoutes = require("./routes/style");
const wardrobeRoutes = require("./routes/wardrobe");
const shoppingRoutes = require("./routes/shopping");
const savedRoutes = require("./routes/saved");
const rateLimit = require("./utils/rateLimit");

const app = express();
app.disable("x-powered-by");
app.use(cors({ origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",").map((v) => v.trim()) : true }));
app.use(express.json({ limit: "8mb" }));
app.use(express.urlencoded({ limit: "1mb", extended: true }));
app.use("/uploads", express.static("uploads"));

app.get("/", (_req, res) => res.json({ message: "StyleSelf backend running" }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: "Too many authentication attempts. Try again later." }), authRoutes);
app.use("/api/style", rateLimit({ windowMs: 60 * 1000, max: 20 }), styleRoutes);
app.use("/api/wardrobe", wardrobeRoutes);
app.use("/api/shopping", rateLimit({ windowMs: 60 * 1000, max: 30 }), shoppingRoutes);
app.use("/api/saved", savedRoutes);

const PORT = Number(process.env.PORT) || 5000;
if (require.main === module) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => app.listen(PORT, () => console.log(`Server running on port ${PORT}`)))
    .catch((err) => { console.error("MongoDB connection failed:", err.message); process.exit(1); });
}

module.exports = app;
