const chapters = [
  ["home","HOME"],["you","YOU"],["me","ME"],["story","OUR STORY"],
  ["memories","MEMORIES"],["videos","VIDEOS"],["letter","LETTER"],["forever","FOREVER"]
];
const scenes = [...document.querySelectorAll(".scene")];
const rail = document.getElementById("chapterRail");
let current = "home", activeMemory = "mamandur", letterOpened = false;
const captions = {
  you: ["Nee smile chusthe, ordinary day kuda special aipothundhi."],
  videos: ["Every little second is worth keeping."],
  mamandur: ["Mamandur — mana memories lo oka beautiful chapter."],
  first: ["Chinna chinna moments… kani naaku chaala special."],
  venkatapuram: ["Aa roju gurthosthe automatic ga smile vasthundhi."],
  junglebook: ["Konni rojulu full fun, full memories."],
  bikedays: ["Hard days tarvatha vachina happy little rides."],
  special: ["Words lo cheppaleni konni moments."]
};
const memoryNames = {
  mamandur:["MAMANDUR · A DAY TO KEEP","Mamandur days.","A little place in our story."],
  first:["THE BEGINNING","First memories.","The little moments that started feeling like ours."],
  venkatapuram:["OUR LITTLE ESCAPE","Venkatapuram.","A day worth remembering."],
  junglebook:["THE FUN DAYS","Jungle Book.","Laughter looks good on us."],
  bikedays:["AFTER THE HARD DAYS","Bike days.","A happier chapter, together."],
  special:["JUST US","Special moments.","Some moments need no explanation."]
};
function buildRail(){
  rail.innerHTML = "";
  chapters.forEach(([id,label])=>{
    const b=document.createElement("button"); b.className="rail-dot"; b.dataset.go=id;
    b.innerHTML=`<span>${label}</span>`; b.setAttribute("aria-label",`Go to ${label}`);
    b.addEventListener("click",()=>go(id)); rail.appendChild(b);
  });
}
function go(id){
  const target=document.querySelector(`[data-scene="${id}"]`); if(!target)return;
  scenes.forEach(s=>{s.classList.remove("active","leaving"); if(s.dataset.scene===current)s.classList.add("leaving");});
  current=id; target.classList.add("active");
  document.querySelectorAll(".rail-dot").forEach(b=>b.classList.toggle("active",b.dataset.go===id));
  history.replaceState({scene:id},"",`#${id}`);
  if(id==="forever") setTimeout(()=>document.getElementById("tinySurprise").classList.add("show"),1800);
}
buildRail(); go(location.hash.slice(1)||"home");
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
document.querySelectorAll("[data-memory]").forEach(b=>b.addEventListener("click",()=>{
  activeMemory=b.dataset.memory;
  const [ey,title,intro]=memoryNames[activeMemory];
  document.getElementById("memoryEyebrow").textContent=ey;
  document.getElementById("memoryTitle").textContent=title;
  document.getElementById("memoryIntro").textContent=intro;
  document.getElementById("memoryCaption").textContent=captions[activeMemory][0];
  renderMedia("memory",mediaForMemory(activeMemory)); go("memory");
}));
document.getElementById("openLetter").addEventListener("click",e=>{
  letterOpened=!letterOpened; e.currentTarget.classList.toggle("open",letterOpened);
  if(letterOpened) toast("A little piece of my heart, just for you. ♡");
});
function toast(msg){const t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
document.getElementById("secretHeart").addEventListener("click",()=>toast("Secret found! 49 + 50 = one little universe. 💗"));
document.getElementById("tinySurprise").addEventListener("click",()=>toast("Hehe! Shin-chan says: stay happy, you two!"));

/* Add real media by editing media.json. Portrait and landscape files are always contained, never cropped. */
let manifest={you:[],videos:[],memories:{}};
fetch("media.json").then(r=>r.ok?r.json():manifest).then(m=>{manifest=m;renderMedia("you",manifest.you||[]);renderMedia("videos",manifest.videos||[]);}).catch(()=>{});
function mediaForMemory(key){return manifest.memories?.[key]||[]}
const viewerState={you:0,videos:0,memory:0};
function renderMedia(kind,items){
  const stage=document.querySelector(`[data-viewer="${kind}"]`), caption=document.getElementById(`${kind}Caption`), counter=document.getElementById(`${kind}Counter`);
  if(!stage)return; stage.innerHTML="";
  if(!items.length){stage.innerHTML='<div class="empty-art"><div class="photo-frame"><span>♡</span><small>Add real media in the media folder and media.json</small></div></div>';caption.textContent=kind==="you"?captions.you[0]:kind==="videos"?captions.videos[0]:(captions[activeMemory]||captions.special)[0];counter.textContent="00 / 00";return}
  let idx=viewerState[kind]||0; idx=Math.min(idx,items.length-1);viewerState[kind]=idx;
  const item=items[idx]; const el=document.createElement(item.type==="video"?"video":"img");
  el.src=item.src; if(item.type==="video"){el.controls=true;el.playsInline=true;el.preload="metadata";}else{el.alt=item.alt||"A memory";el.loading="eager";}
  stage.appendChild(el);caption.textContent=item.caption||"A little moment, kept forever.";counter.textContent=`${String(idx+1).padStart(2,"0")} / ${String(items.length).padStart(2,"0")}`;
}
function currentItems(kind){return kind==="memory"?mediaForMemory(activeMemory):(manifest[kind]||[])}
function move(kind,dir){const items=currentItems(kind);if(!items.length)return;viewerState[kind]=((viewerState[kind]||0)+dir+items.length)%items.length;renderMedia(kind,items)}
document.querySelectorAll("[data-prev]").forEach(b=>b.addEventListener("click",()=>move(b.closest(".scene").dataset.scene,-1)));
document.querySelectorAll("[data-next]").forEach(b=>b.addEventListener("click",()=>move(b.closest(".scene").dataset.scene,1)));
document.addEventListener("keydown",e=>{
  if(["ArrowLeft","ArrowRight"].includes(e.key)&&["you","memory","videos"].includes(current)){
    if(e.target.closest("video,button"))return; move(current,e.key==="ArrowRight"?1:-1);
  }
  if(e.key==="Escape"&&current==="memory")go("memories");
});
let touchX=0;document.addEventListener("touchstart",e=>touchX=e.changedTouches[0].clientX,{passive:true});
document.addEventListener("touchend",e=>{
  if(!["you","memory","videos"].includes(current))return;
  if(e.target.closest("video,button"))return;
  const dx=e.changedTouches[0].clientX-touchX;if(Math.abs(dx)>55)move(current,dx<0?1:-1);
},{passive:true});
document.addEventListener("click",e=>{
  if(!["you","memory","videos"].includes(current))return;
  if(e.target.closest("button,video,a"))return;
  const x=e.clientX/window.innerWidth;if(x>.62)move(current,1);else if(x<.38)move(current,-1);
});
for(let i=0;i<28;i++){const s=document.createElement("i");s.className="spark";s.style.left=Math.random()*100+"%";s.style.top=Math.random()*100+"%";s.style.animationDelay=Math.random()*8+"s";document.getElementById("sparkles").appendChild(s)}
