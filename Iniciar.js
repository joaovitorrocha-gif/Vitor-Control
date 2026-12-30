javascript:(()=>{"use strict";

/* VITOR CONTROL v4.1 — TRAVA ÚNICA POR CARD E IDENTIDADE ISOLADA */

const ID="vitor-control-integrado";
const STORAGE="vitor-control-dados-v2";

if(document.getElementById(ID)){
    alert("Vitor Control já está iniciado. Recarregue a página (F5) se quiser atualizar a versão.");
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
 top:10px;
 left:43%;
 background:#1e2229;
 color:#f1f5f9;
 border:1px solid #475569;
 border-radius:8px;
 padding:7px 11px;
 font:12px "Segoe UI",Arial,sans-serif;
 box-shadow:0 4px 14px rgba(0,0,0,0.45);
 user-select:none;
 cursor:move;
 min-width:225px;
}
#${ID} .vc-linha{
 display:flex;
 align-items:center;
 justify-content:space-between;
 gap:8px;
}
#${ID} .vc-titulo{
 font-size:9px;
 letter-spacing:0.6px;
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
 font-size:12px;
 font-weight:600;
 color:#38bdf8;
 font-variant-numeric:tabular-nums;
 text-align:right;
}
#${ID} .vc-relogio{
 font-size:12px;
 color:#cbd5e1;
 font-variant-numeric:tabular-nums;
}
#${ID} button{
 background:#334155;
 color:#fff;
 border:0;
 border-radius:4px;
 padding:4px 7px;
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
 margin-top:5px;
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

/* ETIQUETA INDIVIDUAL INJETADA EM CADA CONVERSA/INTERAÇÃO */
.vc-badge-card{
 position:absolute;
 top:6px;
 right:8px;
 z-index:50;
 font:700 11px "Segoe UI",Arial,sans-serif;
 font-variant-numeric:tabular-nums;
 padding:2px 6px;
 border-radius:5px;
 pointer-events:none;
 box-shadow:0 1px 4px rgba(0,0,0,0.25);
}
.vc-badge-ativo{
 background:#0f172a;
 color:#38bdf8;
 border:1px solid #38bdf8;
}
.vc-badge-pausado{
 background:#1e293b;
 color:#94a3b8;
 border:1px solid #475569;
}
.vc-badge-ok-ativo{
 background:#052e16;
 color:#4ade80;
 border:1px solid #22c55e;
}
.vc-badge-ok-pausado{
 background:#0f291e;
 color:#86efac;
 border:1px solid #166534;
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
  <span class="vc-status-atual" id="vc-atual" title="Tempo ativo na interação selecionada">--</span>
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

/* MOVIMENTAÇÃO SEGURA DO PAINEL SUPERIOR */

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

/* CONFIGURAÇÕES */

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
        salvar();
        atualizarVisual();
        configuracao.style.display="none";
    }
});

/* IDENTIDADE ÚNICA GARANTIDA POR ELEMENTO DOM + ATRIBUTOS */

const cronometros=new Map();
const idsPorElemento=new WeakMap();
let contadorSequencial=0;
let ultimoInstante=Date.now();

function formatarSegundos(totalSeg){
    const s=Math.floor(totalSeg);
    const hrs=Math.floor(s/3600);
    const mins=Math.floor((s%3600)/60);
    const secs=s%60;
    const pad=n=>String(n).padStart(2,"0");
    return hrs>0?`${hrs}:${pad(mins)}:${pad(secs)}`:`${pad(mins)}:${pad(secs)}`;
}

function obterChaveUnica(card,grupo){
    /* 1. Se este card específico já recebeu uma chave nesta sessão, reutiliza */
    if(idsPorElemento.has(card)){
        return idsPorElemento.get(card);
    }

    /* 2. Busca ID nativo do Genesys no card, grupo ou atributos data-* */
    let idNativo="";
    for(const el of [card,grupo]){
        if(!el)continue;
        idNativo=el.getAttribute("data-interaction-id")||
            el.getAttribute("data-conversation-id")||
            el.getAttribute("data-id")||
            el.id||"";
        if(idNativo)break;
    }

    const nome=grupo.querySelector(".participant-name")
        ?.textContent.trim()||"Cliente";

    const fila=card.querySelector(".int-queue")
        ?.textContent.trim()||"";

    const tipoEl=card.querySelector(".interaction-type-icon-v2, [class*='interaction-type-icon']");
    const tipo=tipoEl?.className||"";

    /* 3. Se não houver ID nativo, cria um identificador exclusivo para este card DOM */
    contadorSequencial++;
    const chave=idNativo
        ?`${idNativo}::${nome}`
        :`${nome}::${fila}::${tipo}::inst_${contadorSequencial}`;

    idsPorElemento.set(card,chave);
    return chave;
}

function identificar(card){
    const grupo=card.closest(".interaction-group");
    if(!grupo)return null;

    const nome=grupo.querySelector(".participant-name")
        ?.textContent.trim()||"Cliente";

    const tipoEl=card.querySelector(".interaction-type-icon-v2, [class*='interaction-type-icon']");
    const tipo=tipoEl?.className||"";
    const isVoz=/voice|call|phone/i.test(tipo+card.innerHTML);

    const chave=obterChaveUnica(card,grupo);

    return {chave,nome,isVoz,grupo};
}

function encontrarUnicoCardAtivo(cards){
    if(cards.length===0)return null;

    /* Prioridade 1: card explicitamente marcado como .is-selected dentro de grupo .is-selected */
    for(const card of cards){
        const grupo=card.closest(".interaction-group");
        if(grupo&&grupo.classList.contains("is-selected")&&card.classList.contains("is-selected")){
            return card;
        }
    }

    /* Prioridade 2: primeiro card dentro de um grupo .is-selected */
    for(const card of cards){
        const grupo=card.closest(".interaction-group");
        if(grupo&&grupo.classList.contains("is-selected")){
            return card;
        }
    }

    /* Prioridade 3: card com aria-selected="true" ou aria-current="true" */
    for(const card of cards){
        if(card.getAttribute("aria-selected")==="true"||card.getAttribute("aria-current")==="true"){
            return card;
        }
    }

    /* Se nenhum estiver selecionado/aberto, retorna null (todos ficam pausados) */
    return null;
}

function atualizarBadgeNoCard(grupo,card,item){
    const alvo=grupo||card;
    if(getComputedStyle(alvo).position==="static"){
        alvo.style.position="relative";
    }

    let badge=alvo.querySelector(".vc-badge-card");
    if(!badge){
        badge=document.createElement("span");
        badge.className="vc-badge-card";
        alvo.appendChild(badge);
    }

    const tempoFmt=formatarSegundos(item.segundos);
    const iconeVoz=item.isVoz?"📞 ":"";

    if(item.contabilizado){
        badge.className=item.ativo
            ?"vc-badge-card vc-badge-ok-ativo"
            :"vc-badge-card vc-badge-ok-pausado";
        badge.textContent=`${iconeVoz}✓ ${tempoFmt}`;
        badge.title=item.ativo
            ?"Contabilizado! Contando tempo ativo..."
            :"Contabilizado! Pausado fora da interação.";
    }else if(item.ativo){
        const falta=Math.max(0,60-Math.floor(item.segundos));
        badge.className="vc-badge-card vc-badge-ativo";
        badge.textContent=`${iconeVoz}⏱ ${tempoFmt}`;
        badge.title=`Rodando (faltam ${falta}s para contabilizar)`;
    }else{
        badge.className="vc-badge-card vc-badge-pausado";
        badge.textContent=`${iconeVoz}⏸ ${tempoFmt}`;
        badge.title="Pausado (clique na conversa para retomar)";
    }
}

function processarInteracoes(){

    if(dados.data!==hoje()){
        dados.data=hoje();
        dados.total=0;
        dados.concluidos=[];
        cronometros.clear();
        salvar();
    }

    const agora=Date.now();
    const delta=Math.max(0,Math.min(2,(agora-ultimoInstante)/1000));
    ultimoInstante=agora;

    const cards=Array.from(document.querySelectorAll(".interaction-group .acd-interaction-card-v2"));
    const chavesAtivas=new Set();

    /* Garante que APENAS UM único card da lista inteira seja considerado ativo */
    const unicoCardAtivo=encontrarUnicoCardAtivo(cards);

    for(const card of cards){
        const info=identificar(card);
        if(!info)continue;

        const {chave,nome,isVoz,grupo}=info;
        chavesAtivas.add(chave);

        const estaDentro=(card===unicoCardAtivo);

        if(!cronometros.has(chave)){
            cronometros.set(chave,{
                nome,
                isVoz,
                segundos:0,
                ativo:false,
                contabilizado:dados.concluidos.includes(chave)
            });
        }

        const item=cronometros.get(chave);
        item.nome=nome;
        item.ativo=estaDentro;

        /* SÓ INCREMENTA O CRONÔMETRO DO ÚNICO CARD ATIVO */
        if(item.ativo){
            item.segundos+=delta;

            if(item.segundos>=60&&!item.contabilizado){
                item.contabilizado=true;
                if(!dados.concluidos.includes(chave)){
                    dados.concluidos.push(chave);
                    dados.total++;
                    salvar();
                }
            }
        }

        atualizarBadgeNoCard(grupo,card,item);
    }

    /* Limpa da memória interações encerradas */
    for(const chave of cronometros.keys()){
        if(!chavesAtivas.has(chave)){
            cronometros.delete(chave);
        }
    }
}

/* ATUALIZAÇÃO DO PAINEL SUPERIOR */

function atualizarVisual(){

    const elTotal=ui.querySelector("#vc-total");
    const elAtual=ui.querySelector("#vc-atual");
    const elBarra=ui.querySelector("#vc-barra");

    elTotal.textContent=dados.total+"/"+dados.meta;
    elTotal.classList.toggle("vc-meta-batida",dados.total>=dados.meta);

    let destaque=null;
    for(const item of cronometros.values()){
        if(item.ativo){
            destaque=item;
            break;
        }
    }

    if(destaque){
        const tempoFmt=formatarSegundos(destaque.segundos);
        const icone=destaque.isVoz?"📞 ":"";
        if(destaque.contabilizado){
            elAtual.textContent=icone+"✓ "+tempoFmt;
            elAtual.style.color="#4ade80";
            elBarra.style.width="100%";
            elBarra.style.background="#4ade80";
        }else{
            elAtual.textContent=icone+tempoFmt;
            elAtual.style.color="#38bdf8";
            elBarra.style.width=Math.min(100,(destaque.segundos/60)*100)+"%";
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

/* CICLO PRINCIPAL */

let ativo=true;

function ciclo(){
    if(!ativo)return;
    try{
        processarInteracoes();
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
