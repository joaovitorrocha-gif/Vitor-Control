javascript:(()=>{"use strict";

/* VITOR CONTROL v6.8 — CONTA APENAS A INTERAÇÃO ABERTA + PAINEL EXPANDIDO + CORES SUAVES */

const ID="vitor-control-integrado";
const ID_RELOGIO="vitor-control-relogio-box";
const STORAGE="vitor-control-dados-v2";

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
    const padrao={data:hoje(),meta:45,total:0,concluidos:[],posUI:null,posRelogio:null};
    try{
        const salvo=JSON.parse(localStorage.getItem(STORAGE));
        if(!salvo)return padrao;
        if(salvo.data!==hoje()){
            return {
                data:hoje(),
                meta:salvo.meta||45,
                total:0,
                concluidos:[],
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
 transition:color 0.3s;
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
 transition:background 0.2s, color 0.2s;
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
 transition:width 0.3s ease, background 0.3s ease;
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

/* ETIQUETA INDIVIDUAL COM CORES EQUILIBRADAS */
.vc-badge-card{
 position:absolute !important;
 top:6px !important;
 right:8px !important;
 z-index:50 !important;
 font:600 11px "Segoe UI",Arial,sans-serif !important;
 font-variant-numeric:tabular-nums !important;
 padding:2px 7px !important;
 border-radius:5px !important;
 pointer-events:none !important;
 box-shadow:0 1px 3px rgba(0,0,0,0.22) !important;
 transition:background 0.25s, color 0.25s, border-color 0.25s !important;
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

/* MÓDULO 1: CONTADOR LIMPO + PAINEL DE CONFIGURAÇÃO EXPANDIDO */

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
  <div class="vc-cfg-header">
   <span>AJUSTES DO DIA</span>
   <button type="button" id="vc-fechar-cfg" class="vc-cfg-fechar" title="Fechar">✕</button>
  </div>
  <div class="vc-cfg-grupo">
   <span class="vc-cfg-label">Realizados:</span>
   <div class
