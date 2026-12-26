const API_BASE = "http://127.0.0.1:8000";

function configurarPainelLateral() {
  if (chrome.sidePanel?.setPanelBehavior) {
    chrome.sidePanel
      .setPanelBehavior({ openPanelOnActionClick: true })
      .catch(() => {});
  }
}

chrome.runtime.onInstalled.addListener(configurarPainelLateral);
configurarPainelLateral();

function simplificarLocal(texto) {
  const substituicoes = [
    [/\bcompreende\b/gi, "inclui"],
    [/\bsitua-se\b/gi, "fica"],
    [/\bse situa\b/gi, "fica"],
    [/\bpertence à\b/gi, "faz parte da"],
    [/\bmediante\b/gi, "por meio de"],
    [/\bposteriormente\b/gi, "depois"],
    [/\bconsequentemente\b/gi, "por isso"],
    [/\bdiversos\b/gi, "vários"],
    [/\bmunicípio\b/gi, "cidade"],
    [/\bvegetação\b/gi, "plantas da região"],
    [/\baproximadamente\b/gi, "cerca de"],
    [/\bdistando desta\b/gi, "a uma distância de"],
    [/\bsendo que\b/gi, "e"],
    [/\bentretanto\b/gi, "porém"],
    [/\bregião geográfica intermediária\b/gi, "região"],
    [/\bimediata de\b/gi, "perto de"],
  ];

  let resultado = texto.replace(/\s+/g, " ").trim();
  for (const [padrao, troca] of substituicoes) {
    resultado = resultado.replace(padrao, troca);
  }

  const partes = resultado.split(/(?<=[.!?])\s+/);
  const frasesCurtas = [];
  for (const parte of partes) {
    if (parte.length > 140 && parte.includes(", ")) {
      frasesCurtas.push(
        parte
          .split(", ")
          .map((p) => p.trim())
          .join(".\n"),
      );
    } else {
      frasesCurtas.push(parte.trim());
    }
  }

  return frasesCurtas.filter(Boolean).join("\n");
}

function detectarIdiomaOrigem(texto) {
  const ptHints =
    /\b(o|a|os|as|de|da|do|em|para|com|não|que|uma|um|é|são|está|foi)\b|[ãõçáéíóúâêô]/gi;
  const matches = texto.match(ptHints);
  return matches && matches.length >= 2 ? "pt" : "en";
}

async function fetchComTimeout(url, options = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort("timeout"), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

function atualizarEstado(patch) {
  chrome.storage.local.get(["leituraFacilEstado"], (res) => {
    const atual = res.leituraFacilEstado || {};
    chrome.storage.local.set({
      leituraFacilEstado: {
        ...atual,
        ...patch,
      },
    });
  });
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg?.acao || !msg.texto?.trim()) return;

  if (msg.acao === "simplificarTexto") {
    (async () => {
      try {
        const res = await fetchComTimeout(
          `${API_BASE}/simplificar`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ texto: msg.texto }),
          },
          2500,
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        atualizarEstado({
          texto: msg.texto,
          simplificado:
            data.simplificado || data.texto || simplificarLocal(msg.texto),
          status: `Simplificado (${data.modo || "backend"}).`,
        });
      } catch {
        const simplificado = simplificarLocal(msg.texto);
        atualizarEstado({
          texto: msg.texto,
          simplificado,
          status: "Simplificado localmente.",
        });
      }
      sendResponse?.({ ok: true });
    })();
    return true;
  }

  if (msg.acao === "traduzirTexto") {
    const origem = detectarIdiomaOrigem(msg.texto);
    const destino = msg.idiomaDestino || (origem === "pt" ? "en" : "pt");

    (async () => {
      try {
        const res = await fetchComTimeout(
          `${API_BASE}/traduzir`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ texto: msg.texto, idioma_destino: destino }),
          },
          2500,
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        atualizarEstado({
          texto: msg.texto,
          traduzido: data.traduzido || "",
          idiomaTraducao: destino === "pt" ? "pt-BR" : "en-US",
          status: `Traduzido (${origem} -> ${destino}).`,
        });
      } catch {
        try {
          const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
            msg.texto.slice(0, 500),
          )}&langpair=${encodeURIComponent(origem)}|${encodeURIComponent(destino)}`;
          const r = await fetchComTimeout(url, {}, 12000);
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          const d = await r.json();
          const traduzido = d?.responseData?.translatedText || "";
          if (!traduzido) throw new Error("Resposta vazia");
          atualizarEstado({
            texto: msg.texto,
            traduzido,
            idiomaTraducao: destino === "pt" ? "pt-BR" : "en-US",
            status: `Traduzido (${origem} -> ${destino}).`,
          });
        } catch (err) {
          atualizarEstado({
            texto: msg.texto,
            traduzido: "",
            status: `Erro ao traduzir: ${err.message || err}`,
          });
        }
      }
      sendResponse?.({ ok: true });
    })();
    return true;
  }
});
