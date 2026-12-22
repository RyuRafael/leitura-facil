chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.acao !== "simplificarTexto" || !msg.texto) return;

  fetch("http://127.0.0.1:8000/simplificar", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ texto: msg.texto }),
  })
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      chrome.storage.local.set({
        leituraFacilEstado: {
          texto: msg.texto,
          simplificado: data.simplificado || data.texto || "",
          status: "Simplificado.",
        },
      });
    })
    .catch(() => {
      chrome.storage.local.set({
        leituraFacilEstado: {
          texto: msg.texto,
          simplificado: "",
          status: "Erro ao simplificar (verifique o backend).",
        },
      });
    });
});
