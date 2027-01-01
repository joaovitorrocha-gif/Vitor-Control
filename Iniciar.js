javascript:(()=>{"use strict";

/* VITOR CONTROL v9.8 — DETEÇÃO EXATA DE CHAMADA ("Interação por chamada" + ÍCONE/ESTRUTURA) */

const ID="vitor-control-integrado";
const ID_RELOGIO="vitor-control-relogio-box";
const STORAGE="vitor-control-dados-v2";
const SESSION_TEMPOS="vitor-control-sessao-v98";

const INSTANCIA_ATUAL=Date.now()+"_"+Math.random();
window.__vcInstanciaAtiva=INSTANCIA_ATUAL;

if(window.__vcCleanup){
    try{window.__vcCleanup();}catch(e){}
}
document.getElementById(ID)?.remove();
document.getElementById(ID_RELOGIO)?.remove();
document.getElementById(ID+"-css")?.remove();
document.getElementById("vc-trava-aviso")?.remove();
document.querySelectorAll(".vc-badge-card").forEach(el=>el.remove());

const hoje=()=>new Date().toLocaleDateString("pt-BR");

const dados=(()=>{
    const padrao={data:hoje(),meta:55,total:0,posUI:null,posRelogio:null};
    try{
        const salvo=JSON.parse(localStorage.getItem(STORAGE));
        if(!salvo)return padrao;
        if(salvo.data!==hoje()){
            try{sessionStorage.removeItem(SESSION_TEMPOS);}catch(e){}
            return {
                data:hoje(),
                meta:salvo.meta||55,
                total:0,
                posUI:salvo.posUI||null,
                posRelogio:salvo.posRelogio||null
            };
        }
        return {...padrao,...salvo};
    }catch{
        return padrao;
    }
})();

const salvar=()=>{
    try{
        localStorage.setItem(STORAGE,JSON.stringify(dados));
    }catch(e){}
};

const estilo=document.createElement("style");
estilo.id=ID+"-css";
estilo.textContent=`
#${ID}, #${ID_RELOGIO}{
 position:fixed !important;
 z-index:999999 !important;
 height:38px !important;
 box-sizing:border-box !important;
 background:rgba(24,28,36,0.96) !important;
 color:#f8fafc !important;
 border:1px solid rgba(148,163,184,0.28) !important;
 border-radius:8px !important;
 font:600 16px "Segoe UI",system-ui,-apple-system,sans-serif !important;
 font-variant-numeric:tabular-nums !important;
 box-shadow:0 4px 14px rgba(0,0,0,0.35) !important;
 user-select:none !important;
 cursor:move !important;
 display:flex !important;
 align-items:center !important;
 justify-content:center !important;
 padding:0 12px !important;
}
#${ID}{
 top:10px;
 left:41%;
 min-width:112px;
 flex-direction:column !important;
 overflow:visible !important;
}
#${ID_RELOGIO}{
 top:10px;
 left:50%;
 min-width:104px;
 letter-spacing:0.5px;
}
#${ID} .vc-linha{
 display:flex;
 align-items:center;
 justify-content:space-between;
 width:100%;
 gap:10px;
}
#${ID} .vc-total{
 font-size:16px;
 font-weight:700;
 color:#f8fafc;
 letter-spacing:0.3px;
 transition:color 0.2s;
}
#${ID} .vc-total.vc-meta-batida{
 color:#22c55e !important;
}
#${ID} button{
 background:rgba(51,65,85,0.85);
 color:#cbd5e1;
 border:0;
 border-radius:5px;
 width:24px;
 height:24px;
 padding:0;
 display:flex;
 align-items:center;
 justify-content:center;
 cursor:pointer;
 font-size:12px;
 transition:background 0.15s, color 0.15s;
}
#${ID} button:hover{
 background:#475569;
 color:#fff;
}
#${ID} .vc-barra-bg{
 position:absolute;
 bottom:0;
 left:6px;
 right:6px;
 height:2px;
 background:rgba(51,65,85,0.7);
 border-radius:2px;
 overflow:hidden;
}
#${ID} .vc-barra-fill{
 height:100%;
 width:0%;
 background:#d97706;
 transition:width 0.25s ease, background 0.25s ease;
}

/* PAINEL DE CONFIGURAÇÃO EXPANDIDO */
#${ID} .vc-config{
 display:none;
 position:absolute;
 top:46px;
 left:0;
 width:235px;
 box-sizing:border-box;
 background:rgba(24,28,36,0.98);
 border:1px solid rgba(148,163,184,0.32);
 border-radius:10px;
 padding:12px 14px;
 box-shadow:0 10px 26px rgba(0,0,0,0.55);
 flex-direction:column;
 gap:10px;
 font-size:12px;
 cursor:default;
}
#${ID} .vc-cfg-header{
 display:flex;
 align-items:center;
 justify-content:space-between;
 font-size:11px;
 font-weight:700;
 letter-spacing:0.6px;
 color:#94a3b8;
 border-bottom:1px solid rgba(148,163,184,0.18);
 padding-bottom:6px;
}
#${ID} .vc-cfg-fechar{
 width:20px !important;
 height:20px !important;
 font-size:11px !important;
 background:transparent !important;
 color:#94a3b8 !important;
}
#${ID} .vc-cfg-fechar:hover{
 background:rgba(51,65,85,0.7) !important;
 color:#fff !important;
}
#${ID} .vc-cfg-grupo{
 display:flex;
 align-items:center;
 justify-content:space-between;
 gap:8px;
}
#${ID} .vc-cfg-label{
 color:#e2e8f0;
 font-weight:600;
 font-size:12px;
}
#${ID} .vc-cfg-controle{
 display:flex;
 align-items:center;
 gap:4px;
}
#${ID} input{
 width:56px;
 height:28px;
 box-sizing:border-box;
 background:#0f172a;
 color:#fff;
 border:1px solid #475569;
 border-radius:5px;
 padding:0 6px;
 font-size:13px;
 font-weight:700;
 text-align:center;
}
#${ID} input:focus{
 outline:none;
 border-color:#d97706;
}
#${ID} button.vc-btn-ajuste{
 width:26px;
 height:28px;
 font-size:13px;
 font-weight:700;
 background:#334155;
 color:#f8fafc;
}
#${ID} .vc-cfg-acoes{
 display:flex;
 align-items:center;
 justify-content:space-between;
 gap:8px;
 margin-top:2px;
 padding-top:8px;
 border-top:1px solid rgba(148,163,184,0.18);
}
#${ID} button.vc-btn-salvar-tudo{
 flex:1;
 width:auto;
 height:28px;
 padding:0 12px;
 font-size:12px;
 font-weight:700;
 background:#d97706;
 color:#fff;
}
#${ID} button.vc-btn-salvar-tudo:hover{
 background:#b45309;
}
#${ID} button.vc-btn-perigo{
 width:auto;
 height:28px;
 padding:0 10px;
 font-size:11px;
 font-weight:600;
 background:rgba(153,27,27,0.85);
 color:#fecaca;
}
#${ID} button.vc-btn-perigo:hover{
 background:#b91c1c;
 color:#fff;
}

/* ETIQUETA INDIVIDUAL NOS CARTÕES */
.interaction-group .vc-badge-card{
 position:absolute !important;
 top:6px !important;
 right:8px !important;
 z-index:9999 !important;
 font:600 11px "Segoe UI",Arial,sans-serif !important;
 font-variant-numeric:tabular-nums !important;
 padding:2px 7px !important;
 border-radius:5px !important;
 pointer-events:auto !important;
 cursor:pointer !important;
 box-shadow:0 1px 3px rgba(0,0,0,0.22) !important;
}
.vc-badge-ativo{
 background:#2b1e12 !important;
 color:#f59e0b !important;
 border:1px solid rgba(217,119,6,0.55) !important;
}
.vc-badge-pausado{
 background:#1e2229 !important;
 color:#94a3b8 !important;
 border:1px solid rgba(100,116,139,0.4) !important;
}
.vc-badge-ok-ativo{
 background:#0b281c !important;
 color:#22c55e !important;
 border:1px solid rgba(34,197,94,0.6) !important;
}
.vc-badge-ok-pausado{
 background:#0f261d !important;
 color:#4ade80 !important;
 border:1px solid rgba(34,197,94,0.35) !important;
}

/* AVISO FLUTUANTE DA TRAVA DE 3 CLIQUES NO BOTÃO VERMELHO */
#vc-trava-aviso{
 position:fixed !important;
 z-index:9999999 !important;
 background:#1e2229 !important;
 color:#f59e0b !important;
 border:1px solid rgba(217,119,6,0.6) !important;
 border-radius:6px !important;
 padding:5px 10px !important;
 font:600 11px "Segoe UI",Arial,sans-serif !important;
 box-shadow:0 4px 12px rgba(0,0,0,0.45) !important;
 pointer-events:none !important;
 display:none;
 white-space:nowrap !important;
}
`;

document.head.appendChild(estilo);

/* MÓDULO 1: CONTADOR LIMPO + PAINEL DE CONFIGURAÇÃO */

const ui=document.createElement("div");
ui.id=ID;
ui.innerHTML=`
 <div class="vc-linha">
  <span class="vc-total" id="vc-total">0/55</span>
  <button type="button" id="vc-engrenagem" title="Configurações">⚙</button>
 </div>
 <div class="vc-barra-bg">
  <div class="vc-barra-fill" id="vc-barra"></div>
 </div>
 <div class="vc-config" id="vc-config">
  <div class="vc-cfg-header">
   <span>AJUSTES DO DIA</span>
   <button type="button" id="vc-fechar-cfg" class="vc-cfg-fechar" title="Fechar">✕</button>
  </div>
  <div class="vc-cfg-grupo">
   <span class="vc-cfg-label">Realizados:</span>
   <div class="vc-cfg-controle">
    <button type="button" id="vc-menos-total" class="vc-btn-ajuste" title="Diminuir 1">-1</button>
    <input id="vc-input-total" type="number" min="0">
    <button type="button" id="vc-mais-total" class="vc-btn-ajuste" title="Adicionar 1">+1</button>
   </div>
  </div>
  <div class="vc-cfg-grupo">
   <span class="vc-cfg-label">Meta diária:</span>
   <div class="vc-cfg-controle">
    <input id="vc-meta" type="number" min="1" style="width:84px;">
   </div>
  </div>
  <div class="vc-cfg-acoes">
   <button type="button" id="vc-zerar" class="vc-btn-perigo" title="Zerar contagem de hoje">Zerar dia</button>
   <button type="button" id="vc-salvar" class="vc-btn-salvar-tudo">Salvar</button>
  </div>
 </div>
`;
if(dados.posUI){
    ui.style.left=dados.posUI.left;
    ui.style.top=dados.posUI.top;
}

document.body.appendChild(ui);

/* MÓDULO 2: RELÓGIO PADRONIZADO */

const uiRelogio=document.createElement("div");
uiRelogio.id=ID_RELOGIO;
uiRelogio.textContent="00:00:00";
if(dados.posRelogio){
    uiRelogio.style.left=dados.posRelogio.left;
    uiRelogio.style.top=dados.posRelogio.top;
}

document.body.appendChild(uiRelogio);

/* AVISO VISUAL DA TRAVA DE SEGURANÇA */

const avisoTrava=document.createElement("div");
avisoTrava.id="vc-trava-aviso";
document.body.appendChild(avisoTrava);

/* TRAVA DE 3 CLIQUES NO BOTÃO VERMELHO DE ENCERRAR CHAT */

let cliquesEncerrar=0;
let timerResetTrava=null;
let ultimoBotaoAlvo=null;
let liberadoAte=0;

function elementoEhVermelho(el){
    if(!el||el.nodeType!==1)return false;
    const bg=getComputedStyle(el).backgroundColor||"";
    const rgb=bg.match(/\d+/g);
    if(rgb&&rgb.length>=3){
        const r=Number(rgb[0]),g=Number(rgb[1]),b=Number(rgb[2]);
        const alpha=rgb[3]!==undefined?Number(rgb[3]):1;
        if(alpha>0.2&&r>165&&g<95&&b<95)return true;
    }
    return false;
}

function detectarBotaoEncerrarChat(evento){
    /* Se o painel central aberto for uma chamada ("Interação por chamada"), não aplica trava de chat */
    if(painelCentralEhChamadaDeVoz())return null;

    const caminho=typeof evento.composedPath==="function"?evento.composedPath():[evento.target];

    for(const no of caminho){
        if(!no||no.nodeType!==1)continue;
        if(no.id===ID||no.id===ID_RELOGIO)return null;
    }

    let candidatoBtn=null;
    let temCorVermelha=false;
    let textoAtributos="";

    for(const no of caminho){
        if(!no||no.nodeType!==1)continue;

        const r=no.getBoundingClientRect?.();
        if(!r||r.width===0||r.height===0)continue;

        if(r.top<40||r.top>175||r.left<210)continue;

        if(elementoEhVermelho(no)){
            temCorVermelha=true;
        }

        const tag=(no.tagName||"").toLowerCase();
        const role=no.getAttribute?.("role")||"";
        if(tag==="button"||tag==="gux-button"||role==="button"||no.classList?.contains("btn")){
            if(r.width<=90&&r.height<=60){
                candidatoBtn=no;
            }
        }

        textoAtributos+=" "+(
            (no.getAttribute?.("aria-label")||"")+" "+
            (no.getAttribute?.("title")||"")+" "+
            (no.getAttribute?.("data-testid")||"")+" "+
            (no.getAttribute?.("accent")||"")+" "+
            (typeof no.className==="string"?no.className:"")
        ).toLowerCase();
    }

    if(!candidatoBtn)return null;

    const ehDisconnect=/disconnect|desconectar|encerrar|end-chat|end-interaction|danger|destructive/i.test(textoAtributos);
    const ehChamadaVoz=/voice|call|phone|ligacao|ligação|chamada/i.test(textoAtributos);

    if((temCorVermelha||ehDisconnect)&&!ehChamadaVoz){
        return candidatoBtn;
    }
    return null;
}

function mostrarFeedbackTrava(btn,passo){
    const r=btn.getBoundingClientRect();
    avisoTrava.style.display="block";
    avisoTrava.style.left=Math.max(8,r.left-35)+"px";
    avisoTrava.style.top=(r.bottom+6)+"px";

    if(passo===1){
        avisoTrava.style.color="#f59e0b";
        avisoTrava.style.borderColor="rgba(217,119,6,0.6)";
        avisoTrava.textContent="🔒 1/3 — Clique +2x para encerrar";
    }else if(passo===2){
        avisoTrava.style.color="#f87171";
        avisoTrava.style.borderColor="rgba(239,68,68,0.6)";
        avisoTrava.textContent="⚠️ 2/3 — Último clique encerra!";
    }
}

function interceptarAcaoEncerrar(e){
    if(window.__vcInstanciaAtiva!==INSTANCIA_ATUAL)return;
    if(Date.now()<liberadoAte)return;

    const btn=detectarBotaoEncerrarChat(e);
    if(!btn)return;

    if(e.type==="pointerdown"||(e.type==="click"&&!window.PointerEvent)){
        if(ultimoBotaoAlvo!==btn){
            cliquesEncerrar=0;
            ultimoBotaoAlvo=btn;
        }

        cliquesEncerrar++;
        clearTimeout(timerResetTrava);

        if(cliquesEncerrar>=3){
            cliquesEncerrar=0;
            ultimoBotaoAlvo=null;
            avisoTrava.style.display="none";
            liberadoAte=Date.now()+400;
            return;
        }

        mostrarFeedbackTrava(btn,cliquesEncerrar);

        timerResetTrava=setTimeout(()=>{
            cliquesEncerrar=0;
            ultimoBotaoAlvo=null;
            avisoTrava.style.display="none";
        },3000);
    }

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
}

const eventosBloqueio=["pointerdown","mousedown","pointerup","mouseup","click"];
eventosBloqueio.forEach(ev=>document.addEventListener(ev,interceptarAcaoEncerrar,true));

/* ARRASTAR INDEPENDENTE E SALVAR POSIÇÃO */

function tornarArrastavel(elemento,chavePosicao){
    let arrastando=false;
    let inicioX=0,inicioY=0,posX=0,posY=0;

    elemento.addEventListener("pointerdown",e=>{
        if(e.target.closest("button,input,.vc-config"))return;

        arrastando=true;
        const r=elemento.getBoundingClientRect();

        inicioX=e.clientX;
        inicioY=e.clientY;
        posX=r.left;
        posY=r.top;

        elemento.setPointerCapture(e.pointerId);
    });

    elemento.addEventListener("pointermove",e=>{
        if(!arrastando)return;

        const maxX=window.innerWidth-elemento.offsetWidth;
        const maxY=window.innerHeight-elemento.offsetHeight;

        const novoX=Math.min(Math.max(0,posX+e.clientX-inicioX),Math.max(0,maxX));
        const novoY=Math.min(Math.max(0,posY+e.clientY-inicioY),Math.max(0,maxY));

        elemento.style.left=novoX+"px";
        elemento.style.top=novoY+"px";
        elemento.style.right="auto";
    });

    const finalizarArraste=()=>{
        if(!arrastando)return;
        arrastando=false;
        dados[chavePosicao]={left:elemento.style.left,top:elemento.style.top};
        salvar();
    };

    elemento.addEventListener("pointerup",finalizarArraste);
    elemento.addEventListener("pointercancel",finalizarArraste);
}

tornarArrastavel(ui,"posUI");
tornarArrastavel(uiRelogio,"posRelogio");

/* PAINEL DE CONFIGURAÇÃO */

const configuracao=ui.querySelector("#vc-config");
const inputTotal=ui.querySelector("#vc-input-total");
const inputMeta=ui.querySelector("#vc-meta");

function abrirConfiguracoes(){
    inputTotal.value=dados.total;
    inputMeta.value=dados.meta;
    configuracao.style.display="flex";

    const rect=configuracao.getBoundingClientRect();
    if(rect.right>window.innerWidth-10){
        configuracao.style.left="auto";
        configuracao.style.right="0";
    }else{
        configuracao.style.left="0";
        configuracao.style.right="auto";
    }
}

ui.querySelector("#vc-engrenagem").addEventListener("click",()=>{
    const aberto=configuracao.style.display==="flex";
    if(aberto){
        configuracao.style.display="none";
    }else{
        abrirConfiguracoes();
    }
});

ui.querySelector("#vc-fechar-cfg").addEventListener("click",()=>{
    configuracao.style.display="none";
});

ui.querySelector("#vc-menos-total").addEventListener("click",()=>{
    const atual=Math.max(0,(Number(inputTotal.value)||0)-1);
    inputTotal.value=atual;
});

ui.querySelector("#vc-mais-total").addEventListener("click",()=>{
    const atual=(Number(inputTotal.value)||0)+1;
    inputTotal.value=atual;
});

ui.querySelector("#vc-salvar").addEventListener("click",()=>{
    const novoTotal=Math.floor(Number(inputTotal.value));
    const novaMeta=Math.floor(Number(inputMeta.value));

    if(!Number.isNaN(novoTotal)&&novoTotal>=0){
        dados.total=novoTotal;
    }
    if(!Number.isNaN(novaMeta)&&novaMeta>0){
        dados.meta=novaMeta;
    }

    salvar();
    atualizarVisual();
    configuracao.style.display="none";
});

ui.querySelector("#vc-zerar").addEventListener("click",()=>{
    if(confirm("Deseja zerar a contagem de atendimentos de hoje?")){
        dados.total=0;
        cronometros.clear();
        try{sessionStorage.removeItem(SESSION_TEMPOS);}catch(e){}
        salvar();
        atualizarVisual();
        configuracao.style.display="none";
    }
});

/* DETEÇÃO CALIBRADA PELAS CAPTURAS DE ECRÃ DO SEU GENESYS */

function lerTempoTexto(texto){
    if(!texto)return null;
    const match=texto.trim().match(/^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})$/);
    if(!match)return null;
    const h=Number(match[1]||0);
    const m=Number(match[2]||0);
    const s=Number(match[3]||0);
    return (h*3600)+(m*60)+s;
}

function coletarNosProfundos(raiz,limite=200){
    const lista=[];
    if(!raiz)return lista;
    const pilha=[raiz];
    while(pilha.length>0&&lista.length<limite){
        const atual=pilha.pop();
        if(!atual)continue;
        if(atual.nodeType===1){
            if(atual.classList?.contains("vc-badge-card"))continue;
            if(atual.id===ID||atual.id===ID_RELOGIO)continue;
            lista.push(atual);
            if(atual.shadowRoot){
                pilha.push(atual.shadowRoot);
            }
        }
        const filhos=atual.children||atual.childNodes;
        if(filhos){
            for(let i=filhos.length-1;i>=0;i--){
                const f=filhos[i];
                if(f&&(f.nodeType===1||f.nodeType===11))pilha.push(f);
            }
        }
    }
    return lista;
}

/* 1. Verifica se o painel central aberto neste momento é uma chamada ("Interação por chamada" / "Trabalho pós-chamada" / 5+ botões no cabeçalho) */
function painelCentralEhChamadaDeVoz(){
    /* Procura o rótulo exato da aba da interação no centro (visível em y=210..260, x=230..500 na captura) */
    const elementosCentro=document.querySelectorAll("span,div,a,button,label");
    for(const el of elementosCentro){
        if(el.closest(".interaction-group")||el.closest("#"+ID)||el.closest("#"+ID_RELOGIO))continue;
        if(el.children.length>2)continue;
        const r=el.getBoundingClientRect();
        if(r.width===0||r.height===0)continue;

        /* Faixa do cabeçalho e subcabeçalho da interação central */
        if(r.left>220&&r.top>180&&r.top<290){
            const txt=(el.textContent||"").trim().toLowerCase();
            if(txt.includes("interação por chamada")||txt.includes("interacao por chamada")||txt.includes("trabalho pós-chamada")){
                return true;
            }
            if(txt.includes("envio de mensagens")){
                return false;
            }
        }
    }

    /* Verifica também pela barra de botões de controlo no topo central (chamada tem 6-8 botões: teclado, mute, hold, etc.; chat só tem 2) */
    const botoesTopoCentral=Array.from(document.querySelectorAll("button, gux-button-slot, [role='button']")).filter(b=>{
        if(b.closest(".interaction-group")||b.closest("#"+ID)||b.closest("#"+ID_RELOGIO))return false;
        const r=b.getBoundingClientRect();
        return r.width>=24&&r.width<=55&&r.height>=24&&r.height<=50&&r.top>=100&&r.top<=165&&r.left>=320&&r.left<=650;
    });
    if(botoesTopoCentral.length>=5){
        return true;
    }

    return false;
}

/* 2. Deteta chamada diretamente no cartão lateral (ex: DDD88 / SAC COBRANCA) mesmo sem nunca ter clicado nele */
function detectarLigacaoNoCardLateral(grupo){
    /* A) Varre atributos do ícone (incluindo Shadow DOM e português) */
    const nos=coletarNosProfundos(grupo,120);
    let temIconeMensagem=false;
    let temIconeTelefone=false;

    for(const el of nos){
        if(el.classList?.contains("participant-name")||el.classList?.contains("int-queue"))continue;

        const cls=typeof el.className==="string"?el.className:(el.getAttribute?.("class")||"");
        const iconName=el.getAttribute?.("icon-name")||el.getAttribute?.("name")||"";
        const aria=el.getAttribute?.("aria-label")||el.getAttribute?.("title")||"";
        const testId=el.getAttribute?.("data-testid")||"";
        const sig=`${cls} ${iconName} ${aria} ${testId}`.toLowerCase();

        if(/\b(message|messaging|chat|whatsapp|sms|email|webmessaging|mensagen|mensagem)\b/.test(sig)){
            temIconeMensagem=true;
        }
        if(/(?:^|[\s_:-])(voice|call|phone|handset|audio|telephony|chamada|ligacao|ligação|telefone|voz)(?:$|[\s_:-])/.test(sig)){
            temIconeTelefone=true;
        }
    }

    if(temIconeTelefone&&!temIconeMensagem)return true;
    if(temIconeMensagem)return false;

    /* B) Assinatura estrutural visível nas suas capturas:
          - Nos chats ("COBRANCA DIGITAL"), há sempre 2 linhas de subtexto + timestamp ("Em que posso ajudar?" + "agora"/"1 min").
          - Na chamada ("DDD88" / "SAC COBRANCA"), só existe o nome da fila ("SAC COBRANCA"), sem linha de mensagem nem "agora"/"min"! */
    const nomeParticipante=(grupo.querySelector(".participant-name")?.textContent||"").trim();
    const textoCompletoCard=(grupo.innerText||"").replace(/\s+/g," ").trim();

    if(/^ddd\d+/i.test(nomeParticipante)){
        return true;
    }

    const temTimestampRelativoChat=/\b(agora|\d+\s*min|\d+\s*h)\b/i.test(textoCompletoCard);
    const temLinhaPreviewChat=grupo.querySelector(".int-sup-main, .last-message, [class*='message-preview']")!==null;
    const filaTxt=(grupo.querySelector(".int-queue")?.textContent||"").trim();

    /* Se tem fila (ex: SAC COBRANCA), NÃO tem linha de preview de chat e NÃO tem "agora / X min", é cartão de voz */
    if(filaTxt.length>0&&!temLinhaPreviewChat&&!temTimestampRelativoChat&&!/digital|whatsapp|chat/i.test(filaTxt)){
        return true;
    }

    return false;
}

/* Lê o relógio oficial do Genesys no cabeçalho central (ex: "0:21" debaixo de "DDD88") */
function lerRelogioNativoNoCabecalhoCentral(){
    const nosTopo=document.querySelectorAll("span,div,time");
    for(const el of nosTopo){
        if(el.closest("#"+ID)||el.closest("#"+ID_RELOGIO)||el.closest(".interaction-group"))continue;
        if(el.children.length===0){
            const rect=el.getBoundingClientRect();
            /* Posição exata debaixo do nome no topo central (na captura: x ~ 260, y ~ 125) */
            if(rect.top>=100&&rect.top<=175&&rect.left>=235&&rect.left<=520){
                const seg=lerTempoTexto(el.textContent);
                if(seg!==null)return seg;
            }
        }
    }
    return null;
}

/* CONTROLO ESTÁVEL DE INTERAÇÕES */

const cronometros=new Map();

try{
    const cacheSessao=JSON.parse(sessionStorage.getItem(SESSION_TEMPOS)||"{}");
    for(const [k,v] of Object.entries(cacheSessao)){
        if(v&&typeof v.segundos==="number"){
            cronometros.set(k,{
                isVoz:!!v.isVoz,
                vozManual:!!v.vozManual,
                segundos:v.segundos,
                ativo:false,
                qualificado:!!v.qualificado,
                pontuado:!!v.pontuado,
                ausenteDesde:0
            });
        }
    }
}catch(e){}

function salvarCacheSessao(){
    try{
        const obj={};
        for(const [k,v] of cronometros.entries()){
            obj[k]={
                isVoz:v.isVoz,
                vozManual:v.vozManual,
                segundos:v.segundos,
                qualificado:v.qualificado,
                pontuado:v.pontuado
            };
        }
        sessionStorage.setItem(SESSION_TEMPOS,JSON.stringify(obj));
    }catch(e){}
}

let ultimoInstante=Date.now();
let ultimoSaveSessao=0;
let houvePrimeiraLeitura=false;
let chaveClicadaRecente=null;

function formatarSegundos(totalSeg){
    const s=Math.floor(totalSeg);
    const hrs=Math.floor(s/3600);
    const mins=Math.floor((s%3600)/60);
    const secs=s%60;
    const pad=n=>String(n).padStart(2,"0");
    return hrs>0?`${hrs}:${pad(mins)}:${pad(secs)}`:`${pad(mins)}:${pad(secs)}`;
}

function normalizar(txt){
    return (txt||"").replace(/\s+/g," ").trim().toLowerCase();
}

function estaEncerradoOuWrapUp(grupo){
    const cls=(grupo.className||"").toLowerCase();
    const cardCls=(grupo.querySelector(".acd-interaction-card-v2")?.className||"").toLowerCase();
    return /wrap-?up|disconnected|desconectado/.test(cls+" "+cardCls);
}

function mapearGruposComChaveEstavel(listaGrupos){
    const contadorNomes=new Map();

    return listaGrupos.map(grupo=>{
        const idDom=(
            grupo.getAttribute("data-interaction-id")||
            grupo.id||
            grupo.querySelector("[data-interaction-id]")?.getAttribute("data-interaction-id")||
            ""
        ).trim();

        const nome=grupo.querySelector(".participant-name")?.textContent.replace(/\s+/g," ").trim()||"Cliente";
        const fila=grupo.querySelector(".int-queue")?.textContent.replace(/\s+/g," ").trim()||"";
        const base=idDom?`id::${idDom}`:`${nome}::${fila}`;

        const ocorrencia=(contadorNomes.get(base)||0)+1;
        contadorNomes.set(base,ocorrencia);

        const chave=ocorrencia===1?base:`${base}::#${ocorrencia}`;
        return {
            grupo,
            chave,
            nomeNorm:normalizar(nome),
            selecionado:grupo.classList.contains("is-selected")||grupo.querySelector(".acd-interaction-card-v2.is-selected, .is-selected")!==null
        };
    });
}

function descobrirChaveAbertaNoCentro(itensMapeados){
    if(itensMapeados.length===0)return null;

    /* 1. Cartão com a borda azul selecionada (.is-selected) */
    const marcados=itensMapeados.filter(i=>i.selecionado);
    if(marcados.length===1){
        chaveClicadaRecente=marcados[0].chave;
        return marcados[0].chave;
    }

    /* 2. Nome exibido no cabeçalho central (ex: "DDD88" ou "Silmara Umbelino...") */
    const elementosTopo=document.querySelectorAll("span,div,h1,h2,h3,a");
    for(const el of elementosTopo){
        if(el.closest("#"+ID)||el.closest("#"+ID_RELOGIO)||el.closest(".interaction-group"))continue;
        if(el.children.length>1)continue;

        const rect=el.getBoundingClientRect();
        if(rect.width===0||rect.height===0)continue;
        if(rect.left<220||rect.top<90||rect.top>155)continue;

        const textoCentro=normalizar(el.textContent);
        if(!textoCentro||textoCentro.length<3)continue;

        const bateu=itensMapeados.filter(item=>
            item.nomeNorm&&(textoCentro===item.nomeNorm||textoCentro.startsWith(item.nomeNorm))
        );
        if(bateu.length===1){
            return bateu[0].chave;
        }
    }

    /* 3. Último cartão clicado */
    if(chaveClicadaRecente&&itensMapeados.some(i=>i.chave===chaveClicadaRecente)){
        return chaveClicadaRecente;
    }

    if(itensMapeados.length===1){
        return itensMapeados[0].chave;
    }

    return null;
}

function atualizarBadgeNoCard(grupo,chave,item){
    if(getComputedStyle(grupo).position==="static"){
        grupo.style.position="relative";
    }

    let badge=grupo.querySelector(".vc-badge-card");
    if(!badge){
        badge=document.createElement("span");
        badge.className="vc-badge-card";
        badge.title="Clique se quiser alternar manualmente o modo Chamada Contínua (📞)";
        grupo.appendChild(badge);
    }

    badge.dataset.vcChave=chave;

    const tempoFmt=formatarSegundos(item.segundos);
    const prefixoVoz=item.isVoz?"📞 ":"";

    if(item.pontuado){
        badge.className="vc-badge-card vc-badge-ok-pausado";
        badge.textContent=`${prefixoVoz}✓+1 ${tempoFmt}`;
    }else if(item.segundos>=60||item.qualificado){
        badge.className=item.ativo
            ?"vc-badge-card vc-badge-ok-ativo"
            :"vc-badge-card vc-badge-ok-pausado";
        badge.textContent=`${prefixoVoz}✓ ${tempoFmt}`;
    }else if(item.ativo){
        badge.className="vc-badge-card vc-badge-ativo";
        badge.textContent=`${prefixoVoz}⏱ ${tempoFmt}`;
    }else{
        badge.className="vc-badge-card vc-badge-pausado";
        badge.textContent=`${prefixoVoz}⏸ ${tempoFmt}`;
    }
}

function processarInteracoes(){

    if(dados.data!==hoje()){
        dados.data=hoje();
        dados.total=0;
        cronometros.clear();
        try{sessionStorage.removeItem(SESSION_TEMPOS);}catch(e){}
        salvar();
    }

    const agora=Date.now();
    const delta=Math.max(0,Math.min(1,(agora-ultimoInstante)/1000));
    ultimoInstante=agora;

    const grupos=Array.from(document.querySelectorAll(".interaction-group"));
    const itensMapeados=mapearGruposComChaveEstavel(grupos);
    const chaveAbertaNoCentro=descobrirChaveAbertaNoCentro(itensMapeados);
    const centroEhChamada=painelCentralEhChamadaDeVoz();
    const chavesPresentesAgora=new Set();

    let houvePontuacao=false;
    let jaContouUmChatNesteCiclo=false;

    itensMapeados.forEach(({grupo,chave})=>{
        const encerrado=estaEncerradoOuWrapUp(grupo);
        const estaAbertaNoCentro=(chave===chaveAbertaNoCentro);
        chavesPresentesAgora.add(chave);

        if(!cronometros.has(chave)){
            cronometros.set(chave,{
                isVoz:false,
                vozManual:null,
                segundos:0,
                ativo:false,
                qualificado:false,
                pontuado:false,
                ausenteDesde:0
            });
        }

        const item=cronometros.get(chave);
        item.ausenteDesde=0;

        /* Determina se é chamada de voz:
           - Se o utilizador forçou manualmente num clique, respeita o modo manual;
           - Caso contrário, deteta automaticamente pelo cartão lateral OU por estar aberta no centro com "Interação por chamada".
           - Uma vez detetada como chamada, memoriza item.isVoz = true até encerrar! */
        if(item.vozManual!==null){
            item.isVoz=item.vozManual;
        }else if(!item.isVoz){
            if(detectarLigacaoNoCardLateral(grupo)||(estaAbertaNoCentro&&centroEhChamada)){
                item.isVoz=true;
            }
        }

        if(item.isVoz){
            /* CHAMADA DE VOZ: Conta continuamente em 2º plano (mesmo quando muda para um chat!) */
            item.ativo=!encerrado;
            if(!encerrado){
                item.segundos+=delta;
                /* Quando a chamada está visível no centro, sincroniza com o relógio oficial do Genesys (ex: 0:21 abaixo de DDD88) */
                if(estaAbertaNoCentro&&centroEhChamada){
                    const segOficial=lerRelogioNativoNoCabecalhoCentral();
                    if(segOficial!==null){
                        item.segundos=Math.max(item.segundos,segOficial);
                    }
                }
            }
        }else{
            /* CHAT: Conta APENAS quando está selecionado no centro */
            let estaContandoChat=!encerrado&&estaAbertaNoCentro&&!jaContouUmChatNesteCiclo;
            if(estaContandoChat){
                jaContouUmChatNesteCiclo=true;
            }
            item.ativo=estaContandoChat;
            if(item.ativo){
                item.segundos+=delta;
            }
        }

        if(item.segundos>=60){
            item.qualificado=true;
        }

        if(encerrado&&item.qualificado&&!item.pontuado){
            item.pontuado=true;
            dados.total++;
            houvePontuacao=true;
        }

        atualizarBadgeNoCard(grupo,chave,item);
    });

    /* Proteção de 4s contra re-renderização da lista; pontua +1 quando o atendimento encerrado sai da lista */
    for(const [chave,item] of cronometros.entries()){
        if(!chavesPresentesAgora.has(chave)){
            if(!item.isVoz){
                item.ativo=false;
            }
            if(!item.ausenteDesde){
                item.ausenteDesde=agora;
            }else if(agora-item.ausenteDesde>=4000){
                if(houvePrimeiraLeitura&&item.qualificado&&!item.pontuado){
                    dados.total++;
                    houvePontuacao=true;
                }
                cronometros.delete(chave);
            }
        }
    }

    if(houvePontuacao){
        salvar();
    }

    if(agora-ultimoSaveSessao>=1000){
        ultimoSaveSessao=agora;
        salvarCacheSessao();
    }

    if(grupos.length>0||!houvePrimeiraLeitura){
        houvePrimeiraLeitura=true;
    }
}

/* ATUALIZAÇÃO DOS DOIS WIDGETS */

function atualizarVisual(){

    const elTotal=ui.querySelector("#vc-total");
    const elBarra=ui.querySelector("#vc-barra");

    elTotal.textContent=dados.total+"/"+dados.meta;
    elTotal.classList.toggle("vc-meta-batida",dados.total>=dados.meta);

    const pctMeta=Math.min(100,(dados.total/dados.meta)*100);
    elBarra.style.width=pctMeta+"%";
    elBarra.style.background=dados.total>=dados.meta?"#22c55e":"#d97706";

    uiRelogio.textContent=
        new Date().toLocaleTimeString("pt-BR",{hour12:false});
}

/* CICLO RÁPIDO + CLIQUE NA ETIQUETA EM CAPTURA PRIORITÁRIA */

let ativo=true;

function ciclo(){
    if(!ativo||window.__vcInstanciaAtiva!==INSTANCIA_ATUAL){
        ativo=false;
        clearInterval(intervalo);
        return;
    }
    try{
        processarInteracoes();
        atualizarVisual();
    }catch(erro){
        console.warn("Vitor Control:",erro);
    }
}

const intervalo=setInterval(ciclo,250);

const onInteracaoUsuario=e=>{
    if(!ativo||window.__vcInstanciaAtiva!==INSTANCIA_ATUAL)return;
    const caminho=typeof e.composedPath==="function"?e.composedPath():[e.target];

    const badgeClicado=caminho.find(no=>no&&no.nodeType===1&&no.classList?.contains("vc-badge-card"));
    if(badgeClicado){
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        const k=badgeClicado.dataset.vcChave;
        const reg=k?cronometros.get(k):null;
        if(reg){
            reg.vozManual=!reg.isVoz;
            reg.isVoz=reg.vozManual;
            salvarCacheSessao();
            ciclo();
        }
        return;
    }

    for(const no of caminho){
        if(no&&no.nodeType===1&&no.classList?.contains("interaction-group")){
            const grupos=Array.from(document.querySelectorAll(".interaction-group"));
            const mapeados=mapearGruposComChaveEstavel(grupos);
            const achado=mapeados.find(m=>m.grupo===no);
            if(achado){
                chaveClicadaRecente=achado.chave;
            }
            break;
        }
    }
    ciclo();
};
document.addEventListener("pointerdown",onInteracaoUsuario,true);

window.__vcCleanup=()=>{
    ativo=false;
    clearInterval(intervalo);
    salvarCacheSessao();
    document.removeEventListener("pointerdown",onInteracaoUsuario,true);
    eventosBloqueio.forEach(ev=>document.removeEventListener(ev,interceptarAcaoEncerrar,true));
};

window.addEventListener("pagehide",window.__vcCleanup);

ciclo();

})();
