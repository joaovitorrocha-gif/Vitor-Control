javascript:(()=>{"use strict";

/* VITOR CONTROL — INTEGRAÇÃO INICIAL GENESYS */

const ID="vitor-control-integrado";
const STORAGE="vitor-control-dados-v2";

if(document.getElementById(ID)){
    alert("Vitor Control já está iniciado.");
    return;
}

const dados=(()=>{
    try{
        return JSON.parse(localStorage.getItem(STORAGE))||
        {meta:45,total:0,concluidos:[]};
    }catch{
        return {meta:45,total:0,concluidos:[]};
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
 background:#20242b;
 color:#fff;
 border:1px solid #59616d;
 border-radius:6px;
 padding:7px 10px;
 font:12px Arial,sans-serif;
 box-shadow:0 2px 8px #0005;
 user-select:none;
 cursor:move;
}
#${ID} .vc-linha{
 display:flex;
 align-items:center;
 gap:10px;
}
#${ID} .vc-total{
 font-size:17px;
 font-weight:bold;
}
#${ID} .vc-relogio{
 font-size:14px;
 font-variant-numeric:tabular-nums;
}
#${ID} button{
 background:#343b46;
 color:#fff;
 border:0;
 border-radius:4px;
 padding:4px 7px;
 cursor:pointer;
}
#${ID} .vc-config{
 display:none;
 padding-top:8px;
}
#${ID} input{
 width:48px;
}
`;

document.head.appendChild(estilo);

const ui=document.createElement("div");
ui.id=ID;
ui.innerHTML=`
 <div class="vc-linha">
  <strong>ATENDIMENTOS</strong>
  <span class="vc-total" id="vc-total">0/45</span>
  <span class="vc-relogio" id="vc-relogio">00:00:00</span>
  <button type="button" id="vc-engrenagem">⚙</button>
 </div>
 <div class="vc-config" id="vc-config">
  Meta diária:
  <input id="vc-meta" type="number" min="1">
  <button type="button" id="vc-salvar">Salvar</button>
 </div>
`;

document.body.appendChild(ui);

/* MOVIMENTAÇÃO DO INDICADOR */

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

    ui.style.left=Math.max(0,posX+e.clientX-inicioX)+"px";
    ui.style.top=Math.max(0,posY+e.clientY-inicioY)+"px";
    ui.style.right="auto";
});

ui.addEventListener("pointerup",()=>arrastando=false);
ui.addEventListener("pointercancel",()=>arrastando=false);

/* CONFIGURAÇÃO DA META */

const configuracao=ui.querySelector("#vc-config");

ui.querySelector("#vc-engrenagem").addEventListener("click",()=>{
    configuracao.style.display=
        configuracao.style.display==="block"?"none":"block";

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

/* CONTROLE INDIVIDUAL DOS ATENDIMENTOS */

const cronometros=new Map();

let atendimentoAtual=null;
let ultimoInstante=Date.now();

function identificar(card){

    const grupo=card.closest(".interaction-group");
    if(!grupo)return null;

    const nome=grupo.querySelector(".participant-name")
        ?.textContent.trim()||"";

    const fila=card.querySelector(".int-queue")
        ?.textContent.trim()||"";

    const tipo=card.querySelector(".interaction-type-icon-v2")
        ?.className||"";

    const mensagem=card.querySelector(".int-sup-main")
        ?.textContent.trim()||"";

    if(!nome)return null;

    return [nome,fila,tipo,mensagem].join("::");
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

/* INDICADORES */

function atualizarVisual(){

    ui.querySelector("#vc-total").textContent=
        dados.total+"/"+dados.meta;

    ui.querySelector("#vc-relogio").textContent=
        new Date().toLocaleTimeString("pt-BR",{hour12:false});
}

/* CICLO LEVE: SEM MUTATIONOBSERVER E SEM ALTERAR O DOM DO GENESYS */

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

/* INICIALIZAÇÃO */

ciclo();

})();
