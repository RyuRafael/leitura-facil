const elStatus = document.getElementById("status");
const elOriginal = document.getElementById("texto-selecionado");
const elSimplificado = document.getElementById("texto-simplificado");

function renderizarEstado({ texto = "", simplificado = "", status = "" } = {}) {
  elOriginal.textContent = texto || "Nenhum texto selecionado ainda.";
  elSimplificado.textContent =
    simplificado || "O texto simplificado aparecerá aqui.";
  if (status) elStatus.textContent = status;
}

// Carrega último estado salvo ao abrir o painel
chrome.storage.local.get(["leituraFacilEstado"], (res) => {
  if (res.leituraFacilEstado) {
    renderizarEstado(res.leituraFacilEstado);
  }
});

// Escuta atualizações vindas do content script ou service worker
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.leituraFacilEstado?.newValue) {
    renderizarEstado(changes.leituraFacilEstado.newValue);
  }
});
