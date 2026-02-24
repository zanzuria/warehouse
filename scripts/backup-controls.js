import { exportAllDemoData, importAllDemoData } from "./store.js";

const exportBtn = document.getElementById("export-json-btn");
const importBtn = document.getElementById("import-json-btn");
const importInput = document.getElementById("import-json-input");
const status = document.getElementById("backup-status");

function setStatus(message, isError = false) {
  if (!status) return;
  status.textContent = message;
  status.dataset.state = isError ? "error" : "success";
}

function downloadJson(filename, payload) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

if (exportBtn) {
  exportBtn.addEventListener("click", () => {
    const backup = exportAllDemoData();
    const date = new Date().toISOString().slice(0, 10);
    downloadJson(`warehouse-backup-${date}.json`, backup);
    setStatus("JSON file saved.");
  });
}

if (importBtn && importInput) {
  importBtn.addEventListener("click", () => importInput.click());

  importInput.addEventListener("change", async () => {
    const file = importInput.files?.[0];
    if (!file) return;

    try {
      const raw = await file.text();
      const parsed = JSON.parse(raw);
      importAllDemoData(parsed);
      setStatus("JSON file loaded. Refreshing...");
      setTimeout(() => window.location.reload(), 300);
    } catch (error) {
      setStatus(`Failed to load file: ${error.message}`, true);
    } finally {
      importInput.value = "";
    }
  });
}
