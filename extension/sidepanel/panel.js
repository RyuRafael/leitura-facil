const elStatus = document.getElementById("status");
const elOriginal = document.getElementById("texto-selecionado");
const elSimplificado = document.getElementById("texto-simplificado");
const elTraduzido = document.getElementById("texto-traduzido");

const btnOuvirOriginal = document.getElementById("btn-ouvir-original");
const btnOuvirSimplificado = document.getElementById("btn-ouvir-simplificado");
const btnOuvirTraduzido = document.getElementById("btn-ouvir-traduzido");
const btnParar = document.getElementById("btn-parar");

let estadoAtual = {
  texto: "",
  simplificado: "",
  traduzido: "",
  idiomaTraducao: "en-US",
  status: "",
};

function falarTexto(texto, lang = "pt-BR") {
  if (!texto?.trim()) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(texto);
  utterance.lang = lang;
  utterance.rate = 1;
  speechSynthesis.speak(utterance);
}

function atualizarCaixa(el, valor, placeholder) {
  if (valor && valor.trim()) {
    el.textContent = valor;
    el.classList.remove("vazio");
  } else {
    el.textContent = placeholder;
    el.classList.add("vazio");
  }
}

function renderizarEstado(estado = {}) {
  estadoAtual = {
    texto: estado.texto || "",
    simplificado: estado.simplificado || "",
    traduzido: estado.traduzido || "",
    idiomaTraducao: estado.idiomaTraducao || "en-US",
    status: estado.status || "",
  };

  atualizarCaixa(
    elOriginal,
    estadoAtual.texto,
    "Nenhum texto selecionado ainda.",
  );
  atualizarCaixa(
    elSimplificado,
    estadoAtual.simplificado,
    "O texto simplificado aparecerá aqui.",
  );
  atualizarCaixa(
    elTraduzido,
    estadoAtual.traduzido,
    "A tradução aparecerá aqui.",
  );
  if (estadoAtual.status) elStatus.textContent = estadoAtual.status;
}

btnOuvirOriginal.addEventListener("click", () =>
  falarTexto(estadoAtual.texto, "pt-BR"),
);
btnOuvirSimplificado.addEventListener("click", () =>
  falarTexto(estadoAtual.simplificado, "pt-BR"),
);
btnOuvirTraduzido.addEventListener("click", () =>
  falarTexto(estadoAtual.traduzido, estadoAtual.idiomaTraducao),
);
btnParar.addEventListener("click", () => speechSynthesis.cancel());

chrome.storage.local.get(["leituraFacilEstado"], (res) => {
  if (res.leituraFacilEstado) renderizarEstado(res.leituraFacilEstado);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.leituraFacilEstado?.newValue) {
    renderizarEstado(changes.leituraFacilEstado.newValue);
  }
});
