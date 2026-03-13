import fs from "fs";
import { randomUUID } from "crypto";

export default class ProductManager {
  constructor(path) {
    this.path = path;
  }

  async getProducts() {
    if (!fs.existsSync(this.path)) return [];
    const data = await fs.promises.readFile(this.path, "utf-8");
    if (!data.trim()) return [];
    return JSON.parse(data);
  }

  async getProductById(id) {
    const products = await this.getProducts();
    return products.find((p) => p.id === id);
  }

  async addProduct(product) {
    const products = await this.getProducts();
    const newProduct = {
      id: randomUUID(),
      title: product.title,
      description: product.description,
      code: product.code,
      price: Number(product.price),
      status: product.status ?? true,
      stock: Number(product.stock),
      category: product.category,
      thumbnails: product.thumbnails ?? []
    };

    products.push(newProduct);
    await fs.promises.writeFile(this.path, JSON.stringify(products, null, 2));
    return newProduct;
  }

  async updateProduct(id, updatedFields) {
    const products = await this.getProducts();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) return null;

    products[index] = { ...products[index], ...updatedFields, id };
    await fs.promises.writeFile(this.path, JSON.stringify(products, null, 2));
    return products[index];
  }

  async deleteProduct(id) {
    const products = await this.getProducts();
    const productExists = products.some((p) => p.id === id);
    if (!productExists) return false;

    const filtered = products.filter((p) => p.id !== id);
    await fs.promises.writeFile(this.path, JSON.stringify(filtered, null, 2));
    return true;
  }
}
