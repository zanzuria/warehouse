import {
  getProducts,
  getStockEntries,
  initDemoData,
  nextId,
  saveStockEntries,
} from "./store.js";

const form = document.getElementById("stock-form");
const idInput = document.getElementById("stock-id");
const productSelect = document.getElementById("stock-product");
const quantityInput = document.getElementById("stock-quantity");
const dateInput = document.getElementById("stock-date");
const table = document.getElementById("stock-table");
const formTitle = document.getElementById("stock-form-title");
const cancelBtn = document.getElementById("stock-cancel-btn");

dateInput.valueAsDate = new Date();

function resetForm() {
  idInput.value = "";
  form.reset();
  dateInput.valueAsDate = new Date();
  formTitle.textContent = "Add Stock Entry";
  cancelBtn.classList.add("hidden");
}

function renderProductOptions() {
  const products = getProducts();
  const selected = productSelect.value;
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
    option.textContent = `${product.name} (${product.sku}) - ${product.unit}`;
    productSelect.appendChild(option);
  });

  if (selected) {
    productSelect.value = selected;
  }
}

function renderStockEntries() {
  const products = getProducts();
  const stockEntries = getStockEntries().sort((a, b) => (a.date < b.date ? 1 : -1));
  table.innerHTML = "";

  if (!stockEntries.length) {
    table.innerHTML = '<tr><td colspan="5">No stock entries yet.</td></tr>';
    return;
  }

  stockEntries.forEach((entry) => {
    const product = products.find((p) => p.id === entry.productId);
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${entry.date}</td>
      <td>${product ? product.name : "Unknown product"}</td>
      <td>${product ? product.unit : "-"}</td>
      <td>${entry.quantity}</td>
      <td>
        <button class="action-btn" data-action="edit" data-id="${entry.id}">Edit</button>
        <button class="action-btn delete" data-action="delete" data-id="${entry.id}">Delete</button>
      </td>
    `;
    table.appendChild(row);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const entries = getStockEntries();
  const payload = {
    productId: productSelect.value,
    quantity: Number(quantityInput.value),
    date: dateInput.value,
  };

  if (idInput.value) {
    const index = entries.findIndex((entry) => entry.id === idInput.value);
    if (index !== -1) entries[index] = { ...entries[index], ...payload };
  } else {
    entries.push({ id: nextId("s"), ...payload });
  }

  saveStockEntries(entries);
  resetForm();
  renderStockEntries();
});

table.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const entries = getStockEntries();
  const id = button.dataset.id;

  if (button.dataset.action === "delete") {
    saveStockEntries(entries.filter((entry) => entry.id !== id));
    renderStockEntries();
    return;
  }

  const entry = entries.find((item) => item.id === id);
  if (!entry) return;

  idInput.value = entry.id;
  productSelect.value = entry.productId;
  quantityInput.value = entry.quantity;
  dateInput.value = entry.date;
  formTitle.textContent = "Edit Stock Entry";
  cancelBtn.classList.remove("hidden");
});

cancelBtn.addEventListener("click", resetForm);

await initDemoData();
renderProductOptions();
renderStockEntries();
