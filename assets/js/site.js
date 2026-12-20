/* Page behaviour: theme selector, navigation menu, research map, project directory,
   manuscript table and the lab's demo picker.
   Content comes from content.js; the demos themselves are in demos.js. */
(function(){
"use strict";
var NS="http://www.w3.org/2000/svg";
/* SVG helper. Colours given as var(--token) go in as styles so charts follow the theme. */
function el(tag,attrs,text){var e=document.createElementNS(NS,tag);for(var k in attrs){var v=attrs[k];if(typeof v==="string"&&v.indexOf("var(")===0)e.style.setProperty(k,v);else e.setAttribute(k,v);}if(text!=null)e.textContent=text;return e;}
function h(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
function pct(x){return isFinite(x)?Math.round(x*100)+"%":"n/a";}
function css(v){return "var(--"+v+")";}
window.PF={el:el,h:h,pct:pct,css:css};
var C=window.PORTFOLIO,DATA=C.DATA,METH=C.METH,OUT=C.OUT,P=C.P,SHORT=C.SHORT;
var LABEL={};DATA.concat(METH,OUT).forEach(function(n){LABEL[n[0]]=n[1];});

/* ---------- theme: Light / Dark / System ---------- */
(function(){
  var root=document.documentElement,btns=Array.prototype.slice.call(document.querySelectorAll(".theme button"));
  function current(){return root.getAttribute("data-theme")||"system";}
  function show(){var c=current();btns.forEach(function(b){b.setAttribute("aria-checked",b.value===c?"true":"false");b.tabIndex=b.value===c?0:-1;});}
  function set(v){if(v==="system")root.removeAttribute("data-theme");else root.setAttribute("data-theme",v);try{if(v==="system")localStorage.removeItem("theme");else localStorage.setItem("theme",v);}catch(e){}show();}
  btns.forEach(function(b,i){
    b.addEventListener("click",function(){set(b.value);});
    b.addEventListener("keydown",function(e){var d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(!d)return;var n=btns[(i+d+btns.length)%btns.length];set(n.value);n.focus();});
  });
  show();
})();

/* ---------- collapsible navigation (small screens) ---------- */
(function(){
  var btn=document.getElementById("menubtn"),nav=document.getElementById("nav");if(!btn||!nav)return;
  function set(open){nav.classList.toggle("open",open);btn.setAttribute("aria-expanded",open?"true":"false");btn.querySelector("span").textContent=open?"Close":"Menu";}
  btn.addEventListener("click",function(){set(!nav.classList.contains("open"));});
  nav.addEventListener("click",function(e){if(e.target.closest("a"))set(false);});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&nav.classList.contains("open")){set(false);btn.focus();}});
  document.addEventListener("click",function(e){if(nav.classList.contains("open")&&!e.target.closest(".bar"))set(false);});
})();

/* ---------- shared selection state ---------- */
var sel=null;      /* {t:'d'|'m'|'o', id}: the locked selection, shared by map, mobile lists and filters */
var hov=null;
function matches(p,s){return !s||p[s.t].indexOf(s.id)>-1;}
function same(a,b){return a&&b&&a.t===b.t&&a.id===b.id;}
function toggle(s){sel=same(sel,s)?null:s;hov=null;paint();applyFilter();}

/* ---------- research map ---------- */
var svg=document.getElementById("mapsvg"),read=document.getElementById("mapread"),alt=document.getElementById("mapalt");
var W=260,H=34,TOP=40,SPAN=452-TOP-6;
var cols=[{t:"d",x:0,n:DATA,h:"Data sources",dt:"data"},{t:"m",x:430,n:METH,h:"Methods",dt:"meth"},{t:"o",x:860,n:OUT,h:"Health questions",dt:"out"}];
var pos={},nodeEls=[],linkEls=[],altChips=[];
cols.forEach(function(c){
  svg.appendChild(el("text",{x:c.x,y:20,class:"colhead"},c.h));
  var step=SPAN/c.n.length;
  c.n.forEach(function(n,i){pos[c.t+n[0]]={x:c.x,y:TOP+i*step+(step-H)/2};});
});
var gl=el("g",{});svg.appendChild(gl);
function curve(a,b){var x1=a.x+W,y1=a.y+H/2,x2=b.x,y2=b.y+H/2,mx=(x1+x2)/2;return "M"+x1+" "+y1+"C"+mx+" "+y1+" "+mx+" "+y2+" "+x2+" "+y2;}
P.forEach(function(p){
  p.d.forEach(function(d){p.m.forEach(function(m){var e=el("path",{class:"link",d:curve(pos["d"+d],pos["m"+m])});e._p=p;gl.appendChild(e);linkEls.push(e);});});
  p.m.forEach(function(m){p.o.forEach(function(o){var e=el("path",{class:"link",d:curve(pos["m"+m],pos["o"+o])});e._p=p;gl.appendChild(e);linkEls.push(e);});});
});
cols.forEach(function(c,ci){
  /* desktop: boxes in the diagram */
  c.n.forEach(function(n){
    var q=pos[c.t+n[0]],g=el("g",{class:"node","data-t":c.dt,tabindex:0,role:"button","aria-pressed":"false","aria-label":c.h+": "+n[1]});
    g.appendChild(el("rect",{x:q.x,y:q.y,width:W,height:H,rx:7}));
    g.appendChild(el("text",{x:q.x+12,y:q.y+H/2+5},n[1]));
    g._s={t:c.t,id:n[0]};
    g.addEventListener("mouseenter",function(){hov=g._s;paint();});
    g.addEventListener("mouseleave",function(){hov=null;paint();});
    g.addEventListener("focus",function(){hov=g._s;paint();});
    g.addEventListener("blur",function(){hov=null;paint();});
    g.addEventListener("click",function(){toggle(g._s);});
    g.addEventListener("keydown",function(ev){if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();toggle(g._s);}});
    svg.appendChild(g);nodeEls.push(g);
  });
  /* small screens: the same list as a collapsible group of buttons */
  var d=h("details"),s=h("summary",null,c.h+" ("+c.n.length+")"),box=h("div","chips");
  if(ci===2)d.open=true;
  c.n.forEach(function(n){var b=h("button","chip",n[1]);b.type="button";b._s={t:c.t,id:n[0]};b.addEventListener("click",function(){toggle(b._s);});box.appendChild(b);altChips.push(b);});
  d.appendChild(s);d.appendChild(box);alt.appendChild(d);
});
function paint(){
  var s=hov||sel,act=P.filter(function(p){return matches(p,s);});
  linkEls.forEach(function(e){var on=s&&act.indexOf(e._p)>-1;e.classList.toggle("on",!!on);e.classList.toggle("off",!!s&&!on);});
  nodeEls.forEach(function(g){
    var touched=act.some(function(p){return p[g._s.t].indexOf(g._s.id)>-1;});
    g.classList.toggle("on",!!s&&touched&&!same(sel,g._s));
    g.classList.toggle("off",!!s&&!touched);
    g.classList.toggle("sel",same(sel,g._s));
    g.setAttribute("aria-pressed",same(sel,g._s)?"true":"false");
  });
  altChips.forEach(function(b){b.setAttribute("aria-pressed",same(sel,b._s)?"true":"false");});
  read.textContent="";
  if(!s){read.appendChild(h("span",null,"Showing all "+P.length+" projects. Select any item to see the projects that use it."));return;}
  read.appendChild(h("b",null,LABEL[s.id]+":"));
  act.forEach(function(p){var a=h("a",null,SHORT[p.id]);a.href="#p-"+p.id;read.appendChild(a);});
}

/* ---------- project directory ---------- */
var plist=document.getElementById("plist"),filters=document.getElementById("filters"),count=document.getElementById("count");
function row(k,v){var f=document.createDocumentFragment();f.appendChild(h("dt",null,k));f.appendChild(h("dd",null,v));return f;}
function figure(f){
  var box=h("div","fig");
  if(f.k==="n"){box.appendChild(h("div","bign",f.n));box.appendChild(h("p",null,f.l));var t=h("div","tiles");t.style.marginTop="1rem";f.tiles.forEach(function(x){var d=h("div","tile plain");d.appendChild(h("b",null,x));t.appendChild(d);});box.appendChild(t);}
  if(f.k==="el"){var t2=h("div","tiles");f.items.forEach(function(x){var d=h("div","tile");d.appendChild(h("b",null,x[0]));d.appendChild(h("span",null,x[1]));t2.appendChild(d);});box.appendChild(t2);}
  if(f.k==="plain"){var t3=h("div","tiles");f.items.forEach(function(x){var d=h("div","tile plain");d.appendChild(h("b",null,x));t3.appendChild(d);});box.appendChild(t3);}
  if(f.k==="dots"){var w=h("div","dots");f.g.forEach(function(g){var c=h("div"),d=h("div","d");for(var i=0;i<g[0];i++)d.appendChild(h("i"));c.appendChild(d);c.appendChild(h("span",null,g[0]+" "+g[1]));w.appendChild(c);});box.appendChild(w);}
  box.appendChild(h("p","cap",f.cap));return box;
}
P.forEach(function(p){
  var d=h("details","proj");d.id="p-"+p.id;d._p=p;
  var s=h("summary");
  s.appendChild(h("h3",null,p.t));
  var st=h("span","st"+(p.wip?" wip":""));st.appendChild(h("i"));st.appendChild(document.createTextNode(p.st));s.appendChild(st);
  s.appendChild(h("p","sum",p.s));
  var tw=h("span","tw");tw.appendChild(h("span","c","Show details"));tw.appendChild(h("span","o","Hide details"));s.appendChild(tw);
  d.appendChild(s);
  var b=h("div","pbody"),dl=h("dl");
  dl.appendChild(row("Question",p.q));dl.appendChild(row("Data",p.data));dl.appendChild(row("Approach",p.how));
  if(p.mine)dl.appendChild(row("My contribution",p.mine));
  dl.appendChild(row(p.wip?"Status":"Result",p.res));
  dl.appendChild(row("Methods",p.m.map(function(x){return LABEL[x];}).join(", ")));
  if(p.link){var dd=h("dd"),a=h("a",null,"View the code on GitHub");a.href=p.link;a.target="_blank";a.rel="noopener noreferrer";dd.appendChild(a);dl.appendChild(h("dt",null,"Code"));dl.appendChild(dd);}
  b.appendChild(dl);if(p.fig)b.appendChild(figure(p.fig));
  d.appendChild(b);plist.appendChild(d);
});
/* Open a case study from anywhere: featured cards, the map readout, the manuscript table, a shared link. */
function openProj(id){
  var d=document.getElementById("p-"+id);if(!d)return false;
  if(d.hidden){sel=null;paint();applyFilter();}
  d.open=true;return true;
}
document.addEventListener("click",function(e){
  var a=e.target.closest('a[href^="#p-"]');if(a)openProj(a.getAttribute("href").slice(3));
});
function fromHash(){if(location.hash.indexOf("#p-")===0&&openProj(location.hash.slice(3))){var d=document.getElementById(location.hash.slice(1));if(d)d.scrollIntoView();}}
window.addEventListener("hashchange",fromHash);

var chips=[];
function chip(label,s){var b=h("button","chip",label);b.type="button";b._s=s;b.addEventListener("click",function(){sel=(s&&!same(sel,s))?s:null;paint();applyFilter();});filters.appendChild(b);chips.push(b);}
chip("All projects",null);OUT.forEach(function(o){chip(o[1],{t:"o",id:o[0]});});
function applyFilter(){
  var n=0;
  Array.prototype.forEach.call(plist.querySelectorAll(".proj"),function(d){var ok=matches(d._p,sel);d.hidden=!ok;if(ok)n++;});
  chips.forEach(function(b){b.setAttribute("aria-pressed",(b._s?same(sel,b._s):!sel)?"true":"false");});
  count.textContent=sel?(n+(n===1?" project":" projects")+" for “"+LABEL[sel.id]+"”"):"";
}
paint();applyFilter();fromHash();

/* ---------- manuscript status table ---------- */
(function(){
  var tb=document.getElementById("mrows");if(!tb)return;
  P.filter(function(p){return p.paper;}).forEach(function(p){
    var tr=document.createElement("tr"),t=h("td"),a=h("a",null,p.t);
    a.href="#p-"+p.id;t.appendChild(a);tr.appendChild(t);
    tr.appendChild(h("td",null,p.paper));
    tr.appendChild(h("td",null,p.d.map(function(x){return LABEL[x];}).join(", ")));
    tr.appendChild(h("td",null,p.st));tb.appendChild(tr);
  });
})();

/* ---------- lab demo picker (tabs) ---------- */
var tabs=Array.prototype.slice.call(document.querySelectorAll(".tab"));
function pick(t,focus){tabs.forEach(function(x){var on=x===t;x.setAttribute("aria-selected",on?"true":"false");x.tabIndex=on?0:-1;document.getElementById(x.getAttribute("aria-controls")).hidden=!on;});if(focus)t.focus();}
tabs.forEach(function(t,i){
  t.addEventListener("click",function(){pick(t);});
  t.addEventListener("keydown",function(e){
    var n=e.key==="ArrowRight"||e.key==="ArrowDown"?i+1:e.key==="ArrowLeft"||e.key==="ArrowUp"?i-1:e.key==="Home"?0:e.key==="End"?tabs.length-1:null;
    if(n===null)return;e.preventDefault();pick(tabs[(n+tabs.length)%tabs.length],1);
  });
});
/* Links elsewhere on the page can open a specific demo: <a href="#lab" data-demo="t-eeg">. */
document.addEventListener("click",function(e){var a=e.target.closest("a[data-demo]");if(!a)return;var t=document.getElementById(a.getAttribute("data-demo"));if(t)pick(t);});
})();
