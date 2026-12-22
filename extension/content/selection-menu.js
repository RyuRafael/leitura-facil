
class MenuLeitura {

    constructor({ lang = "pt-BR", rate = 1} = 1){
        this.lang = lang;
        this.rate = rate;
        this.menu = null;
        this.textoAtual = "";
        this._onClick = (e) => this.tratarclick(e);
    }

    abrir(texto, container = document.body){
        this.fechar(); // fechar menu anterior
        this.textoAtual = texto; // receber novo texto

        this.menu = document.createElement("div"); // criar uma div com botões
        this.menu.innerHTML = `
            <button type="button" data-acao="ouvir">Ouvir</button>
            <button type="button" data-acao="pausar">Pausar</button>
            <button type="button" data-acao="retomar">Retomar</button>
            <button type="button" data-acao="cancelar">Cancelar</button>
            <button type="button" data-acao="fechar">Fechar</button>
            `;

        this.menu.addEventListener("click", this._onClick);
        container.appendChild(this.menu);
    }

    tratarclick(e){
        const botao = e.target.closest("button[data-acao]");
        if (!botao) return;

        const acao = botao.dataset.acao;
        if (acao === "ouvir") this.ouvir();
        if (acao === "pausar") this.pause();
        if (acao === "retomar") this.resume();
        if (acao === "cancelar") this.cancel();
        if (acao === "fechar") this.fechar();

    }

    ouvir(){
        if (!this.textoAtual?.trim()) return;
        
        speechSynthesis.cancel(); // cancelar texto de fala anterior

        const textoDeFala = new SpeechSynthesisUtterance(this.textoAtual); // preparar texto
        textoDeFala.lang = this.lang;
        textoDeFala.rate = this.rate;

        speechSynthesis.speak(textoDeFala); // disparar a fala

    }

    pause(){

        if(speechSynthesis.speaking && !speechSynthesis.paused){
            speechSynthesis.pause();
        }

    }
    resume(){
        if(speechSynthesis.paused){
            speechSynthesis.resume();
        }
    }
    cancel(){
        speechSynthesis.cancel()
    }   
     fechar(){
        this.cancel();
        if(this.menu){
            this.menu.removeEventListener("click", this._onClick);
            this.menu.remove();
            this.menu = null;
        }
        this.textoAtual = "";
    }
}