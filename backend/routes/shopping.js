const express = require("express");
const router = express.Router();

router.get("/search", async (req, res) => {
  try {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    if (!q || q.length > 300) return res.status(400).json({ message: "A search query of 1-300 characters is required" });
    if (!process.env.SERPAPI_KEY) return res.status(503).json({ message: "Shopping search is not configured" });

    const url = `https://serpapi.com/search.json?engine=google_shopping&q=${encodeURIComponent(
        q
      )}&gl=in&hl=en&currency=INR&api_key=${process.env.SERPAPI_KEY}`;

    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) return res.status(502).json({ message: "Shopping provider is temporarily unavailable" });
    const data = await response.json();

    const products = (data.shopping_results || []).slice(0, 1).map((item) => ({
      title: item.title,
      price: item.price,
      image: item.thumbnail,
      link: item.product_link || item.link
    }));

    res.json(products[0] || null);
  } catch (err) {
    console.error("Shopping search failed:", err.message);
    res.status(502).json({ message: "Unable to search products right now" });
  }
});

module.exports = router;