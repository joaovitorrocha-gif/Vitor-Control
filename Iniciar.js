javascript:(()=>{"use strict";

/* VITOR CONTROL v3.5 — RELÓGIO INDEPENDENTE EM CADA CONVERSA */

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
 transition:background 0.3s, color 0.3s;
}
.vc-badge-pendente{
 background:#0f172a;
 color:#38bdf8;
 border:1px solid #38bdf8;
}
.vc-badge-ok{
 background:#052e16;
 color:#4ade80;
 border:1px solid #22c55e;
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
  <span class="vc-status-atual" id="vc-atual" title="Interação selecionada">--</span>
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

/* LEITURA DO RELÓGIO NATIVO DO GENESYS (ex: "2:39") */

function lerTempoTexto(texto){
    if(!texto)return null;
    const match=texto.trim().match(/^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})$/);
    if(!match)return null;
    const h=Number(match[1]||0);
    const m=Number(match[2]||0);
    const s=Number(match[3]||0);
    return (h*3600)+(m*60)+s;
}

function buscarTempoGenesys(card,grupo,selecionado){
    /* 1. Procura timer dentro do card ou do grupo da lateral */
    const nosCard=(grupo||card).querySelectorAll("span,div,time");
    for(const el of nosCard){
        if(el.classList.contains("vc-badge-card"))continue;
        if(el.children.length===0){
            const seg=lerTempoTexto(el.textContent);
            if(seg!==null)return seg;
        }
    }

    /* 2. Se for a conversa ativa no centro, lê o relógio principal do cabeçalho (ex: 2:39) */
    if(selecionado){
        const nosTopo=document.querySelectorAll("span,div,time");
        for(const el of nosTopo){
            if(el.closest("#"+ID)||el.classList.contains("vc-badge-card"))continue;
            if(el.children.length===0){
                const rect=el.getBoundingClientRect();
                if(rect.top>45&&rect.top<165&&rect.left>240&&rect.left<600){
                    const seg=lerTempoTexto(el.textContent);
                    if(seg!==null)return seg;
                }
            }
        }
    }
    return null;
}

/* CONTROLE INDEPENDENTE DE CADA INTERAÇÃO */

const cronometros=new Map();
let ultimoInstante=Date.now();

function formatarSegundos(totalSeg){
    const s=Math.floor(totalSeg);
    const hrs=Math.floor(s/3600);
    const mins=Math.floor((s%3600)/60);
    const secs=s%60;
    const pad=n=>String(n).padStart(2,"0");
    return hrs>0?`${hrs}:${pad(mins)}:${pad(secs)}`:`${pad(mins)}:${pad(secs)}`;
}

function identificar(card){
    const grupo=card.closest(".interaction-group");
    if(!grupo)return null;

    const idNativo=card.getAttribute("data-interaction-id")||
        grupo.getAttribute("data-interaction-id")||
        card.id||"";

    const nome=grupo.querySelector(".participant-name")
        ?.textContent.trim()||"Cliente";

    const fila=card.querySelector(".int-queue")
        ?.textContent.trim()||"";

    const tipoEl=card.querySelector(".interaction-type-icon-v2, [class*='interaction-type-icon']");
    const tipo=tipoEl?.className||"";
    const isVoz=/voice|call|phone/i.test(tipo+card.innerHTML);

    const chave=idNativo
        ?[idNativo,nome].join("::")
        :[nome,fila,tipo].join("::");

    return {chave,nome,isVoz,grupo};
}

function atualizarBadgeNoCard(grupo,card,item){
    /* Garante que o container do grupo tenha position:relative para o relógio ficar no canto */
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
        badge.className="vc-badge-card vc-badge-ok";
        badge.textContent=`${iconeVoz}✓ ${tempoFmt}`;
        badge.title="Contabilizado na meta! Relógio continua rodando.";
    }else{
        const falta=Math.max(0,60-Math.floor(item.segundos));
        badge.className="vc-badge-card vc-badge-pendente";
        badge.textContent=`${iconeVoz}⏱ ${tempoFmt}`;
        badge.title=`Faltam ${falta}s para completar 1 minuto`;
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

    /* Varre todas as interações na lista lateral (chats, ligações, e-mails) */
    const cards=Array.from(document.querySelectorAll(".interaction-group .acd-interaction-card-v2"));
    const chavesAtivas=new Set();

    for(const card of cards){
        const info=identificar(card);
        if(!info)continue;

        const {chave,nome,isVoz,grupo}=info;
        chavesAtivas.add(chave);

        const selecionado=card.classList.contains("is-selected")||
            (grupo&&grupo.classList.contains("is-selected"));

        if(!cronometros.has(chave)){
            cronometros.set(chave,{
                nome,
                isVoz,
                segundos:0,
                selecionado:false,
                contabilizado:dados.concluidos.includes(chave)
            });
        }

        const item=cronometros.get(chave);
        item.nome=nome;
        item.selecionado=Boolean(selecionado);

        /* Sincroniza com o relógio oficial do Genesys quando visível */
        const tempoGenesys=buscarTempoGenesys(card,grupo,item.selecionado);

        if(tempoGenesys!==null){
            item.segundos=Math.max(item.segundos+delta,tempoGenesys);
        }else{
            item.segundos+=delta;
        }

        /* Contabiliza 1x ao completar 60s, mas o relógio continua contando sem parar */
        if(item.segundos>=60&&!item.contabilizado){
            item.contabilizado=true;
            if(!dados.concluidos.includes(chave)){
                dados.concluidos.push(chave);
                dados.total++;
                salvar();
            }
        }

        /* Renderiza o reloginho independente direto no card desse cliente */
        atualizarBadgeNoCard(grupo,card,item);
    }

    /* Limpa da memória interações que já foram encerradas */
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
        if(item.selecionado){
            destaque=item;
            break;
        }
    }
    if(!destaque&&cronometros.size>0){
        destaque=cronometros.values().next().value;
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
