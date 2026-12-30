javascript:(()=>{"use strict";

/* VITOR CONTROL v6.2 — CORES SUAVES + WIDGETS PADRONIZADOS + TRAVA DE 3 CLIQUES */

const ID="vitor-control-integrado";
const ID_RELOGIO="vitor-control-relogio-box";
const STORAGE="vitor-control-dados-v2";

if(document.getElementById(ID)){
    alert("Vitor Control já está iniciado. Dê F5 na página antes de rodar a nova versão.");
    return;
}

const hoje=()=>new Date().toLocaleDateString("pt-BR");

const dados=(()=>{
    const padrao={data:hoje(),meta:45,total:0,concluidos:[]};
    try{
        const salvo=JSON.parse(localStorage.getItem(STORAGE));
        if(!salvo)return padrao;
        if(salvo.data!==hoje()){
            return {data:hoje(),meta:salvo.meta||45,total:0,concluidos:[]};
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
 position:fixed;
 z-index:999999;
 height:38px;
 box-sizing:border-box;
 background:rgba(24,28,36,0.96);
 color:#f8fafc;
 border:1px solid rgba(148,163,184,0.28);
 border-radius:8px;
 font:600 16px "Segoe UI",system-ui,-apple-system,sans-serif;
 font-variant-numeric:tabular-nums;
 box-shadow:0 4px 14px rgba(0,0,0,0.35);
 user-select:none;
 cursor:move;
 display:flex;
 align-items:center;
 justify-content:center;
 padding:0 12px;
}
#${ID}{
 top:10px;
 left:41%;
 min-width:112px;
 flex-direction:column;
 overflow:visible;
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
 transition:color 0.3s;
}
#${ID} .vc-total.vc-meta-batida{
 color:#6ee7b7;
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
 transition:background 0.2s, color 0.2s;
}
#${ID} button:hover{
 background:#475569;
 color:#fff;
}
#${ID} button.vc-btn-ok{
 width:auto;
 padding:0 8px;
 font-size:11px;
 font-weight:600;
 background:#d97706;
 color:#fff;
}
#${ID} button.vc-btn-perigo{
 width:auto;
 padding:0 8px;
 font-size:11px;
 font-weight:600;
 background:#991b1b;
 color:#fff;
}
#${ID} button.vc-btn-perigo:hover{
 background:#b91c1c;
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
 background:#f59e0b;
 transition:width 0.3s ease, background 0.3s ease;
}
#${ID} .vc-config{
 display:none;
 position:absolute;
 top:44px;
 left:0;
 background:rgba(24,28,36,0.98);
 border:1px solid rgba(148,163,184,0.28);
 border-radius:8px;
 padding:8px 10px;
 box-shadow:0 6px 18px rgba(0,0,0,0.45);
 align-items:center;
 gap:6px;
 font-size:12px;
 white-space:nowrap;
}
#${ID} input{
 width:48px;
 height:24px;
 box-sizing:border-box;
 background:#0f172a;
 color:#fff;
 border:1px solid #475569;
 border-radius:4px;
 padding:0 6px;
 font-size:12px;
 font-weight:600;
}

/* ETIQUETA INDIVIDUAL COM CORES SUAVES E CONFORTÁVEIS */
.vc-badge-card{
 position:absolute;
 top:6px;
 right:8px;
 z-index:50;
 font:600 11px "Segoe UI",Arial,sans-serif;
 font-variant-numeric:tabular-nums;
 padding:2px 7px;
 border-radius:5px;
 pointer-events:none;
 box-shadow:0 1px 3px rgba(0,0,0,0.2);
 transition:background 0.25s, color 0.25s, border-color 0.25s;
}
/* Laranja suave enquanto conta antes de 1 minuto */
.vc-badge-ativo{
 background:#291d12;
 color:#fbbf24;
 border:1px solid rgba(245,158,11,0.55);
}
/* Cinza discreto quando pausado antes de 1 minuto */
.vc-badge-pausado{
 background:#1e2229;
 color:#94a3b8;
 border:1px solid rgba(100,116,139,0.4);
}
/* Verde sálvia fosco (sem brilho forte) após 1 minuto e ativo */
.vc-badge-ok-ativo{
 background:#0f261f;
 color:#6ee7b7;
 border:1px solid rgba(16,185,129,0.5);
}
/* Verde musgo bem sereno após 1 minuto e pausado */
.vc-badge-ok-pausado{
 background:#14231e;
 color:#86b6a2;
 border:1px solid rgba(52,115,92,0.4);
}

/* AVISO FLUTUANTE DA TRAVA DE 3 CLIQUES NO BOTÃO VERMELHO */
#vc-trava-aviso{
 position:fixed;
 z-index:9999999;
 background:#1e2229;
 color:#fbbf24;
 border:1px solid rgba(245,158,11,0.6);
 border-radius:6px;
 padding:4px 9px;
 font:600 11px "Segoe UI",Arial,sans-serif;
 box-shadow:0 4px 12px rgba(0,0,0,0.4);
 pointer-events:none;
 display:none;
 white-space:nowrap;
}
`;

document.head.appendChild(estilo);

/* MÓDULO 1: CONTADOR LIMPO + ENGRENAGEM */

const ui=document.createElement("div");
ui.id=ID;
ui.innerHTML=`
 <div class="vc-linha">
  <span class="vc-total" id="vc-total">0/45</span>
  <button type="button" id="vc-engrenagem" title="Configurações">⚙</button>
 </div>
 <div class="vc-barra-bg">
  <div class="vc-barra-fill" id="vc-barra"></div>
 </div>
 <div class="vc-config" id="vc-config">
  <span>Meta:</span>
  <input id="vc-meta" type="number" min="1">
  <button type="button" id="vc-salvar" class="vc-btn-ok">OK</button>
  <button type="button" id="vc-zerar" class="vc-btn-perigo" title="Zerar contagem de hoje">Zerar</button>
 </div>
`;

document.body.appendChild(ui);

/* MÓDULO 2: RELÓGIO PADRONIZADO */

const uiRelogio=document.createElement("div");
uiRelogio.id=ID_RELOGIO;
uiRelogio.textContent="00:00:00";

document.body.appendChild(uiRelogio);

/* AVISO VISUAL DA TRAVA DE SEGURANÇA */

const avisoTrava=document.createElement("div");
avisoTrava.id="vc-trava-aviso";
document.body.appendChild(avisoTrava);

/* TRAVA DE 3 CLIQUES NO BOTÃO VERMELHO DE ENCERRAR CHAT */

let cliquesEncerrar=0;
let timerResetTrava=null;
let ultimoBotaoAlvo=null;

function ehBotaoEncerrarChat(elemento){
    if(!elemento||elemento.closest("#"+ID)||elemento.closest("#"+ID_RELOGIO))return null;

    const btn=elemento.closest("button, [role='button'], gux-button");
    if(!btn)return null;

    const r=btn.getBoundingClientRect();
    if(r.width===0||r.height===0||r.top<45||r.top>165||r.left<220)return null;

    const texto=(
        (btn.getAttribute("aria-label")||"")+" "+
        (btn.getAttribute("title")||"")+" "+
        (btn.getAttribute("data-testid")||"")+" "+
        (btn.className||"")
    ).toLowerCase();

    const estiloBtn=getComputedStyle(btn);
    const bg=estiloBtn.backgroundColor||"";

    let fundoVermelho=false;
    const rgb=bg.match(/\d+/g);
    if(rgb&&rgb.length>=3){
        const red=Number(rgb[0]),green=Number(rgb[1]),blue=Number(rgb[2]);
        if(red>170&&green<85&&blue<85)fundoVermelho=true;
    }

    const ehDisconnect=/disconnect|desconectar|encerrar|end-chat|end-interaction|danger|destructive/i.test(texto);
    const ehChamadaVoz=/voice|call|phone|ligacao|ligação|chamada/i.test(texto);

    if((fundoVermelho||ehDisconnect)&&!ehChamadaVoz){
        return btn;
    }
    return null;
}

function mostrarFeedbackTrava(btn,passo){
    const r=btn.getBoundingClientRect();
    avisoTrava.style.display="block";
    avisoTrava.style.left=Math.max(8,r.left-25)+"px";
    avisoTrava.style.top=(r.bottom+6)+"px";

    if(passo===1){
        avisoTrava.style.color="#fbbf24";
        avisoTrava.style.borderColor="rgba(245,158,11,0.6)";
        avisoTrava.textContent="🔒 1/3 — Clique +2x para encerrar";
    }else if(passo===2){
        avisoTrava.style.color="#f87171";
        avisoTrava.style.borderColor="rgba(239,68,68,0.6)";
        avisoTrava.textContent="⚠️ 2/3 — Último clique encerra!";
    }
}

document.addEventListener("click",e=>{
    const btn=ehBotaoEncerrarChat(e.target);
    if(!btn)return;

    if(ultimoBotaoAlvo!==btn){
        cliquesEncerrar=0;
        ultimoBotaoAlvo=btn;
    }

    cliquesEncerrar++;
    clearTimeout(timerResetTrava);

    if(cliquesEncerrar<3){
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();

        mostrarFeedbackTrava(btn,cliquesEncerrar);

        timerResetTrava=setTimeout(()=>{
            cliquesEncerrar=0;
            ultimoBotaoAlvo=null;
            avisoTrava.style.display="none";
        },3000);
    }else{
        cliquesEncerrar=0;
        ultimoBotaoAlvo=null;
        avisoTrava.style.display="none";
    }
},true);

/* ARRASTAR INDEPENDENTE */

function tornarArrastavel(elemento){
    let arrastando=false;
    let inicioX=0,inicioY=0,posX=0,posY=0;

    elemento.addEventListener("pointerdown",e=>{
        if(e.target.closest("button,input"))return;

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

        const maxX=window.innerWidth
