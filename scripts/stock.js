import {
  getProducts,
  getStockEntries,
  initDemoData,
  nextId,
  saveStockEntries,
} from "./store.js";

const form = document.getElementById("stock-form");
const productSelect = document.getElementById("stock-product");
const quantityInput = document.getElementById("stock-quantity");
const dateInput = document.getElementById("stock-date");
const table = document.getElementById("stock-table");

dateInput.valueAsDate = new Date();

function renderProductOptions() {
  const products = getProducts();
  productSelect.innerHTML = "";

  if (!products.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "No products available";
    productSelect.appendChild(option);
    productSelect.disabled = true;
    return;
  }

  productSelect.disabled = false;
  products.forEach((product) => {
    const option = document.createElement("option");
    option.value = product.id;
    option.textContent = `${product.name} (${product.sku})`;
    productSelect.appendChild(option);
  });
}

function renderStockEntries() {
  const products = getProducts();
  const stockEntries = getStockEntries().sort((a, b) => (a.date < b.date ? 1 : -1));
  table.innerHTML = "";

  if (!stockEntries.length) {
    table.innerHTML = '<tr><td colspan="3">No stock entries yet.</td></tr>';
    return;
  }

  stockEntries.forEach((entry) => {
    const product = products.find((p) => p.id === entry.productId);
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${entry.date}</td>
      <td>${product ? product.name : "Unknown product"}</td>
      <td>${entry.quantity}</td>
    `;
    table.appendChild(row);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const entries = getStockEntries();
  entries.push({
    id: nextId("s"),
    productId: productSelect.value,
    quantity: Number(quantityInput.value),
    date: dateInput.value,
  });
  saveStockEntries(entries);
  form.reset();
  dateInput.valueAsDate = new Date();
  renderStockEntries();
});

await initDemoData();
renderProductOptions();
renderStockEntries();
