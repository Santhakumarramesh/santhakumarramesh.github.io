/* Interactive Research Lab.
   Every dataset here is generated in the browser and labelled synthetic on the page.
   Nothing in this file comes from study participants or from any real model. */
(function(){
"use strict";
var el=PF.el,pct=PF.pct,css=PF.css;
var STRONG="fill:var(--ink);font-weight:600";
function $(id){return document.getElementById(id);}
function txt(x,y,s,anchor,style){var t=el("text",{x:x,y:y},s);if(anchor)t.setAttribute("text-anchor",anchor);if(style)t.setAttribute("style",style);return t;}
function at(node,attrs){for(var k in attrs)node.setAttribute(k,attrs[k]);}
function signed(v,d){return (v>=0?"+":"−")+Math.abs(v).toFixed(d);}
function num(v,d){return (v<0?"−":"")+Math.abs(v).toFixed(d);}

/* ====================================================================
   1. SHAP on an additive model
   For a model that is additive in log-odds, with features treated as
   independent, the SHAP value of feature i is exactly
       phi_i = w_i * (x_i - E[x_i])
   and base + sum(phi) equals the model's log-odds for this patient.
   The base value is the model's average log-odds over the cohort.
   The weights below are invented for the demonstration.
   ==================================================================== */
(function(){
  var s=$("shapsvg");
  var F=[{id:"age",n:"Age",w:.05,mean:70},{id:"spd",n:"Gait speed",w:-2.2,mean:1.0},{id:"med",n:"Daily medications",w:.12,mean:4},{id:"fall",n:"Fall last year",w:.9,mean:.3}];
  var BASE=-1.39,L0=-4.9,L1=3.2,X0=160,X1=610,ROW=50,Y0=40;
  function sx(l){return X0+(l-L0)/(L1-L0)*(X1-X0);}
  function prob(l){return 1/(1+Math.exp(-l));}
  [[.01,"1%"],[.05,"5%"],[.2,"20%"],[.5,"50%"],[.8,"80%"],[.95,"95%"]].forEach(function(t){
    var x=sx(Math.log(t[0]/(1-t[0])));s.appendChild(el("line",{x1:x,x2:x,y1:26,y2:340,class:"ax"}));s.appendChild(txt(x,358,t[1],"middle"));});
  s.appendChild(txt((X0+X1)/2,380,"Predicted risk of a fall (log-odds scale, labelled as probability)","middle"));
  var names=["Baseline"].concat(F.map(function(f){return f.n;}),["This patient"]),labs=[],bars=[],vals=[],links=[];
  names.forEach(function(r,i){
    var y=Y0+i*ROW,t=txt(X0-14,y+17,r,"end","fill:var(--ink);font-size:13px"+((i===0||i===5)?";font-weight:600":""));s.appendChild(t);labs.push(t);
    if(i>0&&i<5){var b=el("rect",{y:y,height:24,rx:3});s.appendChild(b);bars.push(b);var v=txt(0,y+17,"",null,"fill:var(--ink);font-size:12px");s.appendChild(v);vals.push(v);}
    if(i<5){var l=el("line",{y1:y+24,y2:y+ROW,stroke:css("muted"),"stroke-dasharray":"2 3"});s.appendChild(l);links.push(l);}
  });
  s.appendChild(el("circle",{cx:sx(BASE),cy:Y0+12,r:6,fill:css("ink")}));
  s.appendChild(txt(sx(BASE)+12,Y0+17,pct(prob(BASE)),null,STRONG));
  var end=el("circle",{cy:Y0+5*ROW+12,r:7,fill:css("ink")});s.appendChild(end);
  var endT=txt(0,Y0+5*ROW+17,"",null,STRONG);s.appendChild(endT);
  var inp={age:$("s-age"),spd:$("s-spd"),med:$("s-med"),fall:$("s-fall")};
  function upd(){
    var x={age:+inp.age.value,spd:+inp.spd.value,med:+inp.med.value,fall:inp.fall.checked?1:0},cum=BASE,big=null,parts=[];
    at(links[0],{x1:sx(BASE),x2:sx(BASE)});
    F.forEach(function(f,i){
      var c=f.w*(x[f.id]-f.mean),a=sx(cum),b=sx(cum+c);
      at(bars[i],{x:Math.min(a,b),width:Math.max(2,Math.abs(b-a))});
      bars[i].style.setProperty("fill",c>=0?css("indigo"):css("teal"));
      vals[i].textContent=Math.abs(c)<.005?"0.00, at the cohort mean":signed(c,2)+(c>0?" raises risk":" lowers risk");
      var right=Math.max(a,b)+8;
      if(right>X1-110)at(vals[i],{x:Math.min(a,b)-8,"text-anchor":"end"});else at(vals[i],{x:right,"text-anchor":"start"});
      cum+=c;at(links[i+1],{x1:b,x2:b});
      if(!big||Math.abs(c)>Math.abs(big.c))big={c:c,n:f.n};
      parts.push(f.n+" "+signed(c,2));
    });
    labs[4].textContent=x.fall?"Fell last year":"No fall last year";
    var px=sx(cum);end.setAttribute("cx",px);
    if(px>X1-60)at(endT,{x:px-14,"text-anchor":"end"});else at(endT,{x:px+14,"text-anchor":"start"});
    endT.textContent=pct(prob(cum));
    $("v-age").textContent=x.age+" years";$("v-spd").textContent=x.spd.toFixed(2)+" m/s";$("v-med").textContent=x.med;
    $("shbase").textContent=pct(prob(BASE));$("shpt").textContent=pct(prob(cum));
    $("shsum").textContent=signed(cum-BASE,2);
    $("shapnote").textContent="Baseline "+num(BASE,2)+" log-odds ("+pct(prob(BASE))+"). Contributions: "+parts.join(", ")+". Total "+num(cum,2)+" log-odds, a predicted risk of "+pct(prob(cum))+". Largest contribution: "+(Math.abs(big.c)<.005?"none":big.n)+".";
  }
  for(var k in inp)inp[k].addEventListener("input",upd);upd();
})();

/* ====================================================================
   2. EEG rhythm explorer
   Signal: sinusoids placed inside each classical band, plus a small
   1/f ("aperiodic") background, sampled at 256 Hz for 2 seconds.
   Band power is not read off the sliders. It is estimated from the
   signal itself with a discrete Fourier transform (0.5 Hz resolution)
   and summed over each band, then expressed as a share of 0.5-45 Hz power.
   Amplitudes are illustrative.
   ==================================================================== */
(function(){
  var s=$("eegsvg");if(!s)return;
  var FS=256,N=512,KMAX=90;                       /* bins 0.5 Hz .. 45 Hz */
  var B=[
   {id:"delta",n:"Delta",lo:.5,hi:4,f:[1.5,3],a:30,note:"deep (slow-wave) sleep"},
   {id:"theta",n:"Theta",lo:4,hi:8,f:[5,7],a:20,note:"drowsiness and light sleep"},
   {id:"alpha",n:"Alpha",lo:8,hi:13,f:[9.5,11],a:22,note:"relaxed wakefulness with eyes closed, strongest over the back of the head"},
   {id:"beta",n:"Beta",lo:13,hi:30,f:[16,22,27],a:7,note:"alert, active concentration"},
   {id:"gamma",n:"Gamma",lo:30,hi:45.01,f:[35,42],a:4,note:"demanding cognitive processing, although scalp gamma is easily contaminated by muscle activity"}];
  var PRE={relaxed:[15,20,90,20,8],focus:[10,15,25,85,35],drowsy:[30,85,35,12,5],sleep:[95,30,8,5,2]};
  var seed=7;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
  B.forEach(function(b){b.inp=$("e-"+b.id);b.ph=b.f.map(function(){return rnd()*6.2832;});});
  var bg=[];for(var k=1;k<=KMAX;k++)bg.push({f:k/2,a:2.5/Math.sqrt(k/2),ph:rnd()*6.2832});
  /* DFT tables for bins 1..KMAX */
  var COS=[],SIN=[];for(k=1;k<=KMAX;k++){var c=new Float32Array(N),d=new Float32Array(N);for(var n=0;n<N;n++){c[n]=Math.cos(6.283185307*k*n/N);d[n]=Math.sin(6.283185307*k*n/N);}COS.push(c);SIN.push(d);}

  var X0=44,X1=620,TY=92,TH=62,SY0=228,SH=104;
  function fx(f){return X0+f/45*(X1-X0);}
  var scaleT=txt(X0,16,"");s.appendChild(scaleT);
  s.appendChild(el("line",{x1:X0,x2:X1,y1:TY,y2:TY,class:"ax"}));
  [0,.5,1,1.5,2].forEach(function(t){s.appendChild(txt(X0+t/2*(X1-X0),TY+TH+18,t+" s","middle"));});
  var path=el("path",{fill:"none",stroke:css("teal"),"stroke-width":1.6,"stroke-linejoin":"round"});s.appendChild(path);
  var specT=txt(X0,SY0-34,"");s.appendChild(specT);
  B.forEach(function(b){
    b.bg=el("rect",{x:fx(b.lo),y:SY0-22,width:fx(Math.min(b.hi,45))-fx(b.lo),height:SH+22,fill:css("indigo-soft"),opacity:0});s.appendChild(b.bg);
    b.lab=txt((fx(b.lo)+fx(Math.min(b.hi,45)))/2,SY0-8,"","middle","font-size:11px");s.appendChild(b.lab);
  });
  [.5,4,8,13,30,45].forEach(function(f){s.appendChild(el("line",{x1:fx(f),x2:fx(f),y1:SY0-22,y2:SY0+SH,class:"ax"}));s.appendChild(txt(fx(f),SY0+SH+16,(f===.5?"0.5":f)+(f===45?" Hz":""),"middle"));});
  s.appendChild(el("line",{x1:X0,x2:X1,y1:SY0+SH,y2:SY0+SH,class:"ax"}));
  var bars=[];for(k=1;k<=KMAX;k++){var r=el("rect",{x:fx(k/2)-2,width:4});s.appendChild(r);bars.push(r);}
  function band(f){for(var i=0;i<B.length;i++)if(f>=B[i].lo&&f<B[i].hi)return i;return -1;}
  function nice(v,steps){for(var i=0;i<steps.length;i++)if(v<=steps[i])return steps[i];return steps[steps.length-1];}
  var chips=Array.prototype.slice.call(document.querySelectorAll("#eegpre .chip"));
  function upd(){
    var x=new Float32Array(N),n,i,j,mx=0;
    for(n=0;n<N;n++){var t=n/FS,y=0;
      for(i=0;i<B.length;i++){var lv=+B[i].inp.value/100*B[i].a;if(lv)for(j=0;j<B[i].f.length;j++)y+=lv*Math.sin(6.283185307*B[i].f[j]*t+B[i].ph[j]);}
      for(i=0;i<bg.length;i++)y+=bg[i].a*Math.sin(6.283185307*bg[i].f*t+bg[i].ph);
      x[n]=y;if(Math.abs(y)>mx)mx=Math.abs(y);}
    /* trace */
    var S=nice(mx,[25,50,100,200]),d="";
    for(n=0;n<N;n++)d+=(n?"L":"M")+(X0+n/(N-1)*(X1-X0)).toFixed(1)+" "+(TY-x[n]/S*TH).toFixed(1);
    path.setAttribute("d",d);scaleT.textContent="Simulated signal, 2 seconds. Vertical scale ±"+S+" µV";
    /* spectrum: single-sided amplitude per 0.5 Hz bin, and power per band */
    var amp=[],pw=[0,0,0,0,0],tot=0,amax=0;
    for(var k2=0;k2<KMAX;k2++){var re=0,im=0,c2=COS[k2],s2=SIN[k2];for(n=0;n<N;n++){re+=x[n]*c2[n];im-=x[n]*s2[n];}
      var a=2*Math.sqrt(re*re+im*im)/N;amp.push(a);if(a>amax)amax=a;var bi=band((k2+1)/2),p=a*a/2;if(bi>-1){pw[bi]+=p;tot+=p;}}
    var A=nice(amax,[5,10,20,40,80]),top=0;
    for(i=1;i<5;i++)if(pw[i]>pw[top])top=i;
    for(k2=0;k2<KMAX;k2++){var hh=amp[k2]/A*SH;at(bars[k2],{y:SY0+SH-hh,height:Math.max(.5,hh)});bars[k2].style.setProperty("fill",band((k2+1)/2)===top?css("indigo"):css("muted"));}
    specT.textContent="Amplitude spectrum of that signal, 0.5 to 45 Hz. Full height = "+A+" µV";
    B.forEach(function(b,i2){b.bg.setAttribute("opacity",i2===top?.75:0);b.lab.textContent=b.n+" "+pct(pw[i2]/tot);b.lab.setAttribute("style","font-size:11px;"+(i2===top?STRONG:""));});
    $("eegnote").textContent=B[top].n+" holds "+pct(pw[top]/tot)+" of the 0.5 to 45 Hz power in this trace. Textbook association: "+B[top].note+".";
  }
  B.forEach(function(b){b.inp.addEventListener("input",function(){chips.forEach(function(c){c.setAttribute("aria-pressed","false");});upd();});});
  chips.forEach(function(c){c.addEventListener("click",function(){var v=PRE[c.value];B.forEach(function(b,i){b.inp.value=v[i];});chips.forEach(function(x){x.setAttribute("aria-pressed",x===c?"true":"false");});upd();});});
  chips[0].click();
})();

/* ====================================================================
   3. Gait cycle (schematic knee flexion curve)
   ==================================================================== */
(function(){
  var s=$("gaitsvg"),inp=$("spd");
  var X0=56,X1=620,Y0=320,Y1=40,AMAX=80;
  function gx(t){return X0+t/100*(X1-X0);}function gy(a){return Y0-a/AMAX*(Y0-Y1);}
  var stance=el("rect",{x:X0,y:Y1,height:Y0-Y1,fill:css("teal-soft")});s.appendChild(stance);
  [0,20,40,60,80].forEach(function(a){s.appendChild(el("line",{x1:X0,x2:X1,y1:gy(a),y2:gy(a),class:"ax"}));s.appendChild(txt(X0-8,gy(a)+4,a+"°","end"));});
  [0,25,50,75,100].forEach(function(t){s.appendChild(txt(gx(t),Y0+18,t+"%","middle"));});
  s.appendChild(txt((X0+X1)/2,Y0+42,"Gait cycle, heel strike to next heel strike","middle"));
  var ls=txt(X0+8,Y1+18,"Stance (foot on the ground)",null,STRONG),lw=txt(0,Y1+18,"Swing",null,STRONG);s.appendChild(ls);s.appendChild(lw);
  var toe=el("line",{y1:Y1,y2:Y0,stroke:css("ink"),"stroke-dasharray":"3 4"});s.appendChild(toe);
  var toeT=txt(0,Y0-8,"","end");s.appendChild(toeT);
  var path=el("path",{fill:"none",stroke:css("teal"),"stroke-width":3,"stroke-linejoin":"round"});s.appendChild(path);
  var pk=el("circle",{r:6,fill:css("indigo"),stroke:css("surface"),"stroke-width":2});s.appendChild(pk);
  var pkT=txt(0,0,"","end",STRONG);s.appendChild(pkT);
  var ld=el("circle",{r:4,fill:css("ink")});s.appendChild(ld);
  var ldT=txt(0,0,"","middle");s.appendChild(ldT);
  function upd(){
    var v=+inp.value,a1=10+12*v,a2=55+9*v,c2=73-3*v,st=64-6*v,d="",best=0,bt=0,l1=0;
    for(var t=0;t<=100;t++){var a=4+a1*Math.exp(-Math.pow((t-14)/8,2))+a2*Math.exp(-Math.pow((t-c2)/10,2));if(a>best){best=a;bt=t;}if(t===14)l1=a;d+=(t?"L":"M")+gx(t).toFixed(1)+" "+gy(a).toFixed(1);}
    path.setAttribute("d",d);at(pk,{cx:gx(bt),cy:gy(best)});
    at(pkT,{x:gx(bt)-12,y:gy(best)-6});pkT.textContent="Peak swing flexion "+Math.round(best)+"°";
    at(ld,{cx:gx(14),cy:gy(l1)});at(ldT,{x:gx(14),y:gy(l1)-12});ldT.textContent="Loading response "+Math.round(l1)+"°";
    stance.setAttribute("width",gx(st)-X0);at(toe,{x1:gx(st),x2:gx(st)});lw.setAttribute("x",gx(st)+8);
    at(toeT,{x:gx(st)-6});toeT.textContent="Toe-off at "+Math.round(st)+"%";
    var name=v<.33?"Slow":v<.67?"Comfortable":"Fast",cad=Math.round(92+38*v);
    $("spdv").textContent=name;$("gst").textContent=Math.round(st)+"%";$("gpk").textContent=Math.round(best)+"°";$("gcad").textContent=cad;
    $("gaitnote").textContent=name+" walking in this schematic: the foot leaves the ground at "+Math.round(st)+"% of the cycle, the knee flexes about "+Math.round(l1)+"° as it takes load and peaks at "+Math.round(best)+"° in swing, at roughly "+cad+" steps per minute.";
  }
  inp.addEventListener("input",upd);upd();
})();

/* ====================================================================
   4. Decision threshold, ROC curve and confusion matrix
   ==================================================================== */
(function(){
  var seed=20261220;function rnd(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
  function norm(m,sd){var u=1-rnd(),v=rnd();return m+sd*Math.sqrt(-2*Math.log(u))*Math.cos(6.2832*v);}
  function cl(x){return Math.max(.02,Math.min(.98,x));}
  var pts=[],i;
  for(i=0;i<60;i++)pts.push({y:1,s:cl(norm(.64,.16)),j:rnd()});
  for(i=0;i<140;i++)pts.push({y:0,s:cl(norm(.37,.16)),j:rnd()});
  var s=$("thrsvg"),X0=40,X1=400,RX=450,RS=170,RY=60;
  function sx(v){return X0+v*(X1-X0);}
  var shade=el("rect",{y:28,height:306,fill:css("teal-soft"),opacity:.7});s.appendChild(shade);
  s.appendChild(txt(X0,20,"Developed the outcome (60 patients)"));
  s.appendChild(txt(X0,188,"Did not develop it (140 patients)"));
  s.appendChild(txt(X1,20,"Flagged as high risk","end",STRONG));
  s.appendChild(el("line",{x1:X0,x2:X1,y1:334,y2:334,class:"ax"}));
  [0,.25,.5,.75,1].forEach(function(v){s.appendChild(txt(sx(v),352,v.toFixed(2),"middle"));});
  s.appendChild(txt((X0+X1)/2,374,"Model risk score","middle"));
  pts.forEach(function(p){var y=p.y?34+p.j*100:200+p.j*100;s.appendChild(el("circle",{cx:sx(p.s),cy:y,r:4,fill:p.y?css("teal"):"none",stroke:p.y?css("teal"):css("muted"),"stroke-width":1.4}));});
  var line=el("line",{y1:26,y2:338,stroke:css("ink"),"stroke-width":2});s.appendChild(line);
  /* live annotations: one count per region of the chart */
  var aFN=txt(X0,154,"",null,STRONG),aTP=txt(X1,154,"","end",STRONG),aTN=txt(X0,320,"",null,STRONG),aFP=txt(X1,320,"","end",STRONG);
  [aFN,aTP,aTN,aFP].forEach(function(t){s.appendChild(t);});
  /* ROC */
  s.appendChild(el("rect",{x:RX,y:RY,width:RS,height:RS,fill:"none",class:"ax"}));
  s.appendChild(el("line",{x1:RX,y1:RY+RS,x2:RX+RS,y2:RY,class:"ax","stroke-dasharray":"4 4"}));
  function rates(t){var tp=0,fp=0,fn=0,tn=0;pts.forEach(function(p){var f=p.s>=t;if(p.y){f?tp++:fn++;}else{f?fp++:tn++;}});return{tp:tp,fp:fp,fn:fn,tn:tn,se:tp/(tp+fn),sp:tn/(tn+fp)};}
  var d="",auc=0,prev={x:1,y:1};
  for(i=0;i<=100;i++){var r=rates(i/100),x=1-r.sp,y=r.se;d+=(i?"L":"M")+(RX+x*RS).toFixed(1)+" "+(RY+RS-y*RS).toFixed(1);auc+=(prev.x-x)*(prev.y+y)/2;prev={x:x,y:y};}
  s.appendChild(el("path",{d:d,fill:"none",stroke:css("teal"),"stroke-width":2.2}));
  var dot=el("circle",{r:6,fill:css("indigo"),stroke:css("surface"),"stroke-width":2});s.appendChild(dot);
  s.appendChild(txt(RX,RY-12,"ROC curve, AUC "+auc.toFixed(2)));
  s.appendChild(txt(RX+RS/2,RY+RS+18,"False positive rate","middle"));
  s.appendChild(el("text",{x:RX-10,y:RY+RS/2,"text-anchor":"middle",transform:"rotate(-90 "+(RX-10)+" "+(RY+RS/2)+")"},"Sensitivity"));
  var r1=txt(RX,RY+RS+46,"This cut-off on the curve",null,STRONG),r2=txt(RX,RY+RS+64,""),r3=txt(RX,RY+RS+82,"");s.appendChild(r1);s.appendChild(r2);s.appendChild(r3);
  var inp=$("thr");
  function upd(){
    var t=+inp.value,r=rates(t),x=sx(t);
    at(line,{x1:x,x2:x});at(shade,{x:x,width:Math.max(0,X1-x)});
    at(dot,{cx:RX+(1-r.sp)*RS,cy:RY+RS-r.se*RS});
    aFN.textContent=r.fn+" missed";aTP.textContent=r.tp+" caught";aTN.textContent=r.tn+" correctly cleared";aFP.textContent=r.fp+(r.fp===1?" false alarm":" false alarms");
    r2.textContent=pct(r.se)+" sensitivity";r3.textContent=pct(1-r.sp)+" false positive rate";
    $("thrv").textContent=t.toFixed(2);
    $("sens").textContent=pct(r.se);$("spec").textContent=pct(r.sp);$("ppv").textContent=pct(r.tp/(r.tp+r.fp));
    $("cm-tp").textContent=r.tp;$("cm-fn").textContent=r.fn;$("cm-fp").textContent=r.fp;$("cm-tn").textContent=r.tn;
    $("thrnote").textContent="At a cut-off of "+t.toFixed(2)+" the model catches "+r.tp+" of 60 patients who developed the outcome, misses "+r.fn+", and raises "+r.fp+(r.fp===1?" false alarm":" false alarms")+" among 140 who did not. The AUC of "+auc.toFixed(2)+" does not change with the cut-off.";
  }
  inp.addEventListener("input",upd);upd();
})();

/* ====================================================================
   5. Survey weights
   ==================================================================== */
(function(){
  var s=$("wtsvg"),inp=$("ov");
  var B0=60,BW=520,MAX=.4,rows=[["Raw sample estimate",css("indigo")],["Weighted estimate",css("teal")],["True prevalence",css("ink")]],bars=[],vals=[];
  function bx(v){return v/MAX*BW;}
  rows.forEach(function(r,i){
    var y=40+i*70;s.appendChild(txt(B0,y-6,r[0]));
    var b=el("rect",{x:B0,y:y,height:24,rx:3,fill:r[1]});s.appendChild(b);bars.push(b);
    var t=txt(0,y+17,"",null,"fill:var(--ink);font-weight:600;font-size:14px");s.appendChild(t);vals.push(t);
  });
  var TX=B0+bx(.16);
  s.appendChild(el("line",{x1:TX,x2:TX,y1:26,y2:212,stroke:css("ink"),"stroke-dasharray":"3 4"}));
  var gap=el("line",{y1:72,y2:72,x1:TX,stroke:css("indigo"),"stroke-width":3});s.appendChild(gap);
  var gapT=txt(TX+4,88,"",null,"fill:var(--indigo);font-weight:600");s.appendChild(gapT);
  s.appendChild(txt(B0,258,"Who is in the sample"));
  var a=el("rect",{x:B0,y:268,height:34,fill:css("indigo")}),b2=el("rect",{y:268,height:34,fill:css("rule")});s.appendChild(a);s.appendChild(b2);
  var la=txt(B0,322,""),lb=txt(B0+BW,322,"","end");s.appendChild(la);s.appendChild(lb);
  s.appendChild(txt(B0,354,"Who is in the population: 20% aged 60 and over, 80% under 60"));
  s.appendChild(el("rect",{x:B0,y:362,width:BW*.2,height:10,fill:css("indigo")}));s.appendChild(el("rect",{x:B0+BW*.2,y:362,width:BW*.8,height:10,fill:css("rule")}));
  function upd(){
    var m=+inp.value,older=.2*m,rest=.8,share=older/(older+rest),raw=(older*.4+rest*.1)/(older+rest),set=[raw,.16,.16],bias=(raw-.16)*100;
    set.forEach(function(v,i){bars[i].setAttribute("width",bx(v));at(vals[i],{x:B0+bx(v)+8});vals[i].textContent=(v*100).toFixed(1)+"%";});
    gap.setAttribute("x2",B0+bx(raw));
    gapT.textContent=bias<.05?"No bias: everyone is sampled at the same rate":bias.toFixed(1)+" points too high without weights";
    at(a,{width:BW*share});at(b2,{x:B0+BW*share,width:BW*(1-share)});
    la.textContent="60 and over: "+pct(share)+" of the sample";lb.textContent="Under 60: "+pct(1-share);
    $("ovv").textContent=m.toFixed(1)+"×";
    $("wraw").textContent=(raw*100).toFixed(1)+"%";$("wwt").textContent="16.0%";$("wbias").textContent="+"+bias.toFixed(1)+" pts";
    $("wtnote").textContent="With older adults sampled at "+m.toFixed(1)+" times the base rate they make up "+pct(share)+" of the sample instead of 20% of the population. The raw estimate is "+(raw*100).toFixed(1)+"%, the weighted estimate recovers the true 16.0%.";
  }
  inp.addEventListener("input",upd);upd();
})();

/* ---------- charts that scroll sideways on small screens must be reachable by keyboard ---------- */
function chartFocus(){
  Array.prototype.forEach.call(document.querySelectorAll(".bench .chart"),function(c){
    if(c.scrollWidth>c.clientWidth+1){c.tabIndex=0;c.setAttribute("role","group");c.setAttribute("aria-label","Chart, scrolls sideways");}
    else{c.removeAttribute("tabindex");c.removeAttribute("role");c.removeAttribute("aria-label");}
  });
}
window.addEventListener("resize",chartFocus);
Array.prototype.forEach.call(document.querySelectorAll(".tab"),function(t){t.addEventListener("click",function(){setTimeout(chartFocus,0);});});
chartFocus();

/* ---------- reset buttons: restore every control in a demo to its starting value ---------- */
Array.prototype.forEach.call(document.querySelectorAll(".bench .reset"),function(btn){
  btn.addEventListener("click",function(){
    var bench=btn.closest(".bench");
    Array.prototype.forEach.call(bench.querySelectorAll("input"),function(i){
      if(i.type==="checkbox")i.checked=i.defaultChecked;else i.value=i.defaultValue;
      i.dispatchEvent(new Event("input",{bubbles:true}));
    });
    var first=bench.querySelector(".presets .chip");if(first)first.click();
  });
});
})();
