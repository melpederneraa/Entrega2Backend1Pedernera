const socket = io();

const addProductForm = document.getElementById("add-product-form");
const deleteProductForm = document.getElementById("delete-product-form");
const productsList = document.getElementById("products-list");
const message = document.getElementById("message");

const showMessage = (text, isError = false) => {
  message.textContent = text;
  message.classList.toggle("error", isError);
  setTimeout(() => {
    message.textContent = "";
    message.classList.remove("error");
  }, 3000);
};

const renderProducts = (products) => {
  if (!products.length) {
    productsList.innerHTML = '<li class="empty-state">No hay productos cargados todavía.</li>';
    return;
  }

  productsList.innerHTML = products
    .map(
      (product) => `
        <li class="product-card">
          <h2>${product.title}</h2>
          <p><strong>ID:</strong> ${product.id}</p>
          <p><strong>Descripción:</strong> ${product.description}</p>
          <p><strong>Código:</strong> ${product.code}</p>
          <p><strong>Precio:</strong> $${product.price}</p>
          <p><strong>Stock:</strong> ${product.stock}</p>
          <p><strong>Categoría:</strong> ${product.category}</p>
        </li>
      `
    )
    .join("");
};

addProductForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(addProductForm);
  const product = Object.fromEntries(formData.entries());

  socket.emit("addProduct", product);
  addProductForm.reset();
  showMessage("Producto enviado correctamente");
});

deleteProductForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(deleteProductForm);
  const { id } = Object.fromEntries(formData.entries());

  socket.emit("deleteProduct", id);
  deleteProductForm.reset();
  showMessage("Solicitud de eliminación enviada");
});

socket.on("productsUpdated", (products) => {
  renderProducts(products);
});

socket.on("productError", (error) => {
  showMessage(error, true);
});
