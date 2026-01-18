import express from "express";
import productsRouter from "./routes/products.routes.js";
import ordersRouter from "./routes/orders.routes.js";
import analyticsRouter from "./routes/analytics.routes.js";

const app = express();
const PORT = 3000;

/* middleware to read JSON body */
app.use(express.json());

/* health check route */
app.get("/", (req, res) => {
  res.json({ message: "E-commerce backend running" });
});

/* routers */
app.use("/products", productsRouter);
app.use("/orders", ordersRouter);
app.use("/analytics", analyticsRouter);

/* start server */
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
