const canvas=document.querySelector("#game");
const ctx=canvas.getContext("2d");
const scoreEl=document.querySelector("#score"),bestEl=document.querySelector("#best"),speedEl=document.querySelector("#speed");
const overlay=document.querySelector("#overlay"),titleEl=document.querySelector("#overlay-title"),textEl=document.querySelector("#overlay-text");
const startBtn=document.querySelector("#start");
let W=360,H=600,player,traffic,score,best=Number(localStorage.getItem("bb-best")||0),running=false,last=0,spawn=0,roadOffset=0,speed=250,keys={left:false,right:false};
bestEl.textContent=best;
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=Math.max(280,r.width);H=Math.max(420,r.height);canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0);if(player)player.y=H-105}
new ResizeObserver(resize).observe(canvas);
function laneX(lane){return W*(.25+lane*.25)}
function reset(){score=0;speed=250;spawn=0;roadOffset=0;traffic=[];player={lane:1,x:laneX(1),y:H-105,w:38,h:68};scoreEl.textContent="0";speedEl.textContent="250"}
function start(){reset();running=true;overlay.classList.add("hidden");last=performance.now();requestAnimationFrame(loop)}
function rounded(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function car(x,y,w,h,color,playerCar=false){rounded(x-w/2,y-h/2,w,h,8,color);rounded(x-w*.34,y-h*.31,w*.68,h*.25,4,"#a9d8e8");rounded(x-w*.34,y+h*.08,w*.68,h*.22,4,"#263746");ctx.fillStyle="#fff1a6";ctx.fillRect(x-w*.42,y-h*.43,7,4);ctx.fillRect(x+w*.25,y-h*.43,7,4);ctx.fillStyle="#f44";ctx.fillRect(x-w*.42,y+h*.39,7,4);ctx.fillRect(x+w*.25,y+h*.39,7,4);if(playerCar){ctx.fillStyle="#fff";ctx.fillRect(x-2,y-5,4,10)}}
function draw(){ctx.clearRect(0,0,W,H);ctx.fillStyle="#183d2a";ctx.fillRect(0,0,W,H);const roadW=W*.72,left=(W-roadW)/2;ctx.fillStyle="#343b44";ctx.fillRect(left,0,roadW,H);ctx.fillStyle="#f4f0d5";ctx.fillRect(left+5,0,3,H);ctx.fillRect(left+roadW-8,0,3,H);ctx.strokeStyle="#d7dce2";ctx.lineWidth=3;ctx.setLineDash([28,25]);ctx.lineDashOffset=-roadOffset;ctx.beginPath();ctx.moveTo(W/2,0);ctx.lineTo(W/2,H);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle="#f4f0d5";for(let y=-40;y<H;y+=90){let yy=(y+roadOffset)%H;ctx.fillRect(left+roadW/3-2,yy,4,34);ctx.fillRect(left+roadW*2/3-2,yy,4,34)}traffic.forEach(t=>car(t.x,t.y,38,66,t.color));car(player.x,player.y,player.w,player.h,"#e52f35",true)}
function hit(a,b){return Math.abs(a.x-b.x)<31&&Math.abs(a.y-b.y)<53}
function gameOver(){running=false;best=Math.max(best,Math.floor(score));localStorage.setItem("bb-best",best);bestEl.textContent=best;titleEl.textContent="RACE OVER";textEl.textContent="Score: "+Math.floor(score)+" · Best: "+best;startBtn.textContent="RACE AGAIN";overlay.classList.remove("hidden")}
function loop(now){if(!running)return;const dt=Math.min((now-last)/1000,.04);last=now;score+=dt*10;speed=Math.min(650,250+score*.7);roadOffset=(roadOffset+speed*dt)%90;const move=(keys.left?-1:0)+(keys.right?1:0);if(move)player.lane=Math.max(0,Math.min(2,player.lane+move*dt*3.2));player.x+=(laneX(player.lane)-player.x)*Math.min(1,dt*12);spawn+=dt;if(spawn>Math.max(.48,1.25-score/450)){spawn=0;const lane=Math.floor(Math.random()*3),colors=["#e5a12f","#3585d8","#9b6bd3","#e6e8eb"];traffic.push({x:laneX(lane),y:-60,lane,color:colors[Math.floor(Math.random()*colors.length)]})}traffic.forEach(t=>t.y+=speed*dt);traffic=traffic.filter(t=>t.y<H+90);for(const t of traffic){if(hit(player,t)){gameOver();return}}scoreEl.textContent=Math.floor(score);speedEl.textContent=Math.floor(speed);draw();requestAnimationFrame(loop)}
function steer(which,on){keys[which]=on}
document.querySelector("#left").addEventListener("pointerdown",e=>{e.preventDefault();steer("left",true)});document.querySelector("#right").addEventListener("pointerdown",e=>{e.preventDefault();steer("right",true)});for(const id of ["left","right"]){const b=document.querySelector("#"+id);["pointerup","pointercancel","pointerleave"].forEach(ev=>b.addEventListener(ev,()=>steer(id,false)))}
window.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="a")keys.left=true;if(e.key==="ArrowRight"||e.key==="d")keys.right=true});window.addEventListener("keyup",e=>{if(e.key==="ArrowLeft"||e.key==="a")keys.left=false;if(e.key==="ArrowRight"||e.key==="d")keys.right=false});
startBtn.addEventListener("click",start);resize();reset();draw();
