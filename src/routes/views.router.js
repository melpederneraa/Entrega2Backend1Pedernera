import { Router } from "express";
import { productManager } from "./products.router.js";

const router = Router();

router.get(["/", "/home"], async (req, res) => {
  const products = await productManager.getProducts();
  res.render("home", { products, title: "Home" });
});

router.get("/realtimeproducts", async (req, res) => {
  const products = await productManager.getProducts();
  res.render("realTimeProducts", { products, title: "Real Time Products" });
});

export default router;
