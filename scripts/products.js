import { getProducts, initDemoData, nextId, saveProducts } from "./store.js";

const form = document.getElementById("product-form");
const idInput = document.getElementById("product-id");
const nameInput = document.getElementById("product-name");
const skuInput = document.getElementById("product-sku");
const unitInput = document.getElementById("product-unit");
const table = document.getElementById("products-table");
const formTitle = document.getElementById("form-title");
const cancelBtn = document.getElementById("cancel-btn");

function resetForm() {
  idInput.value = "";
  form.reset();
  formTitle.textContent = "Create Product";
  cancelBtn.classList.add("hidden");
}

function renderProducts() {
  const products = getProducts();
  table.innerHTML = "";

  if (!products.length) {
    table.innerHTML = '<tr><td colspan="4">No products yet.</td></tr>';
    return;
  }

  products.forEach((product) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${product.name}</td>
      <td>${product.sku}</td>
      <td>${product.unit}</td>
      <td>
        <button class="action-btn" data-action="edit" data-id="${product.id}">Edit</button>
        <button class="action-btn delete" data-action="delete" data-id="${product.id}">Delete</button>
      </td>
    `;
    table.appendChild(row);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const products = getProducts();
  const payload = {
    name: nameInput.value.trim(),
    sku: skuInput.value.trim(),
    unit: unitInput.value.trim(),
  };

  if (idInput.value) {
    const index = products.findIndex((p) => p.id === idInput.value);
    if (index !== -1) products[index] = { ...products[index], ...payload };
  } else {
    products.push({ id: nextId("p"), ...payload });
  }

  saveProducts(products);
  resetForm();
  renderProducts();
});

table.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const products = getProducts();
  const id = button.dataset.id;

  if (button.dataset.action === "delete") {
    saveProducts(products.filter((p) => p.id !== id));
    renderProducts();
    return;
  }

  const product = products.find((p) => p.id === id);
  if (!product) return;

  idInput.value = product.id;
  nameInput.value = product.name;
  skuInput.value = product.sku;
  unitInput.value = product.unit;
  formTitle.textContent = "Edit Product";
  cancelBtn.classList.remove("hidden");
});

cancelBtn.addEventListener("click", resetForm);

await initDemoData();
renderProducts();
