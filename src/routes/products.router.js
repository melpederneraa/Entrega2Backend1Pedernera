import { Router } from "express";
import ProductManager from "../managers/ProductManager.js";

const router = Router();
export const productManager = new ProductManager("./src/data/products.json");

router.get("/", async (req, res) => {
  res.json(await productManager.getProducts());
});

router.get("/:pid", async (req, res) => {
  const product = await productManager.getProductById(req.params.pid);
  product ? res.json(product) : res.status(404).send("Producto no encontrado");
});

router.post("/", async (req, res) => {
  const newProduct = await productManager.addProduct(req.body);
  req.app.get("io").emit("productsUpdated", await productManager.getProducts());
  res.status(201).json(newProduct);
});

router.put("/:pid", async (req, res) => {
  const updated = await productManager.updateProduct(req.params.pid, req.body);
  updated ? res.json(updated) : res.status(404).send("Producto no encontrado");
});

router.delete("/:pid", async (req, res) => {
  const deleted = await productManager.deleteProduct(req.params.pid);
  if (!deleted) {
    return res.status(404).send("Producto no encontrado");
  }

  req.app.get("io").emit("productsUpdated", await productManager.getProducts());
  res.send("Producto eliminado");
});

export default router;
