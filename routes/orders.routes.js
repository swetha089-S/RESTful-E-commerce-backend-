import express from "express";
import fs from "fs";

const router = express.Router();


router.post("/", (req, res) => {
  const { productId, quantity } = req.body;
  const data = JSON.parse(fs.readFileSync("./db.json", "utf-8"));

  const product = data.products.find(p => p.id === productId);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  if (product.stock === 0 || quantity > product.stock) {
    return res.status(400).json({ message: "Insufficient stock" });
  }

  const newOrder = {
    id: data.orders.length + 1,
    productId,
    quantity,
    totalAmount: product.price * quantity,
    status: "placed",
    createdAt: new Date().toISOString().split("T")[0]
  };

  product.stock -= quantity;
  data.orders.push(newOrder);

  fs.writeFileSync("./db.json", JSON.stringify(data, null, 2));

  res.status(201).json({ message: "Order placed", order: newOrder });
});


router.get("/", (req, res) => {
  const data = JSON.parse(fs.readFileSync("./db.json", "utf-8"));
  res.json({ orders: data.orders });
});


router.delete("/:orderId", (req, res) => {
  const orderId = Number(req.params.orderId);
  const today = new Date().toISOString().split("T")[0];

  const data = JSON.parse(fs.readFileSync("./db.json", "utf-8"));
  const order = data.orders.find(o => o.id === orderId);

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  if (order.status === "cancelled") {
    return res.status(400).json({ message: "Order already cancelled" });
  }

  if (order.createdAt !== today) {
    return res.status(400).json({ message: "Cancellation period expired" });
  }

  order.status = "cancelled";

  const product = data.products.find(p => p.id === order.productId);
  product.stock += order.quantity;

  fs.writeFileSync("./db.json", JSON.stringify(data, null, 2));

  res.json({ message: "Order cancelled" });
});


router.patch("/change-status/:orderId", (req, res) => {
  const orderId = Number(req.params.orderId);
  const { status } = req.body;

  const data = JSON.parse(fs.readFileSync("./db.json", "utf-8"));
  const order = data.orders.find(o => o.id === orderId);

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  if (order.status === "cancelled" || order.status === "delivered") {
    return res.status(400).json({ message: "Cannot change status" });
  }

  const validFlow = {
    placed: "shipped",
    shipped: "delivered"
  };

  if (validFlow[order.status] !== status) {
    return res.status(400).json({ message: "Invalid status flow" });
  }

  order.status = status;

  fs.writeFileSync("./db.json", JSON.stringify(data, null, 2));

  res.json({ message: "Status updated" });
});

export default router;
