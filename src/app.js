import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { engine } from "express-handlebars";
import path from "path";
import { fileURLToPath } from "url";
import productsRouter from "./routes/products.router.js";
import cartsRouter from "./routes/carts.router.js";
import viewsRouter from "./routes/views.router.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);
const PORT = 8080;

app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", path.join(__dirname, "views"));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.set("io", io);

app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);
app.use("/", viewsRouter);

io.on("connection", async (socket) => {
  const { productManager } = await import("./routes/products.router.js");

  socket.emit("productsUpdated", await productManager.getProducts());

  socket.on("addProduct", async (product) => {
    try {
      await productManager.addProduct(product);
      io.emit("productsUpdated", await productManager.getProducts());
    } catch (error) {
      socket.emit("productError", "No se pudo agregar el producto");
    }
  });

  socket.on("deleteProduct", async (productId) => {
    try {
      const deleted = await productManager.deleteProduct(productId);
      if (!deleted) {
        socket.emit("productError", "Producto no encontrado");
        return;
      }
      io.emit("productsUpdated", await productManager.getProducts());
    } catch (error) {
      socket.emit("productError", "No se pudo eliminar el producto");
    }
  });
});

httpServer.listen(PORT, () => {
  console.log(`Servidor escuchando en puerto ${PORT}`);
});
