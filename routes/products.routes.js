import express from "express";
import fs from "fs";

const router = express.Router();

router.get("/", (req, res) => {
  const data = JSON.parse(fs.readFileSync("./db.json", "utf-8"));
  res.json({ products: data.products });
});

router.post("/", (req, res) => {
  const { name, price, stock } = req.body;

  const data = JSON.parse(fs.readFileSync("./db.json", "utf-8"));

  const newProduct = {
    id: data.products.length + 1,
    name,
    price,
    stock
  };

  data.products.push(newProduct);

  fs.writeFileSync("./db.json", JSON.stringify(data, null, 2));

  res.status(201).json({
    message: "Product added",
    product: newProduct
  });
});

export default router;
