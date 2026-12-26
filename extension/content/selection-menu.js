class MenuLeitura {
  constructor({ lang = "pt-BR", rate = 1 } = {}) {
    this.lang = lang;
    this.rate = rate;
    this.menu = null;
    this.textoAtual = "";
    this.textoDeFalaAtual = null;
    this._onClick = (e) => this.tratarclick(e);
  }

  abrir(texto, container = document.body) {
    this.fechar(); // fechar menu anterior
    this.textoAtual = texto; // receber novo texto

    this.menu = document.createElement("div");
    this.menu.className = "leitura-facil-menu";
    this.menu.innerHTML = `
            <button type="button" data-acao="ouvir">Ouvir</button>
            <button type="button" data-acao="simplificar">Em outras palavras</button>
            <button type="button" data-acao="cancelar">Cancelar</button>
            <button type="button" data-acao="fechar">Fechar</button>
        `;

    this.menu.addEventListener("click", this._onClick);
    container.appendChild(this.menu);
    this.atualizarBotoes();
  }

  tratarclick(e) {
    const botao = e.target.closest("button[data-acao]");
    if (!botao) return;

    const acao = botao.dataset.acao;
    if (acao === "ouvir") this.ouvir();
    if (acao === "simplificar") this.simplificar();
    if (acao === "cancelar") this.cancel();
    if (acao === "fechar") this.fechar();
  }

  ouvir() {
    if (!this.textoAtual?.trim()) return;

    speechSynthesis.cancel(); // cancelar texto de fala anterior

    const textoDeFala = new SpeechSynthesisUtterance(this.textoAtual); // preparar texto
    textoDeFala.lang = this.lang;
    textoDeFala.rate = this.rate;
    this.textoDeFalaAtual = textoDeFala;

    textoDeFala.onend = textoDeFala.onerror = () => {
      if (this.textoDeFalaAtual === textoDeFala) {
        this.textoDeFalaAtual = null;
        this.atualizarBotoes();
      }
    };

    speechSynthesis.speak(textoDeFala); // disparar a fala
    this.atualizarBotoes();
  }

  cancel() {
    this.textoDeFalaAtual = null;
    speechSynthesis.cancel();
    this.atualizarBotoes();
  }

  fechar() {
    this.cancel();
    if (this.menu) {
      this.menu.removeEventListener("click", this._onClick);
      this.menu.remove();
      this.menu = null;
    }
    this.textoAtual = "";
  }

  simplificar() {
    if (!this.textoAtual?.trim()) return;
    const texto = this.textoAtual;

    chrome.storage.local.get(["leituraFacilEstado"], (res) => {
      const atual = res.leituraFacilEstado || {};
      chrome.storage.local.set({
        leituraFacilEstado: {
          ...atual,
          texto,
          simplificado: "",
          status: "Simplificando...",
        },
      });
    });

    chrome.runtime.sendMessage({ acao: "simplificarTexto", texto });
  }

  traduzir() {
    if (!this.textoAtual?.trim()) return;
    const texto = this.textoAtual;

    chrome.storage.local.get(["leituraFacilEstado"], (res) => {
      const atual = res.leituraFacilEstado || {};
      chrome.storage.local.set({
        leituraFacilEstado: {
          ...atual,
          texto,
          traduzido: "",
          status: "Traduzindo...",
        },
      });
    });

    chrome.runtime.sendMessage({ acao: "traduzirTexto", texto });
  }

  atualizarBotoes() {
    if (!this.menu) return;

    const btnCancelar = this.menu.querySelector('[data-acao="cancelar"]');
    const falando = speechSynthesis.speaking || Boolean(this.textoDeFalaAtual);

    if (btnCancelar) btnCancelar.disabled = !falando;
  }
}

const menuLeitura = new MenuLeitura(); // instanciar objeto
let temporizadorSelecao = null;

function selecionarTexto(e) {
  // função pós seleção de texto
  if (menuLeitura.menu && menuLeitura.menu.contains(e.target)) return;

  clearTimeout(temporizadorSelecao);

  temporizadorSelecao = setTimeout(() => {
    const selecao = window.getSelection(); // captura o texto selecionado
    const texto = selecao ? selecao.toString().trim() : "";

    if (!texto) {
      // verifica se o texto foi selecionado
      menuLeitura.fechar();
      return;
    }

    chrome.storage.local.set({
      leituraFacilEstado: {
        texto,
        simplificado: "",
        traduzido: "",
        idiomaTraducao: "en-US",
        status: "Texto selecionado.",
      },
    });

    const range = selecao.rangeCount > 0 ? selecao.getRangeAt(0) : null; // pega o primeiro range(texto) selecionado
    const rect = range ? range.getBoundingClientRect() : null;

    menuLeitura.abrir(texto);
    if (menuLeitura.menu && rect) {
      menuLeitura.menu.style.position = "fixed";
      menuLeitura.menu.style.top = `${Math.max(8, rect.bottom + 8)}px`;
      menuLeitura.menu.style.left = `${Math.max(8, rect.left)}px`;
      menuLeitura.menu.style.zIndex = "2147483647";
    }
  }, 120);
}

document.addEventListener("mouseup", selecionarTexto);
document.addEventListener("keyup", (e) => {
  if (e.key === "Escape") {
    menuLeitura.fechar();
  }
});
