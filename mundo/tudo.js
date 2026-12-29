// pesquisa, parede ou lista, e dois andares de cartazes por tema até pedir mais
(()=>{'use strict';const $=(q,r=document)=>r.querySelector(q),T=(q,r=document)=>[...r.querySelectorAll(q)],lim=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const q=$('#q'),r=$('#r'),B=$('.busca'),M=$('.modo'),guarda=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{}};
const TE=T('.tema').map(s=>{const o={s,p:s.closest('.porta'),L:T('.it',s).map(e=>({e,q:e.dataset.q,d:$('.dentro',e),D:T('.dentro>li',e)})),m:$('.mais',s),n:$('h3 small',s),a:$(`.mapa a[href="#${s.id}"]`),todo:false};o.m.onclick=()=>{o.todo=!o.todo;ve();if(!o.todo)s.scrollIntoView()};return o});
const lista=()=>document.body.classList.contains('lista');let P=[];
const ve=()=>{P=lim(q.value).split(/[^a-z0-9]+/).filter(Boolean);let c=[0,0];const cabe=x=>{const g=getComputedStyle($('.its',x.s)).gridTemplateColumns.split(' ').length;return lista()?8:g<3?4:g*2};
for(const x of TE){x.s.hidden=x.p.hidden=false}
for(const x of TE){let n=0;const max=P.length||x.todo?1/0:cabe(x);for(const i of x.L){let ok=true;if(P.length){const f=i.D.map(d=>P.every(p=>d.dataset.q.includes(p))),eu=P.every(p=>i.q.includes(p));ok=eu||f.some(Boolean);i.D.forEach((d,k)=>d.hidden=!f[k]);if(i.d)i.d.hidden=!f.some(Boolean)}else if(i.d)i.d.hidden=true;if(ok)n++;i.e.hidden=!ok||n>max}
x.s.hidden=!n;x.n.textContent=n;if(x.a){$('small',x.a).textContent=n;x.a.classList.toggle('zero',!n)}c[x.p.id==='analises'?1:0]+=n;const cb=cabe(x);x.m.hidden=!!P.length||x.L.length<=cb;x.m.textContent=x.todo?'Mostrar menos':`Mostrar os ${x.L.length}`}
T('.porta').forEach(p=>p.hidden=!T('.tema',p).some(s=>!s.hidden));
document.body.classList.toggle('busca-on',!!P.length);r.hidden=!P.length;$('#fr').hidden=!!P.length;if(P.length){const t=[c[0]?`${c[0]} na biblioteca`:'',c[1]?`${c[1]} em análises`:''].filter(Boolean).join(' e ');r.textContent=t?t+'.':`Nada com “${q.value.trim()}”.`;const b=document.createElement('button');b.type='button';b.textContent='Limpar a pesquisa';b.onclick=()=>{q.value='';ve();q.focus()};r.append(b)}};
const modo=m=>{document.body.classList.toggle('lista',m==='lista');T('button',M).forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));guarda('tudo-modo',m);ve()};
B.hidden=M.hidden=false;T('button',M).forEach(b=>b.onclick=()=>modo(b.dataset.m));
const end=()=>{const u=new URL(location);q.value.trim()?u.searchParams.set('q',q.value.trim()):u.searchParams.delete('q');try{history.replaceState(null,'',u)}catch{}};
q.oninput=()=>{ve();end();if(P.length&&scrollY>200)scrollTo(0,0)};
B.onsubmit=ev=>{ev.preventDefault();if(!P.length)return;const i=TE.flatMap(x=>x.L).find(i=>!i.e.hidden);if(!i)return;const d=!P.every(p=>i.q.includes(p))&&i.D.map(d=>!d.hidden&&$('a',d)).find(Boolean);(d||$('.g',i.e)).click()};
addEventListener('keydown',ev=>{if(ev.key==='/'&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){ev.preventDefault();q.focus();q.select()}else if(ev.key==='Escape'&&document.activeElement===q&&q.value){ev.preventDefault();q.value='';ve();end()}});
let w=innerWidth;addEventListener('resize',()=>{if(innerWidth!==w){w=innerWidth;ve()}});
let pede=0;const onde=()=>{pede=0;const y=($('.topo').offsetHeight||0)+90;let k=null;for(const x of TE)if(!x.s.hidden&&x.s.getBoundingClientRect().top<y)k=x;if(innerHeight+scrollY>=document.documentElement.scrollHeight-4&&scrollY>40)k=TE.filter(x=>!x.s.hidden).pop();for(const x of TE)if(x.a)x.a.classList.toggle('aqui',x===(k||TE[0]))};addEventListener('scroll',()=>{pede||(pede=requestAnimationFrame(onde))},{passive:true});
const u=new URLSearchParams(location.search).get('q');if(u)q.value=u;modo(guarda('tudo-modo')==='lista'?'lista':'parede');onde();if(location.hash)$(location.hash)?.scrollIntoView();
})();
