javascript:(()=>{"use strict";
const ID="vitor-control-widget";
if(document.getElementById(ID))return;
const KEY="vitorControl.visual.v1";
let state={goal:45,total:0};
try{state={...state,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}};
const style=document.createElement("style");
style.textContent=`
#${ID}{position:fixed;z-index:999999;background:#17191d;color:#fff;
font:13px Arial,sans-serif;border:1px solid #454950;border-radius:9px;
box-shadow:0 4px 18px #0007;min-width:145px;user-select:none}
#${ID} .vc-head{padding:7px 9px;background:#101114;border-radius:9px 9px 0 0;
display:flex;justify-content:space-between;align-items:center;cursor:move}
#${ID} .vc-body{display:flex;gap:7px;padding:8px}
#${ID} .vc-item{background:#292d33;border-radius:6px;padding:8px;text-align:center}
#${ID} .vc-label{font-size:9px;color:#aeb4bd;margin-bottom:5px}
#${ID} .vc-value{font-size:19px;font-weight:bold;font-variant-numeric:tabular-nums}
#${ID} button{background:#30343b;color:white;border:0;border-radius:4px;padding:3px 6px;cursor:pointer}
#${ID} input{width:55px;background:#111;color:white;border:1px solid #555;padding:4px}
#${ID} .vc-config{display:none;padding:8px;border-top:1px solid #454950}
#${ID} .vc-config.open{display:block}
`;
document.documentElement.appendChild(style);
const box=document.createElement("section");
box.id=ID;
box.style.left="20px";
box.style.top="140px";
box.innerHTML=`
<div class="vc-head">
<strong>VITOR CONTROL</strong>
<span><button data-a="config">⚙</button><button data-a="hide">—</button><button data-a="close">×</button></span>
</div>
<div class="vc-body">
<div class="vc-item"><div class="vc-label">ATENDIMENTOS</div><div class="vc-value" id="vc-total">0/45</div></div>
<div class="vc-item"><div class="vc-label">HORÁRIO</div><div class="vc-value" id="vc-clock">00:00:00</div></div>
</div>
<div class="vc-config" id="vc-config">
<label>Meta diária: <input id="vc-goal" type="number" min="1"></label>
<label>Total: <input id="vc-count" type="number" min="0"></label>
<button data-a="save">Salvar</button>
</div>`;
document.body.appendChild(box);
const $=s=>box.querySelector(s);
function render(){
$("#vc-total").textContent=state.total+"/"+state.goal;
$("#vc-clock").textContent=new Date().toLocaleTimeString("pt-BR",{hour12:false});
}
box.addEventListener("click",e=>{
const b=e.target.closest("button[data-a]");
if(!b)return;
if(b.dataset.a==="config"){
$("#vc-config").classList.toggle("open");
$("#vc-goal").value=state.goal;
$("#vc-count").value=state.total;
}
if(b.dataset.a==="save"){
const g=Number($("#vc-goal").value),t=Number($("#vc-count").value);
if(Number.isInteger(g)&&g>0&&Number.isInteger(t)&&t>=0){
state.goal=g;state.total=t;save();render();
}
}
if(b.dataset.a==="hide")box.querySelector(".vc-body").hidden=!box.querySelector(".vc-body").hidden;
if(b.dataset.a==="close"){clearInterval(timer);box.remove();style.remove();}
});
let drag=false,sx=0,sy=0,l=0,t=0;
const head=$(".vc-head");
head.addEventListener("pointerdown",e=>{
if(e.target.closest("button"))return;
drag=true;
const r=box.getBoundingClientRect();
sx=e.clientX;sy=e.clientY;l=r.left;t=r.top;
head.setPointerCapture(e.pointerId);
});
head.addEventListener("pointermove",e=>{
if(!drag)return;
box.style.left=Math.max(0,l+e.clientX-sx)+"px";
box.style.top=Math.max(0,t+e.clientY-sy)+"px";
});
head.addEventListener("pointerup",()=>drag=false);
render();
const timer=setInterval(render,1000);
})();
