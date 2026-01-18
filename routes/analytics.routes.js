import express from "express";
import fs from "fs";

const router = express.Router();


router.get("/allorders", (req, res) => {
  const data = JSON.parse(fs.readFileSync("./db.json", "utf-8"));

  const orders = [];
  data.orders.forEach(o => orders.push(o));

  res.json({ count: orders.length, orders });
});


router.get("/cancelled-orders", (req, res) => {
  const data = JSON.parse(fs.readFileSync("./db.json", "utf-8"));
  const cancelled = data.orders.filter(o => o.status === "cancelled");

  res.json({ count: cancelled.length, orders: cancelled });
});


router.get("/shipped", (req, res) => {
  const data = JSON.parse(fs.readFileSync("./db.json", "utf-8"));
  const shipped = data.orders.filter(o => o.status === "shipped");

  res.json({ count: shipped.length, orders: shipped });
});


router.get("/total-revenue/:productId", (req, res) => {
  const productId = Number(req.params.productId);
  const data = JSON.parse(fs.readFileSync("./db.json", "utf-8"));

  const product = data.products.find(p => p.id === productId);
  if (!product) return res.status(404).json({ message: "Product not found" });

  const revenue = data.orders
    .filter(o => o.productId === productId && o.status !== "cancelled")
    .reduce((sum, o) => sum + o.quantity * product.price, 0);

  res.json({ productId, totalRevenue: revenue });
});


router.get("/alltotalrevenue", (req, res) => {
  const data = JSON.parse(fs.readFileSync("./db.json", "utf-8"));

  const revenue = data.orders
    .filter(o => o.status !== "cancelled")
    .reduce((sum, o) => {
      const product = data.products.find(p => p.id === o.productId);
      return sum + o.quantity * product.price;
    }, 0);

  res.json({ totalRevenue: revenue });
});

export default router;
