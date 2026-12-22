// Deterministic reel engine: boot(project) builds every scene from JSON, seek(frame) draws one exact frame.
const PAL={blue:['#0f62fe','#e4eeff','#c4dcff'],purple:['#7a3ff2','#efe6ff','#d8c8ff'],green:['#21a659','#e3f8e9','#bfebcd'],red:['#e5484d','#fff0ef','#ffd3d0'],orange:['#f08a24','#ffeeda','#ffdcb8'],teal:['#1296ab','#dcf8fb','#b5e9ef']};
const ORDER=['blue','purple','green','red','orange','teal'];
const BG={
 navy:'radial-gradient(620px 520px at 50% 36%,rgba(52,64,190,.55),transparent 70%),radial-gradient(800px 420px at 50% 103%,rgba(84,30,140,.75),transparent 70%),linear-gradient(180deg,#171a45,#070a1c 55%,#04050d)',
 teal:'radial-gradient(560px 560px at 50% 42%,rgba(20,120,140,.6),transparent 72%),radial-gradient(800px 420px at 50% 103%,rgba(20,50,130,.8),transparent 70%),linear-gradient(180deg,#0d2436,#050d18 55%,#03060d)',
 dawn:'radial-gradient(900px 520px at 50% 104%,#3f6b4a,transparent 72%),radial-gradient(700px 460px at 12% 88%,#6d58b5,transparent 70%),radial-gradient(760px 480px at 92% 84%,#8a6fd0,transparent 70%),linear-gradient(180deg,#e9c4e6,#ffd9a8 46%,#c9a2dd 74%,#5b4a94)',
 sunset:'radial-gradient(420px 420px at 74% 40%,#fff0b8,transparent 72%),radial-gradient(1000px 520px at 50% 106%,#1f3b2c,transparent 74%),linear-gradient(180deg,#7d5a78,#f0a35e 34%,#ffc979 50%,#b0653f 68%,#2b2a24)',
 plum:'radial-gradient(640px 560px at 50% 38%,rgba(190,60,150,.42),transparent 70%),radial-gradient(800px 420px at 50% 103%,rgba(60,40,170,.8),transparent 70%),linear-gradient(180deg,#2b1240,#12061f 55%,#08030f)'};
const E3='power3.out',BK='back.out(1.7)';
let P,FPS,tl,SFX=[],WARN=[],EMO={},wob=[];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const br=s=>esc(s).replace(/\n/g,'<br>');
const fx=(t,k,g=1)=>SFX.push([+Math.max(0,t).toFixed(3),k,g]);
const mk=(p,cls,html='',css='')=>{const d=document.createElement('div');d.className=cls;d.innerHTML=html;d.style.cssText=css;p.appendChild(d);return d};
const em=(c,w,cls='')=>!c?'':EMO[c]?`<img class="e ${cls}" src="${EMO[c]}" width="${w}" height="${w}">`:`<span class="e ${cls}" style="width:${w}px;height:${w}px;font-size:${w*.8}px">${esc(c)}</span>`;
const pal=(c,i=0)=>PAL[c]||PAL[ORDER[i%ORDER.length]];
const grad=p=>`linear-gradient(160deg,${p[1]},${p[2]})`;
const load=u=>new Promise(r=>{const i=new Image;i.onload=()=>r(true);i.onerror=()=>r(false);i.src=u});
async function resolveEmoji(){
  const set=new Set(['✅']);(function w(o){if(Array.isArray(o))o.forEach(w);else if(o&&typeof o=='object')for(const k in o){if((k=='emoji'||k=='end')&&typeof o[k]=='string')set.add(o[k]);else w(o[k])}})(P);
  for(const c of set){const cp=[...c].map(x=>x.codePointAt(0).toString(16)),b=cp.filter(x=>x!='fe0f').join('-');
    for(const n of [cp.join('-'),b,b+'-fe0f']){const u=`../node_modules/@lobehub/fluent-emoji-3d/assets/${n}.webp`;if(await load(u)){EMO[c]=u;break}}
    if(!EMO[c])WARN.push(`emoji ${c} has no 3D version, using the system glyph`)}
}
const pop=(s,t,o={})=>{tl.fromTo(s,{scale:o.s??.6,opacity:0,y:o.y??40,rotation:o.r0??0},{scale:1,opacity:1,y:0,rotation:o.r??0,duration:o.d??.5,ease:BK,stagger:o.st||0},t);if(o.k!==0)fx(t+.03,o.k||'pop',o.g??1)};
const seg=s=>Intl.Segmenter?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(s)].map(x=>x.segment):[...s];
const type=(el,s,t,d)=>{const o={v:0},g=seg(s);tl.to(o,{v:g.length,duration:d,ease:'none',onUpdate:()=>el.textContent=g.slice(0,Math.round(o.v)).join('')},t);for(let i=0;i<g.length;i+=2)fx(t+d*i/g.length,'tick',.5)};
const count=(el,a,b,t,d,f)=>{const o={v:a};el.textContent=f(a);tl.to(o,{v:b,duration:d,ease:'power2.out',onUpdate:()=>el.textContent=f(o.v)},t)};
const num=n=>Math.round(n).toLocaleString('en-US');
const ding=t=>fx(t,'ding',.6);

// One text line: words rise with the voice, then a yellow bar sweeps left to right and the text turns black.
function line(par,o){
  const L=mk(par,'line','',`top:${o.y}px`),ws=o.text.split(' ');let size=o.size;
  const draw=()=>L.innerHTML=(o.emoji?`<div style="margin-right:12px">${em(o.emoji,size*1.2,'wob')}</div>`:'')+`<div class="tx" style="font-size:${size}px">${ws.map((w,i)=>`<span class="w">${esc(w)}${i<ws.length-1?' ':''}</span>`).join('')}<div class="hl">${esc(o.text)}</div></div>`;
  draw();
  const wid=()=>[...L.children].reduce((a,c)=>a+c.offsetWidth+12,0);
  while(wid()>960&&size>40){size-=2;draw()}
  if(size<o.size*.72)WARN.push(`"${o.text}" is long (shrunk to ${size}px): shorten it`);
  const w=L.querySelectorAll('.w'),hl=L.querySelector('.hl');
  tl.set(hl,{clipPath:'inset(-40px 100% -40px 0px)'},0);
  if(o.words&&o.words.length!=ws.length)WARN.push(`"${o.text}": ${ws.length} words but ${o.words.length} times`);
  w.forEach((x,i)=>tl.fromTo(x,{opacity:0,y:size*.3},{opacity:1,y:0,duration:.28,ease:E3},o.words?.[i]??o.t+i*.13));
  if(o.emoji)tl.fromTo(L.firstElementChild,{scale:0},{scale:1,duration:.4,ease:BK},o.t);
  if(o.hl!=null){tl.to(hl,{clipPath:'inset(-40px 0% -40px 0px)',duration:.36,ease:'power2.inOut'},o.hl);tl.set(w,{opacity:0},o.hl+.4);fx(o.hl,'swish',.5)}
  if(o.out!=null)tl.to(L,{opacity:0,y:-22,duration:.2,ease:'power2.in'},o.out);
  if(o.end!=null)tl.set(L,{autoAlpha:0},o.end);
}

const C={
 pill(d,o){const p=o.color&&PAL[o.color];const e=mk(d,'pill',em(o.emoji,80)+`<span>${esc(o.text)}</span>`,p?`background:${p[0]};color:#fff`:'background:#fff');fit(e,900);d.style.width='max-content';pop(d,o.t,{k:o.color=='green'?'ding':'pop'})},
 iconCards(d,o){d.classList.add('trio');const n=o.cards.length;o.cards.forEach((c,i)=>{const p=pal(c.color,i),r=(i-(n-1)/2)*4;const e=mk(d,'ic',`<div class="pic" style="background:${grad(p)}">${em(c.emoji,160,'wob')}</div><div class="lb">${br(c.label)}</div>`);pop(e,c.t,{y:120,r,r0:r*3.4})})},
 checklist(d,o){d.classList.add('card','list');pop(d,o.t,{s:.9,y:110});o.items.forEach(c=>{const r=mk(d,'row',em(c.emoji,70)+`<span>${esc(c.text)}</span>`+em('✅',58,'ck'));fit(r.children[c.emoji?1:0],c.emoji?610:700);
   tl.set(r,{opacity:.38,filter:'grayscale(1)'},0);tl.to(r,{opacity:1,filter:'grayscale(0)',duration:.2},c.t);tl.fromTo(r,{scale:1},{scale:1.035,duration:.16,yoyo:true,repeat:1,immediateRender:false},c.t);
   tl.fromTo(r.querySelector('.ck'),{scale:0,rotation:-40},{scale:1,rotation:0,duration:.4,ease:BK},c.t+.35);ding(c.t+.36)})},
 // big picture card whose panel changes with each topic
 hero(d,o){d.classList.add('card');d.style.height='430px';pop(d,o.t??o.panels[0].t,{s:.88,y:90});
  o.panels.forEach((c,i)=>{const p=pal(c.color,i),n=mk(d,'pn','',`background:${grad(p)}`),t=c.t;
   if(i){tl.fromTo(n,{xPercent:100},{xPercent:0,duration:.45,ease:E3},t-.12);fx(t-.12,'swish',.8)}
   if(c.kind=='prompt'){n.innerHTML=`<div class="a" style="left:52px;top:44px">${em(c.emoji||'🤖',130,'wob')}</div><div class="a" style="left:212px;top:62px;width:636px;height:96px;border-radius:48px;background:#fff;box-shadow:0 8px 24px rgba(60,50,160,.16);display:flex;align-items:center;padding:0 40px;font-size:38px;white-space:nowrap"><span class="ty"></span><span style="width:4px;height:48px;background:${p[0]};margin-left:4px"></span></div>`+[52,468].map((x,j)=>`<div class="a r" style="left:${x}px;top:212px;width:380px;height:178px;border-radius:28px;background:${j?'#fff':`linear-gradient(150deg,#8fb7ff,${p[0]})`};display:flex;align-items:center;justify-content:center;gap:24px">${j?em('✍️',96)+'<div>'+[180,150,170].map(w=>`<div style="width:${w}px;height:20px;border-radius:9px;background:#d3dcee;margin:16px 0"></div>`).join('')+'</div>':em('🖼️',120)}</div>`).join('');type(n.querySelector('.ty'),c.text,t+.1,.75);pop(n.querySelectorAll('.r'),t+.95,{st:.1})}
   else if(c.kind=='chart'){n.innerHTML=`<div class="a" style="left:70px;top:36px;width:760px;height:358px;background:#fff;border-radius:30px"><div class="a" style="left:32px;top:24px;display:flex;align-items:center;gap:20px;font-size:40px">${em(c.emoji,72)}${esc(c.text)}</div><svg class="a" style="left:32px;top:120px" width="696" height="210"><g stroke="#e8edf5" stroke-width="3"><path d="M0 30H696M0 95H696M0 160H696"/></g><path class="g" pathLength="1" d="M0 190 C90 185 130 150 210 152 S330 120 400 98 S540 70 690 18" fill="none" stroke="${p[0]}" stroke-width="10" stroke-linecap="round" stroke-dasharray="1 1"/></svg></div>`;tl.fromTo(n.querySelector('.g'),{strokeDashoffset:1},{strokeDashoffset:0,duration:1.2,ease:'power1.inOut'},t+.4)}
   else if(c.kind=='image'){n.innerHTML=`<img src="../${esc(c.src)}" style="width:100%;height:100%;object-fit:${c.fit||'cover'}">`}
   else{n.innerHTML=`<div style="display:flex;flex-direction:column;align-items:center;gap:18px"><div class="k">${em(c.emoji,210,'wob')}</div><div style="font-size:52px;white-space:nowrap">${esc(c.text||'')}</div></div>`;pop(n.querySelector('.k'),t+.15,{s:.2,y:0})}
  })},
 columns(d,o){d.style.cssText+='display:flex;gap:20px';o.cols.forEach((c,i)=>{const p=pal(c.color,i),w=mk(d,'','','position:relative;flex:1;min-width:0;display:flex'),g=mk(w,'gh');
   const e=mk(w,'col',`<div class="hd ui" style="background:${p[0]}"><span>${esc(c.head)}</span></div>`+(c.emoji?`<div class="bd" style="background:${grad(p)}">${em(c.emoji,170,'wob')}</div>`:'')+(c.label?`<div class="ft">${br(c.label)}</div>`:'')+(c.lines?`<ul>${c.lines.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''));
   tl.fromTo(g,{opacity:0},{opacity:1,duration:.3},(o.t??c.t)+i*.08);tl.set(g,{opacity:0},c.t+.35);pop(e,c.t,{y:130,s:.8});
   if(c.lines&&c.linesAt)e.querySelectorAll('li').forEach((l,j)=>tl.fromTo(l,{opacity:0,x:-20},{opacity:1,x:0,duration:.25},c.linesAt[j]??c.t+.4+j*.3))})},
 counter(d,o){d.classList.add('card');d.style.height='440px';const f=v=>(o.prefix||'')+num(v)+(o.suffix||'');
  d.innerHTML=`<div class="a" style="left:40px;top:32px;display:flex;align-items:center;gap:26px">${em(o.emoji,100)}<div><div style="font-size:48px;line-height:1.15;white-space:nowrap">${esc(o.label)}</div><div style="font-size:30px;color:#64708a;white-space:nowrap">${esc(o.sub||'')}</div></div></div>${o.tag?`<div class="a" style="right:36px;top:46px;height:76px;border-radius:38px;padding:0 32px;background:#ffeec2;font-size:36px;line-height:76px">${esc(o.tag)}</div>`:''}<div class="a ui n" style="left:0;width:100%;top:168px;text-align:center;font-size:138px;line-height:1.1;color:#179a4e"></div><div class="a bar" style="left:44px;top:354px;width:812px;height:40px"><i style="background:linear-gradient(90deg,#21a659,#4be08a)"></i></div>`;
  const n=d.querySelector('.n'),D=o.dur??1,T=o.tCount??o.t+.5;pop(d,o.t,{s:.86,y:90});count(n,o.from||0,o.to,T,D,f);tl.fromTo(d.querySelector('i'),{width:'0%'},{width:(o.fill??100)+'%',duration:D,ease:'power2.out'},T);for(let i=0;i<D*8;i++)fx(T+i/8,'tick',.7);tl.fromTo(n,{scale:1},{scale:1.12,duration:.14,yoyo:true,repeat:1,immediateRender:false},T+D);fx(T+D,'ding',1)},
 steps(d,o){d.classList.add('card');d.style.height='500px';const n=o.steps.length,W=o.end?620:812,w=(W-20*(n-1))/n;d.innerHTML=`<div class="a" style="left:40px;top:26px;font-size:50px;white-space:nowrap;display:flex;align-items:center;gap:18px">${em(o.emoji,70)}${esc(o.title)}</div>`;pop(d,o.t,{s:.88,y:100});
  o.steps.forEach((s,i)=>{const p=pal(s.color||['red','blue','green','orange'][i],i),e=mk(d,'a',`<div class="a" style="left:0;right:0;bottom:22px;text-align:center;color:#fff;font-size:34px;line-height:1.15;padding:0 6px">${br(s.text)}</div>`,`left:${44+i*(w+20)}px;bottom:36px;width:${w}px;height:${110+i*140/Math.max(1,n-1)}px;border-radius:24px;background:${p[0]}`);tl.fromTo(e,{scaleY:0,opacity:0,transformOrigin:'50% 100%'},{scaleY:1,opacity:1,duration:.4,ease:'back.out(1.4)'},s.t);fx(s.t+.02,'pop',.8)});
  if(o.end){const e=mk(d,'a',em(o.end,180,'wob'),'right:40px;bottom:70px');pop(e,o.tEnd??o.steps[n-1].t+.35,{s:0,k:'ding'})}},
 bars(d,o){d.classList.add('card');d.style.padding='34px 44px 40px';d.innerHTML=o.title?`<div style="font-size:48px;margin-bottom:10px">${esc(o.title)}</div>`:'';pop(d,o.t,{s:.9,y:90});const m=Math.max(...o.bars.map(b=>b.value));
  o.bars.forEach((b,i)=>{const p=pal(b.color,i),r=mk(d,'',`<div style="display:flex;justify-content:space-between;font-size:38px;margin:14px 0 8px"><span>${esc(b.label)}</span><span class="ui v"></span></div><div class="bar" style="height:44px"><i style="background:${p[0]}"></i></div>`);tl.fromTo(r.querySelector('i'),{width:'0%'},{width:b.value/m*100+'%',duration:.8,ease:E3},b.t);count(r.querySelector('.v'),0,b.value,b.t,.8,v=>(o.prefix||'')+num(v)+(o.suffix||''));fx(b.t,'swish',.7)})},
 // website walkthrough: address typed, menu clicked, form filled, submitted
 browser(d,o){d.classList.add('card');const F=o.fields||[],H=Math.max(560,o.fields?262+F.length*108+100:0);d.style.height=H+'px';
  d.innerHTML=`<div class="a" style="left:0;top:0;width:100%;height:100px;background:#eef2f9"><div class="a" style="left:32px;top:38px;width:24px;height:24px;border-radius:50%;background:#ff5f57;box-shadow:38px 0 #febc2e,76px 0 #28c840"></div><div class="a ui u" style="left:176px;top:20px;width:688px;height:60px;border-radius:30px;background:#fff;font-size:31px;line-height:60px;padding-left:30px;color:#33405c"></div></div>
  <div class="A">${o.logo?`<img class="a" src="../${esc(o.logo)}" style="left:44px;top:126px;height:84px;max-width:420px;object-fit:contain">`:`<div class="a" style="left:44px;top:132px;font-size:46px;line-height:76px">${esc(o.site||'')}</div>`}<div class="a ui M" style="right:44px;top:132px;height:76px;border-radius:38px;padding:0 38px;font-size:36px;line-height:76px;background:#eaf0ff;color:#0f62fe">${esc(o.menu||'Menu')}</div><div class="a" style="left:44px;top:240px;width:812px;height:${H-284}px;border-radius:30px;background:linear-gradient(120deg,#c5d0ff,#ecd3ff);display:flex;align-items:center;justify-content:center;gap:34px;font-size:48px;line-height:1.25">${em(o.emoji,150)}<div>${br(o.headline||'')}</div></div></div>
  <div class="a B" style="left:44px;top:118px;width:812px"><div style="text-align:center;font-size:44px">${esc(o.formTitle||'')}</div>${F.map(f=>`<div class="fr"><span class="ui">${esc(f)}</span><div class="v" style="margin-left:auto;width:360px;height:20px;border-radius:9px;background:#9db4e6;margin-right:26px"></div>${em('✅',52,'k')}</div>`).join('')}<div class="S" style="margin:20px auto 0;width:400px;height:88px;border-radius:44px;background:#0f62fe;color:#fff;font-size:38px;line-height:88px;text-align:center;position:relative"><span class="s1">${esc(o.submit||'Submit')}</span><span class="s2 a" style="left:0;width:100%">✓ ${esc(o.done||'Done')}</span></div></div>
  <svg class="a ptr" style="left:0;top:0;filter:drop-shadow(0 6px 8px rgba(0,0,0,.35))" width="70" height="84" viewBox="0 0 24 29"><path d="M3 2 L3 22 L8.2 17.4 L11.6 25.6 L15.4 24 L12 16 L19 16Z" fill="#111" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/></svg>`;
  const q=s=>d.querySelector(s),p=q('.ptr'),click=t=>{tl.to(p,{scale:.82,duration:.08,yoyo:true,repeat:1},t);fx(t,'click')},tc=o.tClick;pop(d,o.t,{s:.88,y:90});type(q('.u'),o.url,o.t+.35,.6);
  tl.set(q('.A'),{opacity:0},0);tl.to(q('.A'),{opacity:1,duration:.25},o.t+1);tl.set(p,{x:460,y:H-90,opacity:0},0);tl.to(p,{opacity:1,duration:.15},tc-.55);tl.to(p,{x:752,y:172,duration:.45,ease:'power2.inOut'},tc-.5);click(tc);tl.set(q('.M'),{backgroundColor:'#0f62fe',color:'#fff'},tc+.03);
  tl.set(q('.B'),{opacity:0},0);if(!o.fields){tl.to(p,{opacity:0,duration:.2},tc+.5);return}
  const tf=o.tForm??tc+.7,ts=o.tSubmit??tf+.6+F.length*.25;tl.to(q('.A'),{opacity:0,duration:.15},tf-.1);tl.fromTo(q('.B'),{y:60},{opacity:1,y:0,duration:.35,ease:E3},tf);fx(tf,'swish',.8);
  d.querySelectorAll('.fr').forEach((f,i)=>{const t=tf+.3+i*(ts-tf-.5)/F.length;tl.fromTo(f.querySelector('.v'),{scaleX:0,transformOrigin:'0 50%'},{scaleX:1,duration:.2},t);tl.fromTo(f.querySelector('.k'),{scale:0},{scale:1,duration:.3,ease:BK},t+.15);fx(t+.13,'tick')});
  const S=q('.S');tl.to(p,{x:560,y:118+S.offsetTop+44,duration:.4,ease:'power2.inOut'},tf-.05);click(ts);tl.set(q('.s2'),{opacity:0},0);tl.set(q('.s1'),{opacity:0},ts+.1);tl.set(q('.s2'),{opacity:1},ts+.1);tl.set(S,{backgroundColor:'#21a659'},ts+.1);ding(ts+.12);tl.to(p,{opacity:0,duration:.2},ts+.45)},
 chips(d,o){d.classList.add('card');d.innerHTML=`<div style="text-align:center;font-size:50px;padding:22px 20px 18px">${esc(o.title||'')}</div>`;const w=mk(d,'chips');pop(d,o.t,{s:.88,y:100});o.chips.forEach((c,i)=>{const e=mk(w,'chip',em(c.emoji,76)+`<span>${br(c.text)}</span>`,`background:${pal(c.color,i)[1]}`);pop(e,c.t)})},
 image(d,o){d.classList.add('card');d.style.height=(o.h||480)+'px';d.innerHTML=`<img src="../${esc(o.src)}" style="width:100%;height:100%;object-fit:${o.fit||'cover'};display:block">`;pop(d,o.t,{s:.88,y:90})},
 // escape hatch: your own markup; any element with data-t pops in at that second
 html(d,o){if(o.card!==false)d.classList.add('card');d.style.height=(o.h||400)+'px';d.innerHTML=o.html;pop(d,o.t,{s:.88,y:90});d.querySelectorAll('[data-t]').forEach(e=>pop(e,+e.dataset.t))}
};
function fit(e,w){let s=parseFloat(getComputedStyle(e).fontSize);while((e.scrollWidth>w||e.offsetWidth>w)&&s>28){s-=2;e.style.fontSize=s+'px'}if(e.scrollWidth>w)WARN.push(`"${e.textContent}" does not fit: shorten it`)}

window.boot=async p=>{
  P=p;FPS=p.fps||30;const f=p.font||{family:'Hind Siliguri',package:'@fontsource/hind-siliguri'};
  for(const u of [`${f.package}/700.css`,'@fontsource/inter/700.css'])await new Promise(r=>{const l=document.createElement('link');l.rel='stylesheet';l.href='../node_modules/'+u;l.onload=r;l.onerror=()=>{WARN.push('font missing: '+u);r()};document.head.appendChild(l)});
  document.documentElement.style.setProperty('--display',`"${f.family}"`);if(p.accent)document.documentElement.style.setProperty('--yellow',p.accent);
  const all=JSON.stringify(p);await Promise.all([document.fonts.load(`700 40px "${f.family}"`,all),document.fonts.load('700 40px "Inter"',all+'0123456789$%')]);
  await resolveEmoji();tl=gsap.timeline({paused:true});const S=document.getElementById('stage');let prev=0;
  p.segments.forEach((g,i)=>{
    if(Math.abs(g.start-prev)>1e-3)WARN.push(`segment ${i} starts at ${g.start}, previous ended at ${prev}`);prev=g.end;
    const chk=(t,n)=>{if(t!=null&&(t<g.start-.01||t>g.end-.15))WARN.push(`segment ${i} (${g.start}-${g.end}): ${n} at ${t} is outside it or too late to read`)};
    g.el=mk(S,'sc');if(i)fx(g.start-.08,'whoosh',g.type=='talk'?.55:1);
    if(g.type=='talk'){g.el.innerHTML='<img class="foot"><div class="shade"></div>';const y=g.captionY??1120;
      (g.captions||[]).forEach(c=>{chk(c.t,'caption');chk(c.hl,'highlight');const end=g.end,out=c.out;
        if(c.top)line(g.el,{text:c.top,emoji:c.main?null:c.emoji,y,size:c.topSize||66,t:c.t,words:c.topWords,out,end});
        if(c.main)line(g.el,{text:c.main,emoji:c.emoji,y:y+(c.top?94:40),size:c.size||90,t:c.tMain??c.t+.5,words:c.words,hl:c.hl??(c.tMain??c.t+.5)+.6,out,end})})}
    else{const b=mk(g.el,'bg');if(g.bgImage)b.style.backgroundImage=`url("../${g.bgImage}")`;else b.style.background=BG[g.bg||'navy']||g.bg;g.c=mk(g.el,'a','','inset:0');
      if(g.title){chk(g.title.t,'title');line(g.c,{text:g.title.text,emoji:g.title.emoji,y:g.title.y??262,size:g.title.size||108,t:g.title.t,words:g.title.words,hl:g.title.hl??g.title.t+.8})}
      const F=mk(g.c,'flow','',`top:${g.top??440}px`);
      (g.items||[]).forEach(o=>{if(!C[o.type]){WARN.push(`unknown component ${o.type}`);return}(function w(x){if(Array.isArray(x))x.forEach(w);else if(x&&typeof x=='object')for(const k in x)/^t([A-Z].*)?$/.test(k)&&typeof x[k]=='number'?chk(x[k],`${o.type}.${k}`):w(x[k])})(o);C[o.type](mk(F,'it'),o)});
      const bot=(g.top??440)+F.offsetHeight;if(bot>1600)WARN.push(`segment ${i} (${g.start}-${g.end}): content reaches y=${Math.round(bot)}, keep it above 1600 so app buttons do not cover it`)}
  });
  tl.to({},{duration:.01},prev);wob=[...document.querySelectorAll('.wob')];
  await Promise.all([...document.images].filter(i=>i.getAttribute('src')).map(i=>i.decode().catch(()=>WARN.push('image missing: '+i.getAttribute('src')))));
  return {warnings:WARN,sfx:SFX,end:prev};
};
window.seek=async f=>{
  const t=f/FPS;tl.seek(t+1e-4,false);const G=P.segments,s=G.find(s=>t>=s.start-1e-6&&t<s.end-1e-6)||G[G.length-1];
  const u=t-s.start,k=s.start?Math.pow(1-Math.min(1,u/.55),3):0,dx=46*k;
  G.forEach(g=>g.el.style.visibility=g===s?'visible':'hidden');
  if(s.type=='talk'){const im=s.el.querySelector('.foot');im.src=`../frames_src/${String(f).padStart(6,'0')}.jpg`;im.style.transform=`translateX(${dx}px) scale(${1+.09*k})`;await im.decode()} // overscan > offset, so no edge shows
  else{s.el.querySelector('.bg').style.transform=`translateX(${dx}px) scale(${1+.09*k+.012*u})`;s.c.style.transform=`translateX(${dx*1.6}px)`}
  wob.forEach((e,i)=>e.style.rotate=(Math.sin(t*3.2+i)*5)+'deg');
};
