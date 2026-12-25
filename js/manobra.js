/* Simulação da manobra. As posições são calculadas em metros e desenhadas no mapa e no 3D. */
const criarManobra=A=>{
const {map,$,esc,por}=A,KX=111320*Math.cos(23.945*Math.PI/180),KY=110770,XZ=p=>[(p[1]+46.32)*KX,-(p[0]+23.95)*KY],LL=p=>[-23.95-p[1]/KY,-46.32+p[0]/KX];
const mix=(a,b,k)=>a+(b-a)*k,sua=k=>k*k*(3-2*k),lim=(v,a,b)=>Math.max(a,Math.min(b,v)),vira=(a,b,k)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return a+d*k};
const pose=(p,q,k)=>({x:mix(p.x,q.x,k),z:mix(p.z,q.z,k),a:vira(p.a,q.a,k)});
const AG=BASE.agua.map(r=>r.map(XZ)),dentro=(x,z,r)=>{let d=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])d=!d}return d},molhado=(x,z)=>{let d=false;for(const r of AG)if(dentro(x,z,r))d=!d;return d};
/* curva suave por pontos, medida em metros */
function caminho(P){const q=[];P.forEach((p,i)=>{if(i===P.length-1)return;const a=P[i-1]||p,b=P[i+1],c=P[i+2]||b,n=Math.ceil(Math.hypot(b[0]-p[0],b[1]-p[1])/25);for(let k=0;k<n;k++){const t=k/n,f=j=>.5*(2*p[j]+(b[j]-a[j])*t+(2*a[j]-5*p[j]+4*b[j]-c[j])*t*t+(3*p[j]-a[j]-3*b[j]+c[j])*t*t*t);q.push([f(0),f(1)])}});q.push(P[P.length-1]);
  const s=[0];for(let i=1;i<q.length;i++)s.push(s[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const len=s[s.length-1];
  const at=v=>{v=lim(v,0,len);let a=0,b=s.length-1;while(b-a>1){const m=(a+b)>>1;s[m]<=v?a=m:b=m}const k=(v-s[a])/(s[b]-s[a]||1);const j=Math.max(0,a-3),l=Math.min(q.length-1,b+3);return{x:mix(q[a][0],q[b][0],k),z:mix(q[a][1],q[b][1],k),a:Math.atan2(q[l][1]-q[j][1],q[l][0]-q[j][0])}};
  const perto=(x,z)=>{let m=[1e9,0];q.forEach((p,i)=>{const d=Math.hypot(p[0]-x,p[1]-z);if(d<m[0])m=[d,s[i]]});return m[1]};return{len,at,perto,q}}
let dest,sentido='entrada',F,R,P,tempo=0,total=0,vel=1,toca=false,aba='etapas',ativo=false,tres=false,cam='seguir',ult=0,fase=-1,quem='',marcas={};
try{marcas=JSON.parse(localStorage.getItem('porto-manobra'))||{}}catch{}

/* ---------- Geometria da manobra ---------- */
function preparar(){F=MANOBRA[sentido].map(f=>!dest.giro&&f.semGiro?{...f,...f.semGiro}:f);total=F.reduce((s,f)=>s+f.d,0);
  const pts=[...(dest.longe?[MANOBRA.panamax]:[]),...MANOBRA.acesso,...BASE.canal.slice(1)].map(XZ);R=caminho(pts);
  const t=por(dest.id),c=XZ([t.lat,t.lng]),sN=R.perto(...c),n=R.at(sN),D=Math.hypot(n.x-c[0],n.z-c[1]),ux=(n.x-c[0])/D,uz=(n.z-c[1])/D;let s=0;while(s<1200&&!molhado(c[0]+ux*s,c[1]+uz*s))s+=5;
  const g=dest.giro?Math.PI:0,o=s+dest.B/2+12,berco={x:c[0]+ux*o,z:c[1]+uz*o,a:n.a+g},lar=dest.giro?dest.L*.56+30:dest.B+70,bacia={x:c[0]+ux*(o+lar),z:c[1]+uz*(o+lar),a:n.a+g};
  const pr=por('prat'),pc=XZ([pr.lat,pr.lng]),sp=R.perto(...pc),pn=R.at(sp),pd=Math.hypot(pn.x-pc[0],pn.z-pc[1]);let w=0;while(w<pd&&!molhado(pc[0]+(pn.x-pc[0])/pd*w,pc[1]+(pn.z-pc[1])/pd*w))w+=5;w+=20;
  const b=XZ(MANOBRA.base),fu=XZ(MANOBRA.fundeio);P={berco,bacia,ux,uz,sBac:sN-(dest.giro?dest.L*.4:dest.L*.9),sF:R.perto(...XZ(MANOBRA.fortaleza)),sBase:R.perto(...b),base:b,sPrat:sp,casa:{x:pc[0]+(pn.x-pc[0])/pd*w,z:pc[1]+(pn.z-pc[1])/pd*w,a:pn.a+Math.PI},ini:{x:fu[0],z:fu[1],a:Math.atan2(pts[0][1]-fu[1],pts[0][0]-fu[0])}};
  tempo=0;fase=-1;linhas()}
const volta=p=>({...p,a:p.a+Math.PI});
function navio(i,k){const e=sua(k),{berco,bacia,ini,sBac,sF}=P;
  if(sentido==='entrada')return[()=>ini,()=>pose(ini,R.at(0),e),()=>R.at(mix(0,sF-250,k)),()=>R.at(mix(sF-250,sBac,k)),()=>{const p=pose(R.at(sBac),bacia,e);if(dest.giro)p.a=R.at(sBac).a-Math.PI*e+(bacia.a-Math.PI-R.at(sBac).a)*e;return p},()=>pose(bacia,berco,e),()=>berco,()=>berco][i]();
  return[()=>berco,()=>berco,()=>pose(berco,bacia,e),()=>{const q=volta(R.at(sBac));if(dest.giro)return pose(bacia,q,e);const p=pose(bacia,q,e);p.a=bacia.a-Math.PI*e+(q.a-Math.PI-bacia.a)*e;return p},()=>volta(R.at(mix(sBac,sF-250,k))),()=>volta(R.at(mix(sF-250,0,k))),()=>pose(volta(R.at(0)),volta(ini),e)][i]()}
/* posição dos rebocadores em relação ao navio. f amplia o desenho quando o mapa está distante */
function forma(m,n,f){const c=Math.cos(n.a),s=Math.sin(n.a),L=dest.L*f,B=dest.B*f,g=16*f,em=(u,v,a,cabo)=>({x:n.x+c*u-s*v,z:n.z+s*u+c*v,a,cabo:cabo&&[n.x+c*cabo[0]-s*cabo[1],n.z+s*cabo[0]+c*cabo[1]]}),fora=Math.sign(-s*P.ux+c*P.uz)||1;
  const T={comboio:[em(-L/2-48*f,0,n.a,[-L/2,0]),em(L/2+48*f,0,n.a,[L/2,0]),em(-L*.2,B/2+g,n.a),em(L*.2,-B/2-g,n.a)],
   giro:[em(-L*.4,-B/2-g,n.a+Math.PI/2),em(L*.4,B/2+g,n.a-Math.PI/2),em(-L/2-40*f,20*f,n.a+Math.PI/2,[-L/2,0]),em(L/2+40*f,-20*f,n.a-Math.PI/2,[L/2,0])],
   empurra:[-.36,.36,-.12,.12].map(u=>em(u*L,fora*(B/2+g),n.a-fora*Math.PI/2)),
   puxa:[-.36,.36,-.12,.12].map(u=>em(u*L,fora*(B/2+58*f),n.a+fora*Math.PI/2,[u*L,fora*B/2]))};return T[m].slice(0,dest.reb)}
const parado=j=>({x:P.base[0]+Math.cos(R.at(P.sBase).a)*(j-1.5)*42,z:P.base[1]+Math.sin(R.at(P.sBase).a)*(j-1.5)*42,a:R.at(P.sBase).a});
/* viagem pela rota, em fila, com chegada ou saída suave */
function viaja(j,s0,s1,k,de,ate){const ida=Math.sign(s1-s0)||1,p=R.at(mix(s0,s1,sua(k))-ida*j*60*(1-k)),q={x:p.x-Math.sin(p.a)*45,z:p.z+Math.cos(p.a)*45,a:p.a+(ida<0?Math.PI:0)};let r=q;if(de&&k<.18)r=pose(de,q,sua(k/.18));if(ate&&k>.72)r=pose(r,ate,sua((k-.72)/.28));return r}
function rebocadores(i,k,n,f){const js=[...Array(dest.reb).keys()],tr=(a,b)=>{const p=forma(a,n,f),q=forma(b,n,f),e=sua(lim(k/.25,0,1));return e===1?q:p.map((o,j)=>pose(o,q[j],e))},E=sentido==='entrada',sB=R.perto(P.berco.x,P.berco.z);
  if(E)return[()=>js.map(parado),()=>js.map(parado),()=>{const q=forma('comboio',n,f);return k>.985?q:js.map(j=>viaja(j,P.sBase,P.sF-250,k,parado(j),q[j]))},()=>forma('comboio',n,f),()=>tr('comboio',dest.giro?'giro':'empurra'),()=>tr(dest.giro?'giro':'empurra','empurra'),()=>forma('empurra',n,f),()=>{const q=forma('empurra',n,f);return js.map(j=>viaja(j,sB,P.sBase,k,q[j],parado(j)))}][i]();
  return[()=>{const q=forma('empurra',n,f);return js.map(j=>viaja(j,P.sBase,sB,k,parado(j),q[j]))},()=>forma('empurra',n,f),()=>tr('empurra','puxa'),()=>tr('puxa','giro'),()=>tr('giro','comboio'),()=>{const q=forma('comboio',n,f);return js.map(j=>viaja(j,P.sF-250,P.sBase,k,q[j],parado(j)))},()=>js.map(parado)][i]()}
function lancha(i,k,n,f){const casa=P.casa,ld={x:n.x-Math.sin(n.a)*(dest.B/2*f+12*f),z:n.z+Math.cos(n.a)*(dest.B/2*f+12*f),a:n.a},vem=()=>viaja(0,P.sPrat,0,lim(k/.8,0,1),casa,ld),vai=()=>viaja(0,0,P.sPrat,lim(k/.8,0,1),ld,casa);
  if(sentido==='entrada')return i===1?(k>=.8?ld:vem()):i===2?(k>=.8?casa:vai()):casa;return i===5?(k>=.8?ld:vem()):i===6?(k>=.8?casa:vai()):casa}
function estado(f=1){let i=0,t=tempo;while(i<F.length-1&&t>=F[i].d){t-=F[i].d;i++}const k=lim(t/F[i].d,0,1),n=navio(i,k),reb=rebocadores(i,k,n,f),E=sentido==='entrada',espias=[];
  if(E?i>=6:i<=1){const q=E&&i===6?sua(k):!E&&i===1?1-sua(k):1,c=Math.cos(n.a),s=Math.sin(n.a),L=dest.L*f;[[.5,.62],[.42,.26],[-.42,-.26],[-.5,-.62]].forEach((v,j)=>{if(q*4<=j)return;const m=Math.min(1,q*4-j),o=[n.x+c*v[0]*L,n.z+s*v[0]*L],h=(dest.B/2+22)*f,t=[n.x+c*v[1]*L-P.ux*h,n.z+s*v[1]*L-P.uz*h];espias.push([o,[mix(o[0],t[0],m),mix(o[1],t[1],m)]])})}
  return{i,k,n,reb,lan:lancha(i,k,n,f),espias,prat:E?i>1||(i===1&&k>.93):i<5||(i===5&&k<.93)}}

/* ---------- Desenho no mapa ---------- */
const g=L.layerGroup(),gr=L.layerGroup(),mpp=()=>156543*Math.cos(23.95*Math.PI/180)/2**map.getZoom();let des=null;
const casco=(p,C,B)=>{const c=Math.cos(p.a),s=Math.sin(p.a);return[[-.5,-.5],[.3,-.5],[.42,-.32],[.5,0],[.42,.32],[.3,.5],[-.5,.5]].map(q=>LL([p.x+c*q[0]*C-s*q[1]*B,p.z+s*q[0]*C+c*q[1]*B]))};
function linhas(){gr.clearLayers();des=null;g.clearLayers();const tr=(s0,s1)=>{const o=[];for(let s=Math.min(s0,s1);s<=Math.max(s0,s1);s+=60)o.push(LL([R.at(s).x,R.at(s).z]));return o},ds=(s0,s1,d)=>{const o=[];for(let s=Math.min(s0,s1);s<=Math.max(s0,s1);s+=60){const p=R.at(s);o.push(LL([p.x-Math.sin(p.a)*d,p.z+Math.cos(p.a)*d]))}return o},pt=o=>LL([o.x,o.z]),st=(c,w,d)=>({color:c,weight:w,dashArray:d,interactive:false,lineCap:'round'});
  const nv=[pt(P.ini),...tr(0,P.sBac),pt(P.bacia),pt(P.berco)];L.polyline(nv,st('#fff',7)).addTo(gr);L.polyline(nv,st('#1c86d8',4)).addTo(gr);
  L.polyline([...ds(P.sF-250,Math.max(P.sBac,P.sBase),55)],st('#ff9a3d',4,'2 9')).addTo(gr);L.polyline([...ds(0,P.sPrat,-70),pt(P.casa)],st('#ffe14d',4,'10 8')).addTo(gr);
  const no=(ll,t,c='')=>L.marker(ll,{interactive:false,keyboard:false,icon:L.divIcon({className:'pto '+c,html:`<i></i><b>${t}</b>`,iconSize:[14,14]})}).addTo(gr);
  no(pt(R.at(0)),dest.longe?'Embarque dos práticos, 1 milha ao sul da boia 1A':'Embarque do prático, boia 1A');no(pt(R.at(P.sF)),'Fortaleza da Barra');no(LL(P.base),'Base dos rebocadores','esq2');no(pt(P.casa),'Praticagem','esq2');no(pt(P.berco),'Berço');if(dest.giro)L.circle(pt(P.bacia),{radius:dest.L*.56,color:'#ff9a3d',weight:2,dashArray:'5 6',fillOpacity:.08,interactive:false}).addTo(gr)}
function desenhar(){const m=mpp(),f=Math.max(1,44*m/dest.L),h=Math.max(1,17*m/30),e=estado(f);
  if(!des){const p=(c,b)=>L.polygon([[0,0]],{color:b,weight:1.5,fillColor:c,fillOpacity:1,interactive:false});des={cb:L.polyline([],{color:'#ff9a3d',weight:2,interactive:false}).addTo(g),es:L.polyline([],{color:'#fff',weight:2,interactive:false}).addTo(g),n:p('#4db2ff','#08202b').addTo(g),r:e.reb.map(()=>p('#ff8a1f','#3a1c00').addTo(g)),l:p('#e02020','#fff').addTo(g)}}
  des.n.setLatLngs(casco(e.n,dest.L*f,dest.B*f*1.15));e.reb.forEach((r,j)=>des.r[j].setLatLngs(casco(r,30*h,12*h)));des.l.setLatLngs(casco(e.lan,14*h*1.15,6*h*1.15));
  des.cb.setLatLngs(e.reb.filter(r=>r.cabo).map(r=>[LL([r.x,r.z]),LL(r.cabo)]));des.es.setLatLngs(e.espias.map(l=>l.map(LL)));return e}
function enquadrar(e,ja){const perto=sentido==='entrada'?e.i>=4:e.i<=3,ini=sentido==='entrada'?e.i<2:e.i>4,z=perto?15.25:ini?13.25:14,b=e.i===(sentido==='entrada'?2:-1);
  const ll=LL([e.n.x,e.n.z]);let p=map.project(ll,z);if(A.movel())p=p.add([0,map.getSize().y*.24]);map.setView(map.unproject(p,z),z,{animate:!ja&&!A.calmo,duration:.8})}
let mexeu=0;map.on('dragstart zoomstart',e=>{if(ativo&&!tres&&e.type==='dragstart')mexeu=performance.now()});
function seguir(e){if(tres||performance.now()-mexeu<6000)return;const s=map.getSize(),p=map.latLngToContainerPoint(LL([e.n.x,e.n.z])),h=s.y*(A.movel()?.46:1);if(p.x<s.x*.2||p.x>s.x*.8||p.y<h*.22||p.y>h*.78){const d=A.movel()?s.y*.24:0;map.panBy([p.x-s.x/2,p.y-s.y/2+d],{animate:!A.calmo,duration:.6})}}

/* ---------- Relógio ---------- */
function quadro(t){if(!ativo)return;requestAnimationFrame(quadro);const dt=lim((t-ult)/1000,0,.05);ult=t;if(toca){tempo+=dt*vel;if(tempo>=total){tempo=total-.001;tocar(false)}}mostrar()}
function mostrar(){if(tres&&!A.Cena.pronto())return;const e=tres?estado(1):desenhar();if(tres)A.Cena.manobra({...e,dest},cam);else if(toca)seguir(e);
  if(document.activeElement!==$('mTempo'))$('mTempo').value=Math.round(tempo/total*1000);
  if(e.i!==fase){fase=e.i;$('mFase').textContent=`${e.i+1}. ${F[e.i].t}`;if(aba==='etapas')etapas();if(!tres)enquadrar(e)}}
function tocar(v){toca=v;if(v&&tempo>=total-.01){tempo=0;fase=-1}$('mToca').innerHTML=`<i class="bi bi-${v?'pause':'play'}-fill"></i>`;$('mToca').setAttribute('aria-label',v?'Pausar manobra':'Continuar manobra')}
function irFase(i){i=lim(i,0,F.length-1);tempo=F.slice(0,i).reduce((s,f)=>s+f.d,0)+.01;fase=-1;mexeu=0;mostrar()}

/* ---------- Painel ---------- */
function painel(){$('ficha').innerHTML=`<div class="capa capaMan"><div class="linha"><i class="bi bi-life-preserver"></i>Manobra de navio<button class="btn-close btn-close-white" id="fechar" aria-label="Encerrar manobra"></button></div><h2>${sentido==='entrada'?'Entrada e atracação':'Desatracação e saída'}</h2><p>${esc(por(dest.id).nome)}</p></div>
  <div class="miolo pt-3"><div class="btn-group w-100 mb-2" role="group" aria-label="Sentido da manobra"><input type="radio" class="btn-check" name="mSent" id="mEnt" value="entrada"${sentido==='entrada'?' checked':''}><label class="btn btn-outline-secondary" for="mEnt">Entrada</label><input type="radio" class="btn-check" name="mSent" id="mSai" value="saida"${sentido==='saida'?' checked':''}><label class="btn btn-outline-secondary" for="mSai">Saída</label></div>
  <label class="form-label" for="mDest">Navio e destino</label><select id="mDest" class="form-select">${MANOBRA.destinos.map(d=>`<option value="${d.id}"${d===dest?' selected':''}>${esc(d.rotulo)}</option>`).join('')}</select><p class="mt-2 mb-3">${esc(dest.regra)}</p>
  <ul class="nav nav-underline mb-3" role="tablist">${[['etapas','Etapas'],['equip','Equipamentos'],['check','Checklist'],['docs','Documentos']].map(a=>`<li class="nav-item"><button class="nav-link${aba===a[0]?' active':''}" role="tab" aria-selected="${aba===a[0]}" data-aba="${a[0]}">${a[1]}</button></li>`).join('')}</ul><div id="mCorpo"></div></div>`;
  $('ficha').hidden=false;document.body.classList.add('com-ficha');$('fechar').onclick=A.fechar;
  document.querySelectorAll('[name=mSent]').forEach(r=>r.onchange=()=>{sentido=r.value;novo()});$('mDest').onchange=e=>{dest=MANOBRA.destinos.find(d=>d.id===e.target.value);novo()};
  $('ficha').querySelectorAll('[data-aba]').forEach(b=>b.onclick=()=>{aba=b.dataset.aba;$('ficha').querySelectorAll('[data-aba]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-selected',x===b)});corpo()});corpo()}
const corpo=()=>aba==='etapas'?etapas():aba==='equip'?equip():aba==='docs'?docs():check();
function etapas(){if(!$('mCorpo'))return;$('mCorpo').innerHTML=`<div class="legRota"><span><i style="background:#1c86d8"></i>Navio</span><span><i style="background:#ff8a1f"></i>Rebocadores</span><span><i style="background:#ffd800"></i>Lancha do prático</span></div><ol class="etp">${F.map((f,i)=>`<li${i===fase?' class="on"':''}><button data-f="${i}"><b>${i+1}</b>${esc(f.t)}</button>${i===fase?`<div><p>${esc(f.txt)}</p><dl class="dados"><dt>Quem atua</dt><dd>${f.quem.map(esc).join(', ')}</dd><dt>Equipamentos</dt><dd>${f.eq.map(esc).join(', ')}</dd><dt>Regra</dt><dd>${esc(f.lim)}</dd></dl><p class="radio"><i class="bi bi-broadcast-pin"></i><span>“${esc(f.radio)}”<small>Exemplo de comunicação</small></span></p></div>`:''}</li>`).join('')}</ol>`;
  $('mCorpo').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>irFase(+b.dataset.f));const on=$('mCorpo').querySelector('.on');if(on&&fase>0){const c=$('ficha'),y=on.offsetTop-150;if(y<c.scrollTop||y>c.scrollTop+c.clientHeight-260)c.scrollTo({top:y,behavior:A.calmo?'auto':'smooth'})}}
function equip(){$('mCorpo').innerHTML=MANOBRA.equipamentos.map(e=>`<div class="eqp"><i class="bi bi-${e[0]}"></i><div><b>${esc(e[1])}</b><p>${esc(e[2])}</p></div></div>`).join('')}
function check(){const C=MANOBRA.checklist,rs=[...new Set(C.map(c=>c[1]))],v=C.map((c,i)=>({c,i})).filter(o=>!quem||o.c[1]===quem),ok=v.filter(o=>marcas[o.i]).length;let gr='';
  $('mCorpo').innerHTML=`<label class="form-label" for="mQuem">Responsável</label><select id="mQuem" class="form-select mb-3"><option value="">Todos</option>${rs.map(r=>`<option${r===quem?' selected':''}>${r}</option>`).join('')}</select>
  <div class="d-flex justify-content-between"><b id="mCont">${ok} de ${v.length} itens</b><button class="btn btn-link btn-sm p-0" id="mZera">Desmarcar</button></div><div class="progress my-2" style="height:8px"><div class="progress-bar" id="mProg" style="width:${ok/v.length*100}%"></div></div>
  ${v.map(o=>{const [m,r,t,n,d]=o.c,h=m!==gr?`<h3>${m}</h3>`:'';gr=m;return`${h}<div class="chk"><input class="form-check-input" type="checkbox" id="ck${o.i}" data-c="${o.i}"${marcas[o.i]?' checked':''}><label for="ck${o.i}">${esc(t)}</label><p>${r}. <a href="${NORMAS[n][1]}" target="_blank" rel="noopener">${NORMAS[n][0]}, ${d}</a></p></div>`}).join('')}
  <button class="btn btn-destaque w-100 mt-3" id="mCopia">Copiar checklist</button><p class="mt-3">Material didático. Os itens resumem as normas e não substituem o texto oficial. A tabela da Portaria 155/2026 foi consultada em um guia de escala.</p>`;
  $('mQuem').onchange=e=>{quem=e.target.value;check()};$('mZera').onclick=()=>{v.forEach(o=>delete marcas[o.i]);guarda();check()};
  $('mCorpo').querySelectorAll('[data-c]').forEach(x=>x.onchange=()=>{x.checked?marcas[x.dataset.c]=1:delete marcas[x.dataset.c];guarda();const q=v.filter(o=>marcas[o.i]).length;$('mCont').textContent=`${q} de ${v.length} itens`;$('mProg').style.width=q/v.length*100+'%'});
  $('mCopia').onclick=async()=>{let g='';const x='CHECKLIST DE MANOBRA, PORTO DE SANTOS\n'+v.map(o=>{const [m,r,t,n,d]=o.c,h=m!==g?`\n${m.toUpperCase()}\n`:'';g=m;return`${h}[${marcas[o.i]?'x':' '}] ${t} (${r}; ${NORMAS[n][0]}, ${d})`}).join('\n');try{await navigator.clipboard.writeText(x);$('mCopia').textContent='Copiado'}catch{$('mCopia').textContent='Não foi possível copiar'}}}
function docs(){const nome='documentacao-do-pratico.pdf',lk=(n,t)=>`<a href="${NORMAS[n][1]}" target="_blank" rel="noopener">${esc(t)}</a>`;
  $('mCorpo').innerHTML=`<p>O PDF reúne documentos, procedimento, checklist e duas fichas para exercício.</p><a class="btn btn-destaque w-100" id="mPdf" href="${PRATICO.pdf}" download="${nome}" target="_blank"><i class="bi bi-file-earmark-arrow-down me-2"></i>Baixar PDF do prático</a><p class="mt-2 mb-0" id="mPdfAviso" role="status"></p>
  <h3>Documentos usados</h3>${PRATICO.documentos.map(d=>`<div class="chk doc"><b>${esc(d[0])}</b><span>${esc(d[1])}</span><p>${lk(d[2],NORMAS[d[2]][0]+(d[3]?', '+d[3]:''))}</p></div>`).join('')}
  <h3>Textos oficiais</h3><ul class="ps-3">${PRATICO.oficiais.map(o=>`<li class="py-1">${lk(o[1],o[0])}</li>`).join('')}</ul><p>Material didático, que não substitui o texto oficial.</p>`;
  /* no site próprio o link baixa direto; dentro do Claude o arquivo é salvo pelo recurso de downloads */
  $('mPdf').onclick=async ev=>{if(!window.claude?.use)return;ev.preventDefault();const av=t=>{if($('mPdfAviso'))$('mPdfAviso').textContent=t};av('Preparando o PDF…');
    try{const d=await claude.use('downloads');if(!d){av('O download não está disponível nesta visualização.');return}const r=await fetch(PRATICO.pdf);if(!r.ok)throw 0;await d.save({filename:nome,data:await r.blob()});av('PDF salvo.')}catch{av('O PDF não foi salvo. Tente de novo.')}}}
const guarda=()=>{try{localStorage.setItem('porto-manobra',JSON.stringify(marcas))}catch{}};
function novo(){preparar();painel();tocar(!A.calmo);mostrar()}

/* ---------- Controles ---------- */
$('mToca').onclick=()=>tocar(!toca);$('mAnt').onclick=()=>irFase(fase-1);$('mProx').onclick=()=>irFase(fase+1);$('mTempo').oninput=e=>{tocar(false);mexeu=0;tempo=e.target.value/1000*(total-.01);mostrar()};
$('mVel').onclick=()=>{vel=vel===1?2:vel===2?4:1;$('mVel').textContent=vel+'x'};$('m3d').onclick=()=>{tres=!tres;A.trocar()};$('mCam').onchange=e=>{cam=e.target.value;A.Cena.manobraCam()};
dest=MANOBRA.destinos[0];
return{tres:()=>tres,ativo:()=>ativo,abrir(){const era=ativo;ativo=true;if(!R)preparar();if(!era){tocar(!A.calmo);painel()}fase=-1;$('m3d').innerHTML=tres?'<i class="bi bi-map"></i>Mapa':'<i class="bi bi-badge-3d"></i>3D';$('mCam').hidden=!tres;if(!tres){gr.addTo(map);g.addTo(map);enquadrar(desenhar(),true)}else{gr.remove();g.remove();A.Cena.manobraCam()}ult=performance.now();if(!era)requestAnimationFrame(quadro);mostrar()},
  sair(){ativo=false;gr.remove();g.remove();if(A.Cena.pronto())A.Cena.manobra(null)}}};
