/* Cena 3D do porto. Usa a mesma base do mapa; volumes e equipamentos são ilustrativos. */
const Cena=(()=>{
const KX=111320*Math.cos(23.945*Math.PI/180),KY=110770,XZ=(la,lo)=>[(lo+46.32)*KX,-(la+23.95)*KY];
let T,ren,cen,cam,orb,sol,ceu,pins={},alvo={},obj={},modo='aerea',ids=new Set(),selId=null,ligado=false,ult=0,voo=null,rota,comp=0,u=0,andando=true,altura=260,lado='D',yaw=0,pitch=0,ctx,navios=[],sujo=true,reduz=matchMedia('(prefers-reduced-motion:reduce)').matches;
const script=s=>new Promise((ok,no)=>{const e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=no;document.head.append(e)});
let sem=9;const rnd=()=>(sem=(sem*16807)%2147483647)/2147483647;
const dentro=(x,z,r)=>{let d=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])d=!d}return d};
let AG,molhado;

/* ---------- Formas ---------- */
function forma(aneis){const S=[];const n=aneis.map((r,i)=>aneis.filter((q,j)=>j!==i&&dentro(r[0][0],r[0][1],q)).length);
  const mk=(r,C)=>{const s=new C();r.forEach((p,i)=>i?s.lineTo(p[0],-p[1]):s.moveTo(p[0],-p[1]));return s};
  aneis.forEach((r,i)=>{if(n[i]%2===0){const s=mk(r,T.Shape);aneis.forEach((q,j)=>{if(n[j]===n[i]+1&&dentro(q[0][0],q[0][1],r))s.holes.push(mk(q,T.Path))});S.push(s)}});return S}
const plano=(aneis,y,mat,h=0)=>{const g=h?new T.ExtrudeGeometry(forma(aneis),{depth:h,bevelEnabled:false}):new T.ShapeGeometry(forma(aneis));g.rotateX(-Math.PI/2);const m=new T.Mesh(g,mat);m.position.y=y;cen.add(m);return m};
const mat=(c,o={})=>new T.MeshLambertMaterial({color:c,...o});
let lotes={},sufixo='';const parados={},GEO={};
/* junta milhares de volumes em poucas malhas */
function por(tipo,x,y,z,sx,sy,sz,r,cor){(lotes[tipo+sufixo]??=[]).push([x,y,z,sx,sy,sz,r,cor])}
function telhado(){const s=new T.Shape();s.moveTo(-.5,0);s.lineTo(-.5,.62);s.lineTo(0,1);s.lineTo(.5,.62);s.lineTo(.5,0);const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);g.rotateY(Math.PI/2);return g}
function casco(){const s=new T.Shape();s.moveTo(-.5,-.42);s.quadraticCurveTo(-.5,-.5,-.44,-.5);s.lineTo(.32,-.5);s.quadraticCurveTo(.45,-.34,.5,0);s.quadraticCurveTo(.45,.34,.32,.5);s.lineTo(-.44,.5);s.quadraticCurveTo(-.5,.5,-.5,.42);const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.rotateX(-Math.PI/2);return g}
function fechar(dest=cen){if(!GEO.caixa)Object.assign(GEO,{caixa:new T.BoxGeometry(1,1,1).translate(0,.5,0),galpao:telhado(),tanque:new T.CylinderGeometry(.5,.5,1,18).translate(0,.5,0),cone:new T.ConeGeometry(.5,1,18).translate(0,.5,0),casco:casco()});const G=GEO;
  const M=new T.Matrix4,Q=new T.Quaternion,E=new T.Vector3(0,1,0),c=new T.Color;
  for(const k in lotes){const L=lotes[k],[tp,dono]=k.split('|'),m=new T.InstancedMesh(G[tp],mat(0xffffff),L.length);L.forEach((v,i)=>{M.compose(new T.Vector3(v[0],v[1],v[2]),Q.setFromAxisAngle(E,v[6]),new T.Vector3(v[3],v[4],v[5]));m.setMatrixAt(i,M);m.setColorAt(i,c.set(v[7]))});m.frustumCulled=false;dest.add(m);if(dono)(parados[dono]??=[]).push(m)}lotes={}}

/* ---------- Terminais ---------- */
const CONT=['#c8401b','#1d5fa8','#e8e3d6','#2e7d58','#d99a2b','#7c8a90','#8e2f3c'];
function eixo(r){let mx=0,mz=0,a=0,b=0,c=0;r.forEach(p=>{mx+=p[0];mz+=p[1]});mx/=r.length;mz/=r.length;r.forEach(p=>{const x=p[0]-mx,z=p[1]-mz;a+=x*x;b+=z*z;c+=x*z});return .5*Math.atan2(2*c,a-b)}
/* distribui peças w x d dentro do polígono, alinhadas ao eixo dele */
function encher(r,w,d,gw,gd,fn,max=1e4){const a=eixo(r),co=Math.cos(a),si=Math.sin(a),R=r.map(p=>[p[0]*co+p[1]*si,-p[0]*si+p[1]*co]);const xs=R.map(p=>p[0]),zs=R.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);let n=0;
  const nx=Math.max(1,Math.floor((x1-x0-4+gw)/(w+gw))),nz=Math.max(1,Math.floor((z1-z0-4+gd)/(d+gd))),ox=(x0+x1)/2-(nx*(w+gw)-gw)/2+w/2,oz=(z0+z1)/2-(nz*(d+gd)-gd)/2+d/2;
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=ox+i*(w+gw),z=oz+j*(d+gd);if([[0,0],[.45,.45],[-.45,.45],[.45,-.45],[-.45,-.45]].every(q=>dentro(x+q[0]*w,z+q[1]*d,R))&&n<max){fn(x*co-z*si,x*si+z*co,-a,i,j);n++}}return n}
function equipar(t,r,area){const Y=4,cor=t.carga;
  const galpoes=(c1,c2)=>{for(const[w,d,h]of[[120,40,24],[80,30,20],[48,20,14],[28,14,10]])if(encher(r,w,d,12,12,(x,z,a,i,j)=>por('galpao',x,Y,z,w,h,d,a,(i+j)%2?c1:c2)))break};
  if(t.id==='tgrao'){if(encher(r,15,15,3,3,(x,z,a)=>{por('tanque',x,Y,z,15,30,15,a,'#dfe3e0');por('cone',x,Y+30,z,15,5,15,a,'#b9c2c2')})<4)galpoes('#dfe3e0','#c9cfcc')}
  else if(cor==='con')encher(r,12.6,12.4,1.2,15,(x,z,a)=>{const n=Math.floor(rnd()*6);for(let k=0;k*2<n&&k<2;k++)por('caixa',x,Y+k*7.8,z,12.2,Math.min(7.8,(n-k*2)*2.6),12.2,a,CONT[Math.floor(rnd()*7)])});
  else if(cor==='liq'){const g=area>1.5e5;encher(r,g?44:21,g?44:21,g?16:6,g?16:6,(x,z,a)=>{const e=(g?40:19)*(.75+rnd()*.25);por('tanque',x,Y,z,e,g?17:15,e,a,rnd()<.2?'#d5c9a4':'#f1f2ee')})}
  else if(cor==='vei')encher(r,5,2.3,3.6,4.2,(x,z,a,i,j)=>{if(j%6)por('caixa',x,Y,z,4.6,1.7,2,a,['#f4f4f2','#22282b','#8c979b','#a92b2b','#2b4f86'][Math.floor(rnd()*5)])});
  else if(cor==='pas')encher(r,130,38,10,10,(x,z,a)=>{por('caixa',x,Y,z,130,13,38,a,'#e9f1f1');por('caixa',x,Y+13,z,134,2,42,a,'#2b9aa0')},1)||galpoes('#e9f1f1','#2b9aa0');
  else if(cor==='min')galpoes('#8d8375','#a59a88');else if(cor==='cel')galpoes('#f2f3f0','#dde5e1');else if(cor==='apo')galpoes('#5f7f8c','#7f98a2');
  else galpoes('#6f6a60','#8b8578')}
function navio(x,z,a,tipo,y=1.4){const L={pas:290,con:300,vei:200,apo:90}[tipo]||225,B=tipo==='apo'?18:L/6.8,H=tipo==='apo'?6:13,c={liq:'#8d2f2a',con:'#1f3f63',pas:'#f7f8f8',vei:'#e4e8ea',cel:'#3b5d4a',apo:'#d9822b'}[tipo]||'#2d3a40',p=(k,dx,dy,w,h,d,cr)=>por(k,x+dx*Math.cos(a),y+dy,z-dx*Math.sin(a),w,h,d,a,cr);
  p('casco',0,0,L,H,B,c);
  if(tipo==='pas'){for(let i=0;i<5;i++)p('caixa',-8-i*4,H+i*5,L*.78-i*20,4.6,B*.9-i*1.5,i%2?'#cfe0e6':'#ffffff');p('caixa',-70,H+25,14,12,10,'#1f6f86')}
  else if(tipo==='vei'){p('caixa',-6,H,L*.86,18,B*.98,'#e4e8ea');p('caixa',70,H+18,16,5,B*.8,'#ffffff')}
  else{p('caixa',-L*.4,H,L*.07,20,B*.8,'#f3f4f2');p('caixa',-L*.44,H+20,7,7,7,'#c8401b');
    if(tipo==='con')for(let i=0;i<14;i++)for(let j=0;j<2;j++)p('caixa',-L*.33+i*L*.055,H+j*7,L*.05,7,B*.92,CONT[(i*3+j*2)%7]);
    else if(tipo==='liq'){p('caixa',L*.05,H,L*.72,1.6,2.5,'#d8d2c0');p('caixa',L*.02,H,3,4,B*.8,'#d8d2c0')}
    else if(tipo!=='apo')for(let i=0;i<6;i++)p('caixa',-L*.27+i*L*.12,H,L*.09,2.4,B*.6,'#8a6f4a')}}
/* portêiner: a lança aponta para a água */
function guindaste(x,z,a,cor){const p=(dx,dy,dz,w,h,d)=>por('caixa',x+dx*Math.cos(a)+dz*Math.sin(a),3.6+dy,z-dx*Math.sin(a)+dz*Math.cos(a),w,h,d,a,cor);
  for(const dx of[-9,9])for(const dz of[-12,12])p(dx,0,dz,2,42,2);p(0,40,0,22,3,28);p(0,43,-14,5,3,92);p(0,43,0,2.4,22,2.4);p(0,20,12,20,2,2);p(0,20,-12,20,2,2)}

function montarTerminais(){const SEM=new Set(['transbrasa','marimex','local','deic','hidro','teag','a26','a24','a30','nst','s39','termares','cesari','tes','saipem']);const vistos=[];
  const can=BASE.canal.map(p=>XZ(...p));
  TERMINAIS.forEach(t=>{const c=XZ(t.lat,t.lng),q=perto(c),cor=ctx.cor(t.carga);let polys=t.contorno.map(p=>p.map(v=>XZ(...v))),centro=c;
    const dx=q.p[0]-c[0],dz=q.p[1]-c[1],D=Math.hypot(dx,dz)||1,ux=dx/D,uz=dz/D,tg=q.a;
    if(!polys.length&&t.id!=='trsp'){const g=['tiplam','tmpc','dpw'].includes(t.id),W=t.tipo==='ser'?46:t.tipo==='ret'?150:g?520:190,P=t.tipo==='ser'?26:t.tipo==='ret'?100:g?230:62,rec=t.tipo==='tup'?P/2+25:0,cx=c[0]-ux*rec,cz=c[1]-uz*rec;centro=[cx,cz];const ca=Math.cos(tg),sa=Math.sin(tg);polys=[[[-1,-1],[1,-1],[1,1],[-1,1]].map(k=>[cx+k[0]*W/2*ca-k[1]*P/2*sa,cz+k[0]*W/2*sa+k[1]*P/2*ca])]}
    const m=mat(cor,{transparent:true,opacity:.55});polys.forEach(r=>{plano([r],0,m,4);let A=0;r.forEach((p,i)=>{const n=r[(i+1)%r.length];A+=p[0]*n[1]-n[0]*p[1]});equipar(t,r,Math.abs(A)/2)});
    obj[t.id]=m;alvo[t.id]={c:centro,q,u:[ux,uz]};
    let s=0;while(s<1100&&!molhado(centro[0]+ux*s,centro[1]+uz*s))s+=8;alvo[t.id].s=s;
    if(t.tipo!=='ret'&&t.tipo!=='ser'&&!SEM.has(t.id)){
      if(s<1100||t.id==='trsp'){const nx=t.id==='trsp'?c[0]:centro[0]+ux*(s+34),nz=t.id==='trsp'?c[1]:centro[1]+uz*(s+34);
        if(!vistos.some(v=>Math.hypot(v[0]-nx,v[1]-nz)<290)){vistos.push([nx,nz]);if(['btp','trans','adm'].includes(t.id))sufixo='|'+t.id;navio(nx,nz,-tg,t.carga);sufixo=''}
        const ng=t.id==='btp'?6:t.id==='tecon'?7:t.id==='dpw'?5:['eco','veg'].includes(t.id)||t.carga==='veg'?2:0;
        for(let i=0;i<ng;i++){const k=(i-(ng-1)/2)*(t.carga==='con'?95:70),gx=centro[0]+ux*(s-22)+Math.cos(tg)*k,gz=centro[1]+uz*(s-22)+Math.sin(tg)*k;let e=0;while(e<120&&!molhado(gx+ux*e,gz+uz*e))e+=6;if(e<120)guindaste(gx+ux*(e-16),gz+uz*(e-16),Math.atan2(-ux,-uz),t.carga==='con'?'#2f6fb0':'#c79a2e')}}}
  })}

/* ---------- Rota do canal ---------- */
let AM=[];
function perto(c){let m=null;AM.forEach(s=>{const d=Math.hypot(s.p[0]-c[0],s.p[1]-c[1]);if(!m||d<m.d)m={...s,d}});return m}
function amostrar(){rota=new T.CatmullRomCurve3(BASE.canal.map(p=>{const[x,z]=XZ(...p);return new T.Vector3(x,0,z)}));comp=rota.getLength();for(let i=0;i<=300;i++){const p=rota.getPointAt(i/300),d=rota.getTangentAt(i/300);AM.push({p:[p.x,p.z],u:i/300,a:Math.atan2(d.z,d.x)})}}

/* ---------- Montagem ---------- */
function ondas(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#1c7389';g.fillRect(0,0,256,256);for(let i=0;i<150;i++){const x=rnd()*256,y=rnd()*256,w=14+rnd()*34;g.strokeStyle=rnd()<.5?'rgba(255,255,255,.09)':'rgba(0,30,45,.12)';g.lineWidth=1+rnd()*2;for(const o of[0,-256]){g.beginPath();g.moveTo(x+o,y);g.quadraticCurveTo(x+o+w/2,y-5,x+o+w,y);g.stroke()}}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/210,1/210);t.anisotropy=8;return t}
async function montar(c){ctx=c;
  await script('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js');await script('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js');
  T=THREE;ren=new T.WebGLRenderer({canvas:c.tela,antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,1.75));
  cen=new T.Scene();cam=new T.PerspectiveCamera(50,1,4,60000);ceu=new T.HemisphereLight(0xffffff,0x8a8672,.75);sol=new T.DirectionalLight(0xffffff,.75);cen.add(ceu,sol);
  orb=new T.OrbitControls(cam,c.tela);orb.enableDamping=true;orb.dampingFactor=.09;orb.maxPolarAngle=1.5;orb.minDistance=120;orb.maxDistance=16000;orb.addEventListener('change',()=>sujo=true);
  const conv=a=>a.map(r=>r.map(p=>XZ(...p)));AG=conv(BASE.agua);const extra=[BASE.esquematico,BASE.mar].map(r=>r.map(p=>XZ(...p)));
  molhado=(x,z)=>{let d=false;for(const r of AG)if(dentro(x,z,r))d=!d;return d||extra.some(r=>dentro(x,z,r))};
  const chao=new T.Mesh(new T.PlaneGeometry(90000,90000),mat('#b3b893'));chao.rotation.x=-Math.PI/2;chao.position.y=-2.5;cen.add(chao);
  const agua=mat('#ffffff',{map:ondas()});extra.forEach((r,i)=>plano([r],-.6-i*.5,agua));plano(AG,.6,agua);plano(conv(BASE.porto),0,mat('#c9c3b2'),3);
  BASE.morros.forEach(m=>{const[x,z]=XZ(m[0],m[1]),g=new T.Mesh(new T.IcosahedronGeometry(1,3),mat('#4f7a45',{flatShading:true}));g.scale.set(m[2],m[3],m[2]*.8);g.position.set(x,-4,z);cen.add(g)});
  BASE.cidade.forEach(p=>{const[x,z]=XZ(p[0],p[1]);por('caixa',x,-2,z,34+rnd()*24,p[2]+2,30+rnd()*20,.72,['#ddd6c8','#cfc9bd','#e8e2d6','#c4b8a6'][Math.floor(rnd()*4)])});
  amostrar();montarTerminais();fechar();
  /* navio em trânsito */
  {const g=new T.Group(),b=(w,h,d,x,y,c)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y+h/2,0);g.add(m)};const h=new T.Mesh(casco(),mat('#7a2f2a'));h.scale.set(240,13,34);g.add(h);b(16,20,26,-95,13,'#f3f4f2');for(let i=0;i<11;i++)b(13,10,30,-72+i*15,13,CONT[i%7]);g.position.y=1.2;cen.add(g);navios.push(g)}
  c.pins.innerHTML='';TERMINAIS.forEach(t=>{const b=document.createElement('button');b.className='p3';b.innerHTML=`<b></b>${c.pino(t.carga)}`;b.firstChild.textContent=t.nome.split(/ – | \(/)[0];b.setAttribute('aria-label',t.nome);b.onclick=()=>c.abrir(t.id);c.pins.append(b);pins[t.id]=b});
  olhar();luz('dia');new ResizeObserver(tamanho).observe(c.tela.parentElement);tamanho()}
function tamanho(){const e=ctx.tela.parentElement,w=e.clientWidth,h=e.clientHeight;if(!w||!h)return;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();sujo=true}
/* arrastar para olhar em volta nas visões de percurso */
function olhar(){let a=null;const t=ctx.tela;t.addEventListener('pointerdown',e=>{if(percurso()){a=[e.clientX,e.clientY];t.setPointerCapture(e.pointerId)}});t.addEventListener('pointermove',e=>{if(!a)return;yaw+=(e.clientX-a[0])*.004;pitch=Math.max(-.7,Math.min(.7,pitch+(e.clientY-a[1])*.003));a=[e.clientX,e.clientY];sujo=true});for(const n of['pointerup','pointercancel'])t.addEventListener(n,()=>a=null)}
const percurso=()=>['drone','lateral','barco'].includes(modo);
function luz(v){const L={dia:['#a9d3e6',.62,.55,'#ffffff',[3000,6000,2500]],tarde:['#efb58a',.42,.7,'#ffc48a',[-7000,2200,1500]],noite:['#0b1c2b',.22,.16,'#9fc0ff',[2000,5000,-3000]]}[v];cen.background=new T.Color(L[0]);cen.fog=new T.Fog(L[0],4500,26000);ceu.intensity=L[1];sol.intensity=L[2];sol.color.set(L[3]);sol.position.set(...L[4]);sujo=true}

/* ---------- Câmeras ---------- */
function voarPara(p,q){if(reduz){cam.position.copy(p);orb.target.copy(q);voo=null}else voo={p0:cam.position.clone(),q0:orb.target.clone(),p,q,t:0};sujo=true}
function posicao(){const p=rota.getPointAt(u),d=rota.getTangentAt(u),n=new T.Vector3(-d.z,0,d.x);/* n aponta para a margem direita de quem entra pela barra? resolvido em ladoDir */
  let o,v;if(modo==='drone'){o=p.clone().addScaledVector(d,-altura*.9);o.y=altura;v=p.clone().addScaledVector(d,altura*1.1);v.y=0}
  else if(modo==='barco'){o=p.clone();o.y=17;v=p.clone().addScaledVector(d,500);v.y=95}
  else{const s=ladoDir(p,n)*(lado==='D'?1:-1);o=p.clone().addScaledVector(n,-s*90);o.y=58;v=p.clone().addScaledVector(n,s*420);v.y=118}
  const w=v.sub(o),r=Math.hypot(w.x,w.z),a=Math.atan2(w.z,w.x)-yaw,e=Math.max(-1.45,Math.min(1.2,Math.atan2(w.y,r)+pitch));return[o,new T.Vector3(o.x+Math.cos(a)*Math.cos(e),o.y+Math.sin(e),o.z+Math.sin(a)*Math.cos(e))]}
/* a margem direita é a de Santos: confere pelo terminal mais próximo */
function ladoDir(p,n){let m=null;TERMINAIS.forEach(t=>{if(t.margem!=='D'||t.tipo==='ret'||t.tipo==='ser'||t.id==='transbrasa')return;const c=alvo[t.id].c,d=Math.hypot(c[0]-p.x,c[1]-p.z);if(!m||d<m.d)m={d,s:Math.sign((c[0]-p.x)*n.x+(c[1]-p.z)*n.z)}});return m.s||1}
function geral(ja){const q=new T.Vector3(350,0,-150),p=new T.Vector3(1500,cam.aspect<1?11500:7800,5200);if(ja){cam.position.copy(p);orb.target.copy(q)}else voarPara(p,q)}
function mudar(m){const antes=modo;modo=m;yaw=pitch=0;voo=null;orb.enabled=!percurso();cam.fov=m==='lateral'?58:50;cam.updateProjectionMatrix();if(m==='aerea'&&!selId)geral(antes===m);if(percurso())andando=!reduz;sujo=true;ctx.anda(andando)}
function foco(id){selId=id;const a=alvo[id];if(!a)return;for(const k in obj)obj[k].opacity=k===id?.95:.55;
  if(percurso()){u=a.q.u;yaw=pitch=0;if(modo==='lateral'){lado=TERMINAIS.find(t=>t.id===id).margem;ctx.margem(lado)}andando=false;ctx.anda(false)}
  else{const v=modo==='visita',L=v?Math.min(620,a.s+215):760,h=v?92:470,c=a.c,b=Math.min(ctx.baixo(),.3)*L;voarPara(new T.Vector3(c[0]+a.u[0]*L+a.u[1]*L*(v?.3:.45),h,c[1]+a.u[1]*L-a.u[0]*L*(v?.3:.45)),new T.Vector3(c[0],v?30-b*.6:-b,c[1]))}sujo=true}

/* ---------- Quadro a quadro ---------- */
const v3={};
function etiquetas(){const W=ctx.tela.clientWidth,H=ctx.tela.clientHeight;v3.a??=new T.Vector3;const L=[];for(const id in pins){const a=alvo[id];v3.a.set(a.c[0],52,a.c[1]);const d=v3.a.distanceTo(cam.position);v3.a.project(cam);const ok=ids.has(id)&&v3.a.z<1&&Math.abs(v3.a.x)<1.05&&Math.abs(v3.a.y)<1.05&&(modo==='aerea'||d<2600);L.push({id,d,ok,x:(v3.a.x+1)/2*W,y:(1-v3.a.y)/2*H})}
  L.sort((a,b)=>(b.id===selId)-(a.id===selId)||a.d-b.d);const F=[];L.forEach((o,i)=>{const e=pins[o.id];if(o.ok&&o.id!==selId&&F.some(f=>Math.abs(f.x-o.x)<(f.n?70:29)&&Math.abs(f.y-o.y)<30))o.ok=false;e.hidden=!o.ok;if(!o.ok)return;o.n=o.id===selId||(o.d<(modo==='aerea'?2200:900)&&!F.some(f=>f.n&&Math.abs(f.x-o.x)<150&&Math.abs(f.y-o.y)<60));F.push(o);e.firstChild.hidden=!o.n;e.classList.toggle('sel',o.id===selId);e.style.zIndex=1000-i;e.style.transform=`translate(${o.x}px,${o.y}px) translate(-50%,-100%)`})}
function quadro(t){if(!ligado)return;requestAnimationFrame(quadro);const dt=Math.max(0,Math.min(.05,(t-ult)/1000));ult=t;
  if(percurso()){if(andando){u+=dt*(modo==='barco'?75:modo==='lateral'?85:130)/comp;if(u>=1)u=0;sujo=true}if(sujo){const[o,v]=posicao(),s=cam.position.distanceTo(o)>1500||reduz?1:.12;cam.position.lerp(o,s);const g=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion).add(cam.position);cam.lookAt(v.sub(o).add(cam.position).lerp(g,s===1?0:.82));ctx.rota(u,cam.position.distanceTo(o)>2||andando)}}
  else if(man&&modo==='manobra')camManobra();
  else{if(voo){voo.t=Math.min(1,voo.t+dt/1.5);const k=voo.t*voo.t*(3-2*voo.t);cam.position.lerpVectors(voo.p0,voo.p,k);orb.target.lerpVectors(voo.q0,voo.q,k);if(voo.t===1)voo=null;sujo=true}orb.update()}
  if(!reduz&&!man){const w=(t/1000*7/comp+.3)%1,p=rota.getPointAt(w),d=rota.getTangentAt(w);navios[0].position.x=p.x+d.z*60;navios[0].position.z=p.z-d.x*60;navios[0].rotation.y=-Math.atan2(d.z,d.x)}
  ren.render(cen,cam);etiquetas();if(!percurso()||andando)sujo=true}
/* ---------- Manobra: navio, rebocadores e lancha ---------- */
let man=null,mq=null,mant=null,novaCam=true;
const grupo=fn=>{const g=new T.Group();lotes={};fn();fechar(g);cen.add(g);return g};
function manobra(e,cm){if(!e){if(mq)mq.g.forEach(g=>g.visible=false);for(const k in parados)parados[k].forEach(m=>m.visible=true);navios[0].visible=true;man=null;return}
  if(!mq||mq.id!==e.dest.id||mq.r.length!==e.reb.length){if(mq)mq.g.forEach(g=>cen.remove(g));const n=grupo(()=>navio(0,0,0,e.dest.tipo,0)),esc=e.dest.L/({con:300}[e.dest.tipo]||225);n.scale.set(esc,Math.min(1.25,esc),e.dest.B/(({con:300}[e.dest.tipo]||225)/6.8));
    const r=e.reb.map(()=>grupo(()=>{por('casco',0,0,0,32,5,12,0,'#e07b1a');por('caixa',2,5,0,10,5,8,0,'#ffffff');por('caixa',3,10,0,6,3.5,6,0,'#20343a');por('caixa',-5,5,0,3,6,3,0,'#c8401b');por('caixa',11,5,0,3,2,4,0,'#333c40')})),l=grupo(()=>{por('casco',0,0,0,16,2.6,5.4,0,'#d81f1f');por('caixa',-1,2.6,0,7,3,4,0,'#ffffff')});
    const ln=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(48),3));const o=new T.LineSegments(g,new T.LineBasicMaterial({color:'#ffffff'}));o.frustumCulled=false;cen.add(o);return o};mq={id:e.dest.id,n,r,l,c:ln(),g:[n,...r,l]};mq.g.push(mq.c);novaCam=true}
  mq.g.forEach(g=>g.visible=true);for(const k in parados)parados[k].forEach(m=>m.visible=k!==e.dest.id);navios[0].visible=false;
  const p=(o,q,y=1)=>{o.position.set(q.x,y,q.z);o.rotation.y=-q.a};p(mq.n,e.n,1.2);e.reb.forEach((q,i)=>p(mq.r[i],q));p(mq.l,e.lan);
  const a=mq.c.geometry.attributes.position,S=[...e.reb.filter(q=>q.cabo).map(q=>[q.x,8,q.z,q.cabo[0],13,q.cabo[1]]),...e.espias.map(l=>[l[0][0],14,l[0][1],l[1][0],4.5,l[1][1]])].slice(0,8);S.forEach((s,i)=>a.array.set(s,i*6));a.needsUpdate=true;mq.c.geometry.setDrawRange(0,S.length*2);man={e,cm}}
function camManobra(){const {e,cm}=man,n=e.n,c=Math.cos(n.a),s=Math.sin(n.a),L=e.dest.L;orb.enabled=cm==='seguir';
  if(cm==='seguir'){const q=new T.Vector3(n.x,12-(ctx.baixo()?L*.35:0),n.z);if(novaCam||!mant){orb.target.copy(q);cam.position.set(n.x-c*L*1.35-s*L*.9,L*.85,n.z-s*L*1.35+c*L*.9)}else{const d=q.clone().sub(mant);if(d.length()<900){cam.position.add(d);orb.target.add(d)}else{orb.target.copy(q);cam.position.add(d)}}mant=q;orb.update()}
  else if(cm==='passadico'){const h=e.dest.tipo==='con'?62:44,u=-L*.36;cam.position.set(n.x+c*u,h,n.z+s*u);cam.lookAt(n.x+c*L*2,8,n.z+s*L*2);mant=null}
  else{const r=cm==='lancha'?e.lan:e.reb[0],a=r.a,d=cm==='lancha'?34:58;cam.position.set(r.x-Math.cos(a)*d-Math.sin(a)*14,cm==='lancha'?13:24,r.z-Math.sin(a)*d+Math.cos(a)*14);cam.lookAt(r.x+Math.cos(a)*50,8,r.z+Math.sin(a)*50);mant=null}novaCam=false}
return{manobra,manobraCam(){novaCam=true},montar,modo:mudar,foco,luz,geral:()=>{selId=null;geral()},pronto:()=>!!ren&&!!navios.length,
  ligar(){if(!ligado){ligado=true;ult=performance.now();tamanho();requestAnimationFrame(quadro)}},desligar(){ligado=false},
  filtrar(v){ids=new Set(v)},solto(){selId=null;for(const k in obj)obj[k].opacity=.55},ir(x){u=Math.max(0,Math.min(.9999,x));sujo=true},andar(v){andando=v;sujo=true},anda:()=>andando,altura(v){altura=v;sujo=true},lado(v){lado=v;yaw=0;sujo=true},
  regiao(){const p=rota.getPointAt(u);let m=null;TERMINAIS.forEach(t=>{const c=alvo[t.id].c,d=Math.hypot(c[0]-p.x,c[1]-p.z);if(t.tipo!=='ret'&&t.tipo!=='ser'&&(!m||d<m.d))m={d,r:t.regiao}});return m.r}};
})();
