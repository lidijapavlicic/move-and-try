(()=>{"use strict";
const LEVELS=[{"name":"Prvi let","start":[0,2],"clouds":[[3,1],[3,2],[5,4]],"stars":[[2,0],[5,1],[6,3],[2,4],[7,5]]},{"name":"Iznad oblaka","start":[0,2],"clouds":[[2,0],[2,1],[2,3],[4,2],[4,3],[4,4],[6,1]],"stars":[[1,5],[3,0],[5,5],[7,2],[7,0]]},{"name":"Zvjezdana avantura","start":[0,2],"clouds":[[1,1],[1,3],[2,3],[3,0],[3,1],[3,4],[4,4],[5,2],[5,3],[6,0],[6,4]],"stars":[[0,5],[2,2],[4,0],[7,3],[7,5]]}];
const NS="http://www.w3.org/2000/svg",W=8,H=6,CELL=80;
const $=id=>document.getElementById(id);
const board=$("board"),plane=$("plane-token"),stars=$("stars"),clouds=$("clouds"),start=$("start"),reset=$("reset"),message=$("message"),buttons=[...document.querySelectorAll("[data-move]")];
let level=0,x=0,y=2,total=0,remaining=[],mode="ready";
const same=(p,a,b)=>p[0]===a&&p[1]===b;
function symbol(id,p){const u=document.createElementNS(NS,"use");u.setAttribute("href","#"+id);u.setAttribute("transform","translate("+(p[0]*CELL+CELL/2)+" "+(p[1]*CELL+CELL/2)+") scale(1.35)");return u}
function draw(){plane.setAttribute("transform","translate("+(x*CELL+CELL/2)+" "+(y*CELL+CELL/2)+")");stars.replaceChildren(...remaining.map(p=>symbol("star-symbol",p)));$("level").textContent=(level+1)+" / "+LEVELS.length;$("score").textContent=total+" / "+LEVELS.reduce((n,l)=>n+l.stars.length,0);$("round-score").textContent=(LEVELS[level].stars.length-remaining.length)+" / "+LEVELS[level].stars.length;board.setAttribute("aria-label","Razina "+(level+1)+", stupac "+(x+1)+", red "+(y+1)+". Strelicama upravljaj aviončićem.")}
function controls(){buttons.forEach(b=>b.disabled=mode!=="playing");start.disabled=mode==="playing";start.textContent=mode==="won"?"Igraj ponovno":mode==="between"?"Sljedeća razina":mode==="playing"?"Igra je u tijeku":"Započni igru"}
function say(s){message.textContent=s}
function load(n){level=n;[x,y]=LEVELS[n].start;remaining=LEVELS[n].stars.map(p=>p.slice());clouds.replaceChildren(...LEVELS[n].clouds.map(p=>symbol("cloud-symbol",p)));draw()}
function fresh(){total=0;mode="ready";load(0);controls();say("Spremi se za prvi let! Odaberi „Započni igru”.")}
function begin(){if(mode==="playing")return;if(mode==="won"){fresh()}if(mode==="between"){load(level+1)}mode="playing";controls();say(LEVELS[level].name+" – pronađi svih pet zvjezdica!");board.focus({preventScroll:true})}
function move(dx,dy){if(mode!=="playing")return;const nx=x+dx,ny=y+dy;if(nx<0||nx>=W||ny<0||ny>=H){say("Tu završava nebo. Pokušaj drugim smjerom.");return}if(LEVELS[level].clouds.some(p=>same(p,nx,ny))){say("Olujni oblak! Zaobiđi ga drugim putem.");return}x=nx;y=ny;const i=remaining.findIndex(p=>same(p,x,y));if(i>=0){remaining.splice(i,1);total++;say("Bravo! Još "+remaining.length+" zvjezdica na ovoj razini.");if(!remaining.length){if(level===LEVELS.length-1){mode="won";say("Uspjelo ti je! Skupio/la si svih "+total+" zvjezdica. Nebo je tvoje!")}else{mode="between";say("Bravo! Razina je završena. Spreman/na za sljedeći let?")}controls();start.focus({preventScroll:true})}}else{say("Leti dalje i potraži zvjezdice.")}draw()}
buttons.forEach(b=>b.addEventListener("click",()=>move(...b.dataset.move.split(",").map(Number))));
const keys={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
board.addEventListener("keydown",e=>{const d=keys[e.key]||keys[e.key.toLowerCase()];if(d&&mode==="playing"){e.preventDefault();move(...d)}});
start.addEventListener("click",begin);reset.addEventListener("click",()=>{fresh();start.focus({preventScroll:true})});fresh();
})();