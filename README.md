# Leitura Fácil

Extensão para Google Chrome (**Manifest V3**) voltada à acessibilidade e inclusão digital na leitura de textos na web, desenvolvida no âmbito da **Atividade Extensionista II** do curso de **Tecnologia em Análise e Desenvolvimento de Sistemas (UNINTER)**, com aplicação remota voltada à comunidade de **Corrente/PI**.

## Funcionalidades

* **Menu flutuante de seleção (`MenuLeitura`):** aparece ao selecionar trechos de texto em páginas web, com isolamento visual via CSS (`selection-menu.css`) para reduzir conflitos com o layout dos sites.
* **Leitura em voz alta:** síntese de fala via **Web Speech API** (`Ouvir`, `Cancelar` e `Fechar`, além de suporte a atalho `Esc`).
* **Painel lateral (`sidePanel`):** exibe o **Texto selecionado**, espaços para **Em outras palavras** (simplificação) e **Tradução**, com sincronização de estado via `chrome.storage.local`.
* **Service worker (`service-worker.js`):** coordena mensagens entre o script de conteúdo, o painel lateral e a integração com o serviço de simplificação/tradução.

## Estrutura do projeto

```text
leitura-facil/
├── extension/
│   ├── manifest.json
│   ├── service-worker.js
│   ├── selection-menu.js
│   ├── selection-menu.css
│   ├── panel.html
│   └── panel.js
├── backend/              # Serviço local (opcional, ex.: porta 8000 / POST /simplificar)
└── README.md
