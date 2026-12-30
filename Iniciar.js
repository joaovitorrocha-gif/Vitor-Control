javascript:(()=>{"use strict";

/* VITOR CONTROL v2.1 — INTEGRAÇÃO GENESYS */

const ID="vitor-control-integrado";
const STORAGE="vitor-control-dados-v2";

if(document.getElementById(ID)){
    alert("Vitor Control já está iniciado.");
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
#${ID}{
 position:fixed;
 z-index:999999;
 top:12px;
 right:300px;
 background:#1e2229;
 color:#f1f5f9;
 border:1px solid #475569;
 border-radius:8px;
 padding:8px 12px;
 font:12px "Segoe UI",Arial,sans-serif;
 box-shadow:0 4px 12px rgba(0,0,0,0.35);
 user-select:none;
 cursor:move;
 min-width:210px;
}
#${ID} .vc-linha{
 display:flex;
 align-items:center;
 justify-content:space-between;
 gap:10px;
}
#${ID} .vc-titulo{
 font-size:10px;
 letter-spacing:0.5px;
 color:#94a3b8;
 font-weight:700;
}
#${ID} .vc-total{
 font-size:17px;
 font-weight:700;
 color:#fff;
 transition:color 0.3s;
}
#${ID} .vc-total.vc-meta-batida{
 color:#4ade80;
}
#${ID} .vc-status-atual{
 font-size:11px;
 color:#38bdf8;
 font-variant-numeric:tabular-nums;
 min-width:46px;
 text-align:right;
}
#${ID} .vc-relogio{
 font-size:13px;
 color:#cbd5e1;
 font-variant-numeric:tabular-nums;
}
#${ID} button{
 background:#334155;
 color:#fff;
 border:0;
 border-radius:4px;
 padding:4px 8px;
 cursor:pointer;
 font-size:11px;
 transition:background 0.2s;
}
#${ID} button:hover{
 background:#475569;
}
#${ID} button.vc-btn-perigo{
 background:#7f1d1d;
}
#${ID} button.vc-btn-perigo:hover{
 background:#991b1b;
}
#${ID} .vc-barra-bg{
 width:100%;
 height:3px;
 background:#334155;
 border-radius:2px;
 margin-top:6px;
 overflow:hidden;
}
#${ID} .vc-barra-fill{
 height:100%;
 width:0%;
 background:#38bdf8;
 transition:width 0.3s ease, background 0.3s ease;
}
#${ID} .vc-config{
 display:none;
 margin-top:8px;
 padding-top:8px;
 border-top:1px solid #334155;
 align-items:center;
 justify-content:space-between;
 gap:6px;
}
#${ID} input{
 width:50px;
 background:#0f172a;
 color:#fff;
 border:1px solid #475569;
 border-radius:4px;
 padding:3px 5px;
}
`;

document.head.appendChild(estilo);

const ui=document.createElement("div");
ui.id=ID;
ui.innerHTML=`
 <div class="vc-linha">
  <div>
   <div class="vc-titulo">ATENDIMENTOS</div>
   <span class="vc-total" id="vc-total">0/45</span>
  </div>
  <span class="vc-status-atual" id="vc-atual" title="Tempo no atendimento atual">--</span>
  <span class="vc-relogio" id="vc-relogio">00:00:00</span>
  <button type="button" id="vc-engrenagem" title="Configurações">⚙</button>
 </div>
 <div class="vc-barra-bg">
  <div class="vc-barra-fill" id="vc-barra"></div>
 </div>
 <div class="vc-config" id="vc-config">
  <div>
   Meta: <input id="vc-meta" type="number" min="1">
   <button type="button" id="vc-salvar">OK</button>
  </div>
  <button type="button" id="vc-zerar" class="vc-btn-perigo" title="Zerar contagem de hoje">Zerar</button>
 </div>
`;

document.body.appendChild(ui);

/* MOVIMENTAÇÃO SEGURA DENTRO DA TELA */

let arrastando=false;
let inicioX=0,inicioY=0,posX=0,posY=0;

ui.addEventListener("pointerdown",e=>{
    if(e.target.closest("button,input"))return;

    arrastando=true;
    const r=ui.getBoundingClientRect();

    inicioX=e.clientX;
    inicioY=e.clientY;
    posX=r.left;
    posY=r.top;

    ui.setPointerCapture(e.pointerId);
});

ui.addEventListener("pointermove",e=>{
    if(!arrastando)return;

    const maxX=window.innerWidth-ui.offsetWidth;
    const maxY=window.innerHeight-ui.offsetHeight;

    const novoX=Math.min(Math.max(0,posX+e.clientX-inicioX),Math.max(0,maxX));
    const novoY=Math.min(Math.max(0,posY+e.clientY-inicioY),Math.max(0,maxY));

    ui.style.left=novoX+"px";
    ui.style.top=novoY+"px";
    ui.style.right="auto";
});

ui.addEventListener("pointerup",()=>arrastando=false);
ui.addEventListener("pointercancel",()=>arrastando=false);

/* CONFIGURAÇÃO DA META E RESET */

const configuracao=ui.querySelector("#vc-config");

ui.querySelector("#vc-engrenagem").addEventListener("click",()=>{
    const aberto=configuracao.style.display==="flex";
    configuracao.style.display=aberto?"none":"flex";
    ui.querySelector("#vc-meta").value=dados.meta;
});

ui.querySelector("#vc-salvar").addEventListener("click",()=>{
    const meta=Number(ui.querySelector("#vc-meta").value);

    if(Number.isInteger(meta)&&meta>0){
        dados.meta=meta;
        salvar();
        atualizarVisual();
        configuracao.style.display="none";
    }
});

ui.querySelector("#vc-zerar").addEventListener("click",()=>{
    if(confirm("Deseja zerar a contagem de atendimentos de hoje?")){
        dados.total=0;
        dados.concluidos=[];
        cronometros.clear();
        atendimentoAtual=null;
        salvar();
        atualizarVisual();
        configuracao.style.display="none";
    }
});

/* CONTROLE INDIVIDUAL DOS ATENDIMENTOS */

const cronometros=new Map();

let atendimentoAtual=null;
let ultimoInstante=Date.now();

function identificar(card){

    const grupo=card.closest(".interaction-group");
    if(!grupo)return null;

    /* Tenta capturar ID nativo do Genesys se existir no DOM */
    const idNativo=card.getAttribute("data-interaction-id")||
        grupo.getAttribute("data-interaction-id")||
        card.id||"";

    const nome=grupo.querySelector(".participant-name")
        ?.textContent.trim()||"";

    const fila=card.querySelector(".int-queue")
        ?.textContent.trim()||"";

    const tipo=card.querySelector(".interaction-type-icon-v2")
        ?.className||"";

    if(!nome&&!idNativo)return null;

    /* Removido .int-sup-main para o ID não mudar a cada nova mensagem */
    return idNativo?[idNativo,nome].join("::"):[nome,fila,tipo].join("::");
}

function localizarAtendimento(){

    const selecionado=document.querySelector(
        ".interaction-group.is-selected .acd-interaction-card-v2.is-selected"
    );

    if(selecionado)return selecionado;

    return document.querySelector(
        ".interaction-group.is-selected .acd-interaction-card-v2"
    );
}

function trocarAtendimento(novoId){

    if(atendimentoAtual===novoId)return;

    if(atendimentoAtual&&cronometros.has(atendimentoAtual)){
        cronometros.get(atendimentoAtual).ativo=false;
    }

    atendimentoAtual=novoId;

    if(!novoId)return;

    if(!cronometros.has(novoId)){
        cronometros.set(novoId,{
            segundos:0,
            ativo:true,
            contabilizado:dados.concluidos.includes(novoId)
        });
    }else{
        cronometros.get(novoId).ativo=true;
    }

    ultimoInstante=Date.now();
}

function verificarAtendimento(){

    /* Verifica virada de dia enquanto a aba estiver aberta */
    if(dados.data!==hoje()){
        dados.data=hoje();
        dados.total=0;
        dados.concluidos=[];
        cronometros.clear();
        atendimentoAtual=null;
        salvar();
    }

    const card=localizarAtendimento();

    if(!card){
        trocarAtendimento(null);
        return;
    }

    const id=identificar(card);
    if(!id)return;

    trocarAtendimento(id);
}

function contabilizar(){

    if(!atendimentoAtual)return;

    const timer=cronometros.get(atendimentoAtual);
    if(!timer||!timer.ativo)return;

    const agora=Date.now();
    const intervalo=Math.max(
        0,
        Math.min(2,(agora-ultimoInstante)/1000)
    );

    ultimoInstante=agora;
    timer.segundos+=intervalo;

    if(timer.segundos>=60&&!timer.contabilizado){

        timer.contabilizado=true;

        if(!dados.concluidos.includes(atendimentoAtual)){
            dados.concluidos.push(atendimentoAtual);
            dados.total++;
            salvar();
        }
    }
}

/* INDICADORES VISUAIS */

function atualizarVisual(){

    const elTotal=ui.querySelector("#vc-total");
    const elAtual=ui.querySelector("#vc-atual");
    const elBarra=ui.querySelector("#vc-barra");

    elTotal.textContent=dados.total+"/"+dados.meta;
    elTotal.classList.toggle("vc-meta-batida",dados.total>=dados.meta);

    if(atendimentoAtual&&cronometros.has(atendimentoAtual)){
        const t=cronometros.get(atendimentoAtual);
        if(t.contabilizado){
            elAtual.textContent="✓ 60s";
            elAtual.style.color="#4ade80";
            elBarra.style.width="100%";
            elBarra.style.background="#4ade80";
        }else{
            const seg=Math.floor(t.segundos);
            elAtual.textContent=seg+"s/60s";
            elAtual.style.color="#38bdf8";
            elBarra.style.width=Math.min(100,(t.segundos/60)*100)+"%";
            elBarra.style.background="#38bdf8";
        }
    }else{
        elAtual.textContent="--";
        elAtual.style.color="#64748b";
        elBarra.style.width="0%";
    }

    ui.querySelector("#vc-relogio").textContent=
        new Date().toLocaleTimeString("pt-BR",{hour12:false});
}

/* CICLO LEVE */

let ativo=true;

function ciclo(){

    if(!ativo)return;

    try{
        verificarAtendimento();
        contabilizar();
        atualizarVisual();
    }catch(erro){
        console.warn("Vitor Control:",erro);
    }
}

const intervalo=setInterval(ciclo,1000);

window.addEventListener("pagehide",()=>{
    ativo=false;
    clearInterval(intervalo);
});

ciclo();

})();
