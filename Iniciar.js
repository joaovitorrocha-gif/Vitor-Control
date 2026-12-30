javascript:(()=>{"use strict";

/* VITOR CONTROL v6.0 — WIDGETS PADRONIZADOS + CHATS POR FOCO + LIGAÇÕES CONTÍNUAS */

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
 color:#4ade80;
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
 background:#0284c7;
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
 background:#38bdf8;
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

/* MÓDULO 2: RELÓGIO PADRONIZADO (MESMA ALTURA E ESTILO) */

const uiRelogio=document.createElement("div");
uiRelogio.id=ID_RELOGIO;
uiRelogio.textContent="00:00:00";

document.body.appendChild(uiRelogio);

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

        const maxX=window.innerWidth-elemento.offsetWidth;
        const maxY=window.innerHeight-elemento.offsetHeight;

        const novoX=Math.min(Math.max(0,posX+e.clientX-inicioX),Math.max(0,maxX));
        const novoY=Math.min(Math.max(0,posY+e.clientY-inicioY),Math.max(0,maxY));

        elemento.style.left=novoX+"px";
        elemento.style.top=novoY+"px";
        elemento.style.right="auto";
    });

    elemento.addEventListener("pointerup",()=>arrastando=false);
    elemento.addEventListener("pointercancel",()=>arrastando=false);
}

tornarArrastavel(ui);
tornarArrastavel(uiRelogio);

/* CONFIGURAÇÕES FLUTUANTES */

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

/* LEITURA OPCIONAL DO TIMER DA LIGAÇÃO NO GENESYS */

function lerTempoTexto(texto){
    if(!texto)return null;
    const match=texto.trim().match(/^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})$/);
    if(!match)return null;
    const h=Number(match[1]||0);
    const m=Number(match[2]||0);
    const s=Number(match[3]||0);
    return (h*3600)+(m*60)+s;
}

function buscarTimerLigacaoNoGrupo(grupo){
    const nos=grupo.querySelectorAll("span,div,time");
    for(const el of nos){
        if(el.classList.contains("vc-badge-card"))continue;
        if(el.children.length===0){
            const seg=lerTempoTexto(el.textContent);
            if(seg!==null)return seg;
        }
    }
    return null;
}

/* CONTROLE INDIVIDUAL DAS INTERAÇÕES */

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

function normalizar(txt){
    return (txt||"").replace(/\s+/g," ").trim().toLowerCase();
}

function descobrirClienteAbertoNoCentro(listaGrupos){
    const candidatos=listaGrupos.map(g=>({
        grupo:g,
        nomeNorm:normalizar(g.querySelector(".participant-name")?.textContent)
    })).filter(c=>c.nomeNorm.length>0);

    if(candidatos.length===0)return null;

    const marcados=candidatos.filter(c=>
        c.grupo.classList.contains("is-selected")||
        c.grupo.querySelector(".is-selected")!==null
    );
    if(marcados.length===1){
        return marcados[0].grupo;
    }

    const elementosTopo=document.querySelectorAll("span,div,h1,h2,h3,a");
    for(const el of elementosTopo){
        if(el.closest("#"+ID)||el.closest("#"+ID_RELOGIO)||el.closest(".interaction-group"))continue;
        if(el.children.length>1)continue;

        const rect=el.getBoundingClientRect();
        if(rect.width===0||rect.height===0)continue;
        if(rect.left<230||rect.top<45||rect.top>145)continue;

        const textoCentro=normalizar(el.textContent);
        if(!textoCentro)continue;

        for(const cand of candidatos){
            if(textoCentro===cand.nomeNorm||textoCentro.startsWith(cand.nomeNorm)){
                return cand.grupo;
            }
        }
    }

    return null;
}

function detectarLigacao(grupo){
    const iconeEl=grupo.querySelector(".interaction-type-icon-v2, [class*='interaction-type-icon']");
    const classesIcone=iconeEl?.className||"";
    const ariaLabels=Array.from(grupo.querySelectorAll("[aria-label],[title]"))
        .map(el=>(el.getAttribute("aria-label")||"")+" "+(el.getAttribute("title")||""))
        .join(" ");
    return /voice|call|phone|chamada|ligação|ligacao/i.test(classesIcone+" "+ariaLabels);
}

function atualizarBadgeNoCard(grupo,item){
    if(getComputedStyle(grupo).position==="static"){
        grupo.style.position="relative";
    }

    let badge=grupo.querySelector(".vc-badge-card");
    if(!badge){
        badge=document.createElement("span");
        badge.className="vc-badge-card";
        grupo.appendChild(badge);
    }

    const tempoFmt=formatarSegundos(item.segundos);
    const iconeVoz=item.isVoz?"📞 ":"";

    if(item.contabilizado){
        badge.className=item.ativo
            ?"vc-badge-card vc-badge-ok-ativo"
            :"vc-badge-card vc-badge-ok-pausado";
        badge.textContent=`${iconeVoz}✓ ${tempoFmt}`;
    }else if(item.ativo){
        badge.className="vc-badge-card vc-badge-ativo";
        badge.textContent=`${iconeVoz}⏱ ${tempoFmt}`;
    }else{
        badge.className="vc-badge-card vc-badge-pausado";
        badge.textContent=`${iconeVoz}⏸ ${tempoFmt}`;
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

    const grupos=Array.from(document.querySelectorAll(".interaction-group"));
    const grupoAberto=descobrirClienteAbertoNoCentro(grupos);
    const chavesAtivas=new Set();

    grupos.forEach((grupo,idx)=>{
        const nomeBruto=grupo.querySelector(".participant-name")?.textContent.trim()||`Cliente ${idx+1}`;
        const fila=grupo.querySelector(".int-queue")?.textContent.trim()||"";
        const isVoz=detectarLigacao(grupo);

        const chave=`${nomeBruto}::${fila}`;
        chavesAtivas.add(chave);

        const estaContando=isVoz?true:(grupo===grupoAberto);

        if(!cronometros.has(chave)){
            cronometros.set(chave,{
                nome:nomeBruto,
                isVoz,
                segundos:0,
                ativo:false,
                contabilizado:dados.concluidos.includes(chave)
            });
        }

        const item=cronometros.get(chave);
        item.isVoz=isVoz;
        item.ativo=estaContando;

        if(item.ativo){
            item.segundos+=delta;

            if(isVoz){
                const tempoLigacao=buscarTimerLigacaoNoGrupo(grupo);
                if(tempoLigacao!==null){
                    item.segundos=Math.max(item.segundos,tempoLigacao);
                }
            }

            if(item.segundos>=60&&!item.contabilizado){
                item.contabilizado=true;
                if(!dados.concluidos.includes(chave)){
                    dados.concluidos.push(chave);
                    dados.total++;
                    salvar();
                }
            }
        }

        atualizarBadgeNoCard(grupo,item);
    });

    for(const chave of cronometros.keys()){
        if(!chavesAtivas.has(chave)){
            cronometros.delete(chave);
        }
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
    elBarra.style.background=dados.total>=dados.meta?"#4ade80":"#38bdf8";

    uiRelogio.textContent=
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
