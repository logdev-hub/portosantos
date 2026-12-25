{
/* ---------- Configuração ---------- */
const CARGAS={
  con:{nome:'Contêineres e carga geral',cor:'#1668b8',ic:'box-seam-fill'},
  veg:{nome:'Grãos, açúcar e trigo',cor:'#9a6200',ic:'flower2'},
  liq:{nome:'Líquidos',cor:'#8a3ea8',ic:'droplet-fill'},
  min:{nome:'Fertilizantes e minérios',cor:'#5f544a',ic:'minecart-loaded'},
  cel:{nome:'Celulose',cor:'#2b7d3f',ic:'stack'},
  vei:{nome:'Veículos',cor:'#c02648',ic:'car-front-fill'},
  pas:{nome:'Passageiros',cor:'#b53a8d',ic:'people-fill'},
  apo:{nome:'Apoio e gestão',cor:'#46606b',ic:'tools'}};
const TIPOS={arr:'Área arrendada',tup:'Terminal privado',ret:'Retroporto',ser:'Serviço e gestão'};
/* Etapas típicas por carga: [ícone, texto] */
const FLUXOS={
  con:[['truck','Contêiner chega por caminhão, trem ou navio'],['clipboard-check','Conferência de lacre, peso e documentos'],['grid-3x3-gap-fill','Pilha no pátio ou armazém alfandegado'],['shield-check','Liberação pela Receita Federal'],['box-arrow-up','Embarque por portêiner ou entrega ao importador']],
  veg:[['train-freight-front','Chegada por trem ou caminhão'],['funnel','Descarga em moegas, com pesagem e amostra'],['house-door-fill','Armazém ou silo'],['arrow-right-circle','Esteiras até o cais'],['water','Carregador enche os porões do navio']],
  trigo:[['water','Navio atraca com trigo a granel'],['arrow-down-circle','Descarga por sugador ou garra'],['arrow-right-circle','Transporte até o moinho'],['gear-fill','Moagem em farinha'],['truck','Distribuição por caminhão']],
  suco:[['truck','Suco chega em caminhão-tanque refrigerado'],['thermometer-snow','Tanques refrigerados'],['arrow-right-circle','Dutos até o cais'],['water','Embarque em navio-tanque próprio para suco']],
  liq:[['water','Navio-tanque atraca no píer'],['plug-fill','Braços ou mangotes fazem a conexão'],['arrow-right-circle','Bombeio por dutos'],['database-fill','Armazenagem em tanques'],['truck','Saída por caminhão, trem ou duto']],
  gnl:[['water','Navio traz gás liquefeito a cerca de 160 °C negativos'],['snow','Transferência para a unidade flutuante'],['thermometer-half','Aquecimento e regaseificação'],['arrow-right-circle','Injeção na rede de gás']],
  min:[['water','Navio atraca com fertilizante a granel'],['arrow-down-circle','Descarga por garras em funis'],['house-door-fill','Armazém coberto'],['truck','Expedição por caminhão ou trem para o interior']],
  sider:[['water','Descarga de carvão e minério'],['minecart-loaded','Pátio de matérias-primas'],['fire','Uso na siderúrgica'],['box-arrow-up','Embarque de produtos de aço']],
  cel:[['train-freight-front','Fardos chegam por trem ou caminhão'],['house-door-fill','Armazém coberto, protegido da umidade'],['stack','Formação de lotes'],['water','Içamento para o porão do navio']],
  vei:[['truck','Chegada em caminhão-cegonha'],['clipboard-check','Vistoria de avarias'],['p-circle-fill','Pátio'],['car-front-fill','Veículos entram rodando no navio roll-on/roll-off']],
  pas:[['bag-fill','Entrega das bagagens'],['person-badge','Check-in e documentos'],['shield-check','Controle de segurança'],['water','Embarque no navio']],
  ogmo:[['person-vcard-fill','Trabalhador avulso cadastrado ou registrado'],['mortarboard-fill','Treinamento e habilitação'],['megaphone-fill','Operador portuário requisita a equipe'],['calendar2-check','Escala de trabalho em rodízio'],['people-fill','Equipe vai para o navio ou o terminal']],
  prat:[['calendar2-check','Manobra programada com o navio'],['water','Lancha leva o prático até o navio'],['compass','Prático orienta o comandante no canal'],['arrows-move','Rebocadores ajudam no giro e na aproximação'],['link-45deg','Amarradores prendem os cabos no cais']],
  apo:[['clipboard-check','Planejamento do serviço'],['tools','Preparação, construção ou reparo'],['water','Saída por mar']]};
const REGIOES=[['Canal do Porto',-23.9535,-46.3015,1],['Largo do Caneu',-23.9145,-46.355,1],['Baía de Santos',-23.9805,-46.3172,1],['Alemoa',-23.9325,-46.372],['Saboó',-23.9335,-46.3435],['Centro',-23.94,-46.329],['Outeirinhos',-23.9545,-46.3195],['Macuco',-23.968,-46.309],['Ponta da Praia',-23.985,-46.302],['Ilha Barnabé',-23.913,-46.3305],['Vicente de Carvalho',-23.942,-46.283],['Conceiçãozinha',-23.968,-46.274],['Piaçaguera',-23.878,-46.362]];

/* ---------- Estado e utilidades ---------- */
const $=i=>document.getElementById(i),br=(n,d=0)=>n.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const nz=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const esc=t=>String(t).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const por=id=>TERMINAIS.find(t=>t.id===id),calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,movel=()=>innerWidth<992;
const VAZIO=()=>({cargas:Object.keys(CARGAS),margem:'',regiao:'',tipo:'',contrato:'',alerta:false});
let f=VAZIO(),sel=null,visiveis=[],comp=[],ordem={c:'n',s:1},passeio=null,medindo=null,modo='planta',parada=-1;
try{const g=JSON.parse(localStorage.getItem('porto-filtros'));if(g&&Array.isArray(g.cargas))f={...f,...g}}catch{}
TERMINAIS.forEach(t=>t.idx=nz([t.nome,t.operador,t.local,t.regiao,t.operacao,t.codigo,t.destaque,CARGAS[t.carga].nome,TIPOS[t.tipo]].join(' ')));
const pino=c=>`<span class="pino" style="background:${CARGAS[c].cor}"><i class="bi bi-${CARGAS[c].ic}"></i></span>`;

/* ---------- Mapa ---------- */
const map=L.map('mapa',{zoomControl:false,minZoom:11,maxZoom:18,zoomSnap:.25,attributionControl:true,maxBounds:[[-24.08,-46.52],[-23.8,-46.15]]});
map.attributionControl.setPrefix('Leaflet').addAttribution('Planta: Autoridade Portuária de Santos, 2020');
L.control.zoom({position:'bottomright',zoomInTitle:'Aproximar',zoomOutTitle:'Afastar'}).addTo(map);L.control.scale({imperial:false,position:'bottomleft'}).addTo(map);
const fixo=c=>({className:c,interactive:false,smoothFactor:.5});
L.polygon(BASE.mar,fixo('esq')).addTo(map);L.polygon(BASE.quadro,fixo('quadro')).addTo(map);L.polygon(BASE.porto,fixo('porto')).addTo(map);L.polygon(BASE.agua,fixo('agua')).addTo(map);L.polygon(BASE.esquematico,fixo('esq')).addTo(map);
const gArea=L.layerGroup().addTo(map),gNome=L.layerGroup().addTo(map),gHot=L.layerGroup().addTo(map),gMed=L.layerGroup().addTo(map);
REGIOES.forEach(r=>L.marker([r[1],r[2]],{interactive:false,keyboard:false,icon:L.divIcon({className:'reg'+(r[3]?' mar':''),html:r[0]})}).addTo(gNome));
const areas={},hots={};
TERMINAIS.forEach(t=>{
  const cor=CARGAS[t.carga].cor;
  if(t.contorno.length)areas[t.id]=L.polygon(t.contorno.map(p=>[p]),{color:'#fff',weight:1,fillColor:cor,fillOpacity:.75}).on('click',()=>!medindo&&abrir(t.id)).bindTooltip(esc(t.nome),{sticky:true});
  hots[t.id]=L.marker([t.lat,t.lng],{title:'',alt:t.nome,riseOnHover:true,icon:L.divIcon({className:'',iconSize:[30,30],html:`<span class="hot${t.situacao?' alerta':''}" style="background:${cor}"><i class="bi bi-${CARGAS[t.carga].ic}"></i></span>`})}).on('click',()=>{if(!medindo){pararPasseio();abrir(t.id)}}).on('add',e=>{const el=e.target.getElement();el.setAttribute('aria-label',t.nome);el.firstChild.classList.toggle('sel',sel===t.id)});
});
function rotulos(){const s=$('cRot').checked;TERMINAIS.forEach(t=>{hots[t.id].unbindTooltip().bindTooltip(esc(t.nome.split(/ – | \(/)[0]),{permanent:s,direction:s?'right':'top',offset:s?[14,0]:[0,-16]})})}
/* Afasta hotspots que ficariam um sobre o outro no zoom atual */
function espalhar(){const z=map.getZoom(),longe=z<12.4,dist=longe?21:33;$('mapa').classList.toggle('longe',longe);const P=visiveis.map(t=>{const p=map.project([t.lat,t.lng],z);return{t,x:p.x,y:p.y}});
  for(let k=0;k<40;k++)for(let i=0;i<P.length;i++)for(let j=0;j<i;j++){const a=P[i],b=P[j];let dx=a.x-b.x,dy=a.y-b.y;const d=Math.hypot(dx,dy)||.1,g=dist-d;if(g>0){dx*=g/d/2;dy*=g/d/2;a.x+=dx;a.y+=dy;b.x-=dx;b.y-=dy}}
  P.forEach(p=>hots[p.t.id].setLatLng(map.unproject([p.x,p.y],z)))}
map.on('zoomend',espalhar);
const LIM=L.latLngBounds([-23.997,-46.381],[-23.909,-46.268]);
const tudo=()=>map.fitBounds(LIM,{padding:[8,8],animate:!calmo});
map.fitBounds(LIM);
/* Satélite só entra quando as imagens carregam (não carregam dentro do Claude) */
{const u=(z,y,x)=>`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`,im=new Image();
 im.onload=()=>{$('fundos').hidden=false;const sat=L.tileLayer(u('{z}','{y}','{x}'),{maxZoom:18,attribution:'Imagens: Esri, Maxar, Earthstar Geographics'});$('fundo').onchange=e=>{const s=e.target.value==='sat';s?sat.addTo(map):sat.remove();$('mapa').classList.toggle('sat',s)}};im.src=u(12,2324,1521)}

/* ---------- Filtros ---------- */
const passa=(t,sem)=>(sem==='carga'||f.cargas.includes(t.carga))&&(!f.margem||t.margem===f.margem)&&(!f.regiao||t.regiao===f.regiao)&&(!f.tipo||t.tipo===f.tipo)&&(!f.alerta||t.situacao)&&
  (!f.contrato||(f.contrato==='sem'?!t.fim:t.fim&&(f.contrato==='venc'?t.fim<=2028:f.contrato==='medio'?t.fim>2028&&t.fim<=2038:t.fim>2038)));
$('fCarga').insertAdjacentHTML('beforeend',Object.entries(CARGAS).map(([k,c])=>`<label class="carga"><input class="form-check-input" type="checkbox" value="${k}">${pino(k)}<span>${c.nome}</span><span class="so" data-q="${k}"></span></label>`).join(''));
$('regiao').insertAdjacentHTML('beforeend',[...new Set(TERMINAIS.map(t=>t.regiao))].map(r=>`<option>${r}</option>`).join(''));
$('tipo').insertAdjacentHTML('beforeend',Object.entries(TIPOS).map(([k,n])=>`<option value="${k}">${n}</option>`).join(''));
function telaFiltros(){document.querySelectorAll('#fCarga input').forEach(i=>i.checked=f.cargas.includes(i.value));document.querySelectorAll('[name=margem]').forEach(i=>i.checked=i.value===f.margem);for(const k of['regiao','tipo','contrato'])$(k).value=f[k];$('alerta').checked=f.alerta}
$('filtros').addEventListener('change',()=>{f={cargas:[...document.querySelectorAll('#fCarga input:checked')].map(i=>i.value),margem:document.querySelector('[name=margem]:checked').value,regiao:$('regiao').value,tipo:$('tipo').value,contrato:$('contrato').value,alerta:$('alerta').checked};aplicar(true)});
$('limpar').onclick=()=>{f=VAZIO();telaFiltros();aplicar(true)};
function aplicar(mover){
  pararPasseio();visiveis=TERMINAIS.filter(t=>passa(t));
  try{localStorage.setItem('porto-filtros',JSON.stringify(f))}catch{}
  gArea.clearLayers();gHot.clearLayers();
  visiveis.forEach(t=>{if(areas[t.id]&&$('cArea').checked)gArea.addLayer(areas[t.id]);gHot.addLayer(hots[t.id])});espalhar();
  $('total').textContent=visiveis.length;$('totalTxt').textContent=`de ${TERMINAIS.length} pontos`;
  document.querySelectorAll('[data-q]').forEach(e=>e.textContent=TERMINAIS.filter(t=>t.carga===e.dataset.q&&passa(t,'carga')).length);
  $('lista').innerHTML=visiveis.map(t=>`<button class="list-group-item list-group-item-action${t.id===sel?' active':''}" data-id="${t.id}">${pino(t.carga)}<span>${esc(t.nome)}<small>${t.regiao}</small></span></button>`).join('')||'<p class="vazio">Nenhum terminal com esses filtros. Limpe um deles para ver mais.</p>';
  tabela();indicadores();Cena.filtrar(visiveis.map(t=>t.id));
  if(mover&&modo==='planta'&&visiveis.length&&!$('vMapa').hidden){if(visiveis.length===TERMINAIS.length)tudo();else map.fitBounds(L.latLngBounds(visiveis.map(t=>[t.lat,t.lng])),{padding:[60,60],maxZoom:15,animate:!calmo})}
}
$('lista').onclick=e=>{const b=e.target.closest('[data-id]');if(!b)return;bootstrap.Offcanvas.getInstance($('filtros'))?.hide();vista('mapa');abrir(b.dataset.id)};

/* ---------- Ficha ---------- */
function abrir(id,voar=true){
  const t=por(id);if(!t)return;const c=CARGAS[t.carga];if(modo==='visita')mudarModo('aerea');if(modo==='manobra')mudarModo(Man.tres()?'aerea':'planta');
  if(!visiveis.includes(t)){f=VAZIO();telaFiltros();aplicar()}
  sel=id;marcar();
  const num=[t.volume&&['Granéis agrícolas em 2024',br(t.volume,1)+' milhões de t'],t.area&&['Área',br(t.area)+' m²'],t.fim&&['Fim do contrato',t.fim],['Tipo',TIPOS[t.tipo]],['Código',t.codigo],['Região',`${t.local}, margem ${t.margem==='D'?'direita':'esquerda'}`],['Coordenadas',`${br(t.lat,5)}; ${br(t.lng,5)}`],['Posição',t.posicao],t.conferido&&['Situação','Conferida em dezembro de 2026']].filter(Boolean);
  $('ficha').innerHTML=`<div class="capa" style="background:${c.cor}"><div class="linha"><i class="bi bi-${c.ic}"></i>${c.nome}<button class="btn-close btn-close-white" id="fechar" aria-label="Fechar ficha"></button></div><h2 tabindex="-1">${esc(t.nome)}</h2><p>${esc(t.operador)}</p></div>
  <div class="miolo"><p class="lead">${esc(t.operacao)}</p>${t.destaque?`<p>${esc(t.destaque)}</p>`:''}${t.situacao?`<div class="atencao"><i class="bi bi-exclamation-triangle-fill"></i><span>${esc(t.situacao)}</span></div>`:''}
  <h3>Dados</h3><dl class="dados">${num.map(n=>`<dt>${n[0]}</dt><dd>${esc(n[1])}</dd>`).join('')}</dl>
  <h3>Fluxo típico da operação</h3><ol class="fluxo">${FLUXOS[t.fluxo].map(p=>`<li><i class="bi bi-${p[0]}"></i><span>${p[1]}</span></li>`).join('')}</ol>
  <h3>Vizinhos mais próximos</h3><div class="list-group list-group-flush">${vizinhos(t).map(v=>`<button class="list-group-item list-group-item-action d-flex gap-2 align-items-center px-1" data-id="${v.t.id}">${pino(v.t.carga)}<span class="flex-grow-1">${esc(v.t.nome)}</span><span>${v.d<1000?br(Math.round(v.d/10)*10)+' m':br(v.d/1000,1)+' km'}</span></button>`).join('')}</div>
  <div class="acoes"><button class="btn btn-destaque" id="bComp"></button><a class="btn btn-outline-secondary" href="https://www.google.com/maps/@${t.lat},${t.lng},900m/data=!3m1!1e3" target="_blank" rel="noopener"><i class="bi bi-globe-americas"></i>Satélite</a></div></div>`;
  const novo=$('ficha').hidden;$('ficha').hidden=false;document.body.classList.add('com-ficha');$('ficha').scrollTop=0;botComp();
  $('fechar').onclick=fechar;$('bComp').onclick=()=>{comp=comp.includes(id)?comp.filter(x=>x!==id):[...comp,id].slice(-3);cesta();botComp()};
  try{history.replaceState(null,'','#'+id)}catch{}
  if(modo!=='planta'){if(voar&&Cena.pronto())Cena.foco(id)}else if(!$('vMapa').hidden){if(novo)map.invalidateSize({pan:false});if(voar){const z=Math.max(map.getZoom(),15);let p=map.project([t.lat,t.lng],z);if(movel())p=p.add([0,map.getSize().y*.26]);const a=map.unproject(p,z);calmo?map.setView(a,z):map.flyTo(a,z,{duration:.9})}}
}
const vizinhos=t=>TERMINAIS.filter(v=>v!==t).map(v=>({t:v,d:map.distance([t.lat,t.lng],[v.lat,v.lng])})).sort((a,b)=>a.d-b.d).slice(0,3);
function marcar(){TERMINAIS.forEach(t=>{const s=t.id===sel;hots[t.id].getElement()?.firstChild.classList.toggle('sel',s);hots[t.id].setZIndexOffset(s?1000:0);areas[t.id]?.setStyle({weight:s?3:1,fillOpacity:s?1:.75})});document.querySelectorAll('#lista [data-id]').forEach(b=>b.classList.toggle('active',b.dataset.id===sel))}
function fechar(){pararPasseio();if(modo==='visita')return mudarModo('aerea');if(modo==='manobra')return mudarModo(Man.tres()?'aerea':'planta');Cena.solto();sel=null;$('ficha').hidden=true;document.body.classList.remove('com-ficha');marcar();map.invalidateSize({pan:false});try{history.replaceState(null,'',location.pathname+location.search)}catch{}}
$('ficha').addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b){pararPasseio();abrir(b.dataset.id)}});
function andar(d){const v=visiveis;if(!v.length)return;const i=v.findIndex(t=>t.id===sel);abrir(v[i<0?(d>0?0:v.length-1):(i+d+v.length)%v.length].id)}

/* ---------- Comparação ---------- */
function botComp(){const b=$('bComp');if(b)b.innerHTML=comp.includes(sel)?'<i class="bi bi-check-lg"></i>Na comparação':'<i class="bi bi-layout-three-columns"></i>Comparar'}
function cesta(){$('cesta').hidden=!comp.length;$('cestaTxt').textContent=comp.length===1?'1 terminal. Escolha mais um.':`${comp.length} terminais`;$('abrirComp').disabled=comp.length<2}
$('limparComp').onclick=()=>{comp=[];cesta();botComp()};
$('abrirComp').onclick=()=>{const T=comp.map(por),L=[['Operador',t=>esc(t.operador)],['Carga',t=>CARGAS[t.carga].nome],['O que faz',t=>esc(t.operacao)],['Em destaque',t=>esc(t.destaque)||'Não informado'],['Região',t=>`${t.local}, margem ${t.margem==='D'?'direita':'esquerda'}`],['Tipo',t=>TIPOS[t.tipo]],['Área',t=>t.area?br(t.area)+' m²':'Não informada'],['Fim do contrato',t=>t.fim||'Não informado'],['Atenção',t=>esc(t.situacao)||'Nada registrado']];
  $('tabComp').innerHTML=`<thead><tr><th></th>${T.map(t=>`<th style="min-width:200px">${pino(t.carga)} ${esc(t.nome)}</th>`).join('')}</tr></thead><tbody>${L.map(l=>`<tr><th>${l[0]}</th>${T.map(t=>`<td>${l[1](t)}</td>`).join('')}</tr>`).join('')}</tbody>`;bootstrap.Modal.getOrCreateInstance($('comparar')).show()};

/* ---------- Tabela ---------- */
const COL=[['n','Nº'],['nome','Terminal'],['operador','Operador'],['carga','Carga'],['regiao','Região'],['margem','Margem'],['area','Área (m²)'],['fim','Contrato']];
function tabela(){const v=[...visiveis].sort((a,b)=>{const x=a[ordem.c],y=b[ordem.c];if(x==null||y==null)return(x==null)-(y==null);return(typeof x==='number'?x-y:String(x).localeCompare(y,'pt-BR'))*ordem.s});
  $('cab').innerHTML=COL.map(c=>`<th aria-sort="${ordem.c===c[0]?(ordem.s>0?'ascending':'descending'):'none'}"><button data-c="${c[0]}">${c[1]}${ordem.c===c[0]?` <i class="bi bi-caret-${ordem.s>0?'up':'down'}-fill"></i>`:''}</button></th>`).join('');
  $('linhas').innerHTML=v.map(t=>`<tr data-id="${t.id}"><td>${t.n}</td><td><button class="btn btn-link p-0 text-start fw-semibold">${esc(t.nome)}</button></td><td>${esc(t.operador)}</td><td class="text-nowrap">${pino(t.carga)} ${CARGAS[t.carga].nome}</td><td>${t.regiao}</td><td>${t.margem==='D'?'Direita':'Esquerda'}</td><td class="text-end">${t.area?br(t.area):'–'}</td><td>${t.fim||'–'}</td></tr>`).join('')||'<tr><td colspan="8" class="vazio">Nenhum terminal com esses filtros.</td></tr>'}
$('cab').onclick=e=>{const b=e.target.closest('button');if(b){ordem={c:b.dataset.c,s:ordem.c===b.dataset.c?-ordem.s:1};tabela()}};
$('linhas').onclick=e=>{const r=e.target.closest('[data-id]');if(r)abrir(r.dataset.id,false)};

/* ---------- Indicadores ---------- */
function indicadores(){const v=visiveis,soma=(a,k)=>a.reduce((s,t)=>s+(t[k]||0),0),porC=Object.keys(CARGAS).map(k=>({k,q:v.filter(t=>t.carga===k)})).filter(o=>o.q.length);
  const barra=(n,val,max,txt,cor,id)=>`<${id?`button data-id="${id}"`:'div'} class="bar"><span>${esc(n)}</span><span><i style="width:${val/max*100}%;background:${cor}"></i></span><span>${txt}</span></${id?'button':'div'}>`;
  const ar=porC.map(o=>({...o,a:soma(o.q,'area')})).filter(o=>o.a).sort((a,b)=>b.a-a.a),vol=v.filter(t=>t.volume).sort((a,b)=>b.volume-a.volume),ct=v.filter(t=>t.fim&&t.fim<=2030).sort((a,b)=>a.fim-b.fim),re=Object.entries(v.reduce((o,t)=>(o[t.regiao]=(o[t.regiao]||0)+1,o),{})).sort((a,b)=>b[1]-a[1]);
  const curto=t=>t.nome.split(/ – | \(/)[0],bl=(h,p,x)=>x?`<div><h2>${h}</h2><p>${p}</p>${x}</div>`:'';
  $('ind').innerHTML=!v.length?'<p class="vazio">Nenhum terminal com esses filtros.</p>':`<div class="kpis"><div><span class="num">${v.length}</span>pontos no filtro</div><div><span class="num">${br(soma(v,'area')/1e6,2)}</span>milhões de m² com área informada</div><div><span class="num">${v.filter(t=>t.tipo==='tup').length}</span>terminais privados</div><div><span class="num">${v.filter(t=>t.situacao).length}</span>com ponto de atenção</div></div><div class="graf">`+
  bl('Pontos por atividade','Quantidade de pontos no mapa',[...porC].sort((a,b)=>b.q.length-a.q.length).map(o=>barra(CARGAS[o.k].nome,o.q.length,Math.max(...porC.map(x=>x.q.length)),o.q.length,CARGAS[o.k].cor)).join(''))+
  bl('Área por tipo de carga','Hectares, só áreas com metragem informada',ar.map(o=>barra(CARGAS[o.k].nome,o.a,ar[0].a,br(o.a/1e4)+' ha',CARGAS[o.k].cor)).join(''))+
  bl('Quem mais movimenta granéis agrícolas','Milhões de toneladas em 2024. Clique para abrir a ficha',vol.map(t=>barra(curto(t),t.volume,vol[0].volume,br(t.volume,1),CARGAS.veg.cor,t.id)).join(''))+
  bl('Pontos por região','Quantidade de pontos no mapa',re.map(r=>barra(r[0],r[1],re[0][1],r[1],'var(--mar)')).join(''))+
  bl('Contratos vencidos ou que vencem até 2030','Ano de término registrado',ct.length?`<div class="list-group list-group-flush">${ct.map(t=>`<button class="list-group-item list-group-item-action d-flex gap-3 px-1" data-id="${t.id}"><b>${t.fim}</b><span>${esc(t.nome)}</span></button>`).join('')}</div>`:'')+'</div>'}
$('ind').onclick=e=>{const b=e.target.closest('[data-id]');if(b)abrir(b.dataset.id,false)};

/* ---------- Vistas ---------- */
function vista(n){for(const k of['mapa','tabela','indicadores']){$('v'+k[0].toUpperCase()+k.slice(1)).hidden=k!==n;const b=document.querySelector(`[data-vista=${k}]`);b.classList.toggle('active',k===n);b.setAttribute('aria-current',k===n)}if(n==='mapa'){if(modo==='planta')map.invalidateSize({pan:false});else if(Cena.pronto())Cena.ligar()}else{pararPasseio();Cena.desligar();if(modo==='visita'||modo==='manobra')mudarModo('planta')}}
document.querySelector('.topo .nav').onclick=e=>{const b=e.target.closest('[data-vista]');if(!b)return;vista(b.dataset.vista);if(b.dataset.vista==='mapa'&&sel&&modo!=='visita'&&modo!=='manobra')abrir(sel)};

/* ---------- Busca ---------- */
let foco=-1;const sg=$('sugestoes'),abreS=s=>{sg.classList.toggle('show',s);$('busca').setAttribute('aria-expanded',s)};
$('busca').oninput=()=>{const q=nz($('busca').value.trim());foco=-1;if(!q)return abreS(false);const r=TERMINAIS.filter(t=>q.split(/\s+/).every(p=>t.idx.includes(p))).sort((a,b)=>nz(b.nome).includes(q)-nz(a.nome).includes(q)).slice(0,12);
  const ap=APOIO.flatMap(g=>g.empresas.map(e=>({g:g.grupo,n:e[0]}))).filter(e=>q.split(/\s+/).every(p=>nz(e.n+' '+e.g).includes(p))).slice(0,6).map(e=>`<button class="dropdown-item d-flex gap-2 align-items-center" role="option" data-id="" data-apoio>${pino('apo')}<span>${esc(e.n)}<small class="d-block text-secondary">${e.g}, sem ponto fixo</small></span></button>`).join('');
  sg.innerHTML=(r.map(t=>`<button class="dropdown-item d-flex gap-2 align-items-center" role="option" data-id="${t.id}">${pino(t.carga)}<span>${esc(t.nome)}<small class="d-block text-secondary">${t.local}</small></span></button>`).join('')+ap)||'<p class="px-3 my-2">Nada encontrado. Tente o nome da carga ou da região.</p>';abreS(true)};
$('busca').onkeydown=e=>{const o=[...sg.querySelectorAll('[data-id]')];if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();foco=(foco+(e.key==='ArrowDown'?1:-1)+o.length)%o.length||0;o.forEach((x,i)=>x.classList.toggle('active',i===foco));o[foco]?.scrollIntoView({block:'nearest'})}else if(e.key==='Enter')(o[Math.max(foco,0)])?.click();else if(e.key==='Escape')abreS(false)};
sg.onclick=e=>{const b=e.target.closest('[data-id]');if(b){abreS(false);$('busca').value='';$('busca').blur();if('apoio' in b.dataset)return bootstrap.Modal.getOrCreateInstance($('apoio')).show();pararPasseio();vista('mapa');abrir(b.dataset.id)}};
document.addEventListener('click',e=>{if(!e.target.closest('.busca'))abreS(false)});

/* ---------- Apoio sem ponto fixo ---------- */
$('listaApoio').innerHTML=APOIO.map(g=>`<h3>${esc(g.grupo)}</h3><p>${esc(g.texto)}</p><ul class="list-group list-group-flush">${g.empresas.map(e=>`<li class="list-group-item d-flex justify-content-between gap-3 px-0"><span>${esc(e[0])}</span>${e[1]?`<span class="text-secondary text-end text-nowrap">${esc(e[1])}</span>`:''}</li>`).join('')}</ul><p class="mt-2"><a href="${g.fonte[1]}">${esc(g.fonte[0])}</a></p>`).join('');

/* ---------- Passeio ---------- */
const TEMPO=8000;
function parar1(){clearTimeout(passeio?.t)}
function ir(i){const l=passeio.l;passeio.i=(i+l.length)%l.length;parar1();abrir(l[passeio.i].id);$('parada').textContent=`${passeio.i+1} de ${l.length}`;$('barra').style.width=(passeio.i+1)/l.length*100+'%';if(!passeio.p)passeio.t=setTimeout(()=>ir(passeio.i+1),TEMPO)}
function pausar(p){passeio.p=p;parar1();$('pausa').innerHTML=`<i class="bi bi-${p?'play':'pause'}-fill"></i>`;$('pausa').setAttribute('aria-label',p?'Continuar':'Pausar');if(!p)passeio.t=setTimeout(()=>ir(passeio.i+1),TEMPO)}
function pararPasseio(){if(!passeio)return;parar1();passeio=null;$('controle').hidden=true;$('iniciar').hidden=false}
$('iniciar').onclick=()=>{if(!visiveis.length)return;desligarRegua();const l=[...visiveis];passeio={l,i:0,p:false};$('iniciar').hidden=true;$('controle').hidden=false;pausar(false);ir(Math.max(0,l.findIndex(t=>t.id===sel)))};
$('ant').onclick=()=>ir(passeio.i-1);$('prox').onclick=()=>ir(passeio.i+1);$('pausa').onclick=()=>pausar(!passeio.p);$('sair').onclick=pararPasseio;

/* ---------- Régua e camadas ---------- */
function desligarRegua(){medindo=null;gMed.clearLayers();$('aviso').hidden=true;$('medir').setAttribute('aria-pressed','false');$('mapa').style.cursor=''}
function desenharRegua(){gMed.clearLayers();const p=medindo;L.polyline(p,{color:'#fff',weight:7,interactive:false}).addTo(gMed);L.polyline(p,{color:'#c8401b',weight:3,interactive:false}).addTo(gMed);p.forEach(a=>L.circleMarker(a,{radius:5,color:'#fff',fillColor:'#c8401b',fillOpacity:1,interactive:false}).addTo(gMed));let d=0;for(let i=1;i<p.length;i++)d+=map.distance(p[i-1],p[i]);$('aviso').textContent=p.length<2?'Clique no próximo ponto':`Distância: ${d<1000?br(d)+' m':br(d/1000,2)+' km'} (${br(d/1852,2)} milhas náuticas)`}
$('medir').onclick=()=>{if(medindo)return desligarRegua();pararPasseio();medindo=[];$('medir').setAttribute('aria-pressed','true');$('aviso').hidden=false;$('aviso').textContent='Clique no mapa para medir';$('mapa').style.cursor='crosshair'};
const ponto=e=>{if(medindo){medindo.push(e.latlng);desenharRegua()}};
map.on('click',ponto);TERMINAIS.forEach(t=>{hots[t.id].on('click',ponto);areas[t.id]?.on('click',e=>{if(medindo){L.DomEvent.stopPropagation(e);ponto(e)}})});
$('tudo').onclick=()=>{pararPasseio();tudo()};$('camadas').onclick=e=>e.stopPropagation();
$('cArea').onchange=()=>aplicar();$('cNome').onchange=e=>e.target.checked?gNome.addTo(map):gNome.remove();$('cRot').onchange=rotulos;

/* ---------- Visões em 3D ---------- */
let erro3d=false,montando=null;
const PERC=['drone','lateral','barco'];
function telaModo(){const tres=modo!=='planta'&&(modo!=='manobra'||Man.tres()),pc=PERC.includes(modo);$('mapa').hidden=tres;$('cena').hidden=!tres;$('ferr').hidden=tres;$('luzes').hidden=!tres;$('comando').hidden=!pc;$('cAlt').hidden=modo!=='drone';$('lado').hidden=modo!=='lateral';$('passeio').hidden=pc||modo==='visita'||modo==='manobra';$('barraMan').hidden=modo!=='manobra';$('mapa').classList.toggle('modo-man',modo==='manobra');document.body.classList.toggle('com-visita',modo==='visita');
  document.querySelectorAll('[data-modo]').forEach(b=>{const s=b.dataset.modo===modo;b.classList.toggle('on',s);b.setAttribute('aria-pressed',s);if(s)b.scrollIntoView({block:'nearest',inline:'nearest'})})}
async function mudarModo(m){
  if(m===modo&&m!=='visita'&&m!=='manobra')return;pararPasseio();desligarRegua();const antes=modo;modo=m;telaModo();
  if(antes==='manobra'&&m!=='manobra')Man.sair();
  if((antes==='visita'||antes==='manobra')&&m!==antes){sel=null;$('ficha').hidden=true;document.body.classList.remove('com-ficha');marcar()}
  if(m==='planta'){Cena.desligar();map.invalidateSize({pan:false});espalhar();if(sel)abrir(sel);return}
  if(m==='manobra'){sel=null;marcar();if(!Man.tres()){Cena.desligar();map.invalidateSize({pan:false});Man.abrir();map.invalidateSize({pan:false});return}}
  if(!Cena.pronto()){$('carregando').hidden=false;$('carregando').textContent='Montando o porto em 3D';
    try{await(montando??=Cena.montar({tela:$('tela'),pins:$('pins'),cor:c=>CARGAS[c].cor,pino,abrir:id=>{pararPasseio();abrir(id)},baixo:()=>movel()&&!$('ficha').hidden?1:0,
      anda:a=>{$('voar').innerHTML=`<i class="bi bi-${a?'pause':'play'}-fill"></i>`;$('voar').setAttribute('aria-label',a?'Pausar percurso':'Continuar percurso')},margem:l=>$('lado').textContent=l==='D'?'Margem direita':'Margem esquerda',
      rota:u=>{$('rota').value=Math.round(u*1000);const r=Cena.regiao();if($('onde').textContent!==r)$('onde').textContent=r}}))}catch(e){console.error(e);montando=null;$('carregando').textContent='O 3D não abriu neste navegador. As visões Planta, Tabela e Indicadores continuam disponíveis.';return}
    $('carregando').hidden=true;Cena.filtrar(visiveis.map(t=>t.id));if(modo==='planta'||(modo==='manobra'&&!Man.tres()))return;m=modo}
  Cena.modo(m);Cena.ligar();if(m==='manobra')Man.abrir();else if(m==='visita')irParada(Math.max(parada,0));else if(sel)Cena.foco(sel);else if(m==='aerea')Cena.geral()}
const Man=criarManobra({map,$,esc,por,Cena,movel,calmo,fechar:()=>fechar(),trocar:()=>mudarModo('manobra')});
document.querySelector('.visoes').onclick=e=>{const b=e.target.closest('[data-modo]');if(b)mudarModo(b.dataset.modo)};
$('voar').onclick=()=>{const a=!Cena.anda();Cena.andar(a);$('voar').innerHTML=`<i class="bi bi-${a?'pause':'play'}-fill"></i>`;$('voar').setAttribute('aria-label',a?'Pausar percurso':'Continuar percurso')};
$('rota').oninput=e=>{if(Cena.anda())$('voar').click();Cena.ir(e.target.value/1000)};$('altura').oninput=e=>Cena.altura(+e.target.value);
$('lado').onclick=()=>{const n=$('lado').textContent.includes('direita')?'E':'D';$('lado').textContent=n==='D'?'Margem direita':'Margem esquerda';Cena.lado(n)};
$('luzes').onclick=e=>{const b=e.target.closest('[data-luz]');if(!b||!Cena.pronto())return;document.querySelectorAll('[data-luz]').forEach(x=>x.classList.toggle('on',x===b));Cena.luz(b.dataset.luz)};

/* ---------- Visita técnica ---------- */
let diario={};try{diario=JSON.parse(localStorage.getItem('porto-visita'))||{}}catch{}
const guarda=()=>{try{localStorage.setItem('porto-visita',JSON.stringify(diario))}catch{}},pag=i=>diario[i]??={ok:[],nota:''};
function irParada(i){parada=i;const v=VISITA[i],t=v.id&&por(v.id),d=pag(i),ult=i===VISITA.length-1,cor=t?CARGAS[t.carga].cor:'var(--topo)';sel=t?t.id:null;marcar();
  $('ficha').innerHTML=`<div class="capa" style="background:${cor}"><div class="linha">${t?`<i class="bi bi-${CARGAS[t.carga].ic}"></i>Parada ${i} de ${VISITA.length-1}`:'<i class="bi bi-clipboard-check"></i>Antes de sair'}<button class="btn-close btn-close-white" id="fechar" aria-label="Encerrar visita"></button></div><h2>${esc(t?t.nome:v.titulo)}</h2>${t?`<p>${esc(t.local)}</p>`:''}<div class="progress"><div class="progress-bar" style="width:${i/(VISITA.length-1)*100}%"></div></div></div>
  <div class="miolo"><p class="lead">${esc(v.texto)}</p><h3>${t?'Observe':'Confira'}</h3>${v.observe.map((o,k)=>`<label class="obs"><input class="form-check-input" type="checkbox" id="ob-${i}-${k}" data-k="${k}"${d.ok.includes(k)?' checked':''}><span>${esc(o)}</span></label>`).join('')}
  <h3>Para o relatório</h3><p class="pergunta">${esc(v.pergunta)}</p><label class="form-label" for="nota">Suas anotações</label><textarea class="form-control" id="nota" rows="4">${esc(d.nota)}</textarea>
  <div class="acoes"><button class="btn btn-outline-secondary" id="vAnt"${i?'':' disabled'}><i class="bi bi-chevron-left"></i>Anterior</button><button class="btn btn-destaque" id="vProx">${ult?'Ver relatório':i?'Próxima parada':'Começar visita'}</button>${i&&!ult?'<button class="btn btn-link" id="vRel" style="grid-column:1/-1">Ver relatório</button>':''}</div></div>`;
  $('ficha').hidden=false;document.body.classList.add('com-ficha');$('ficha').scrollTop=0;$('fechar').onclick=fechar;
  $('ficha').querySelectorAll('.obs input').forEach(x=>x.onchange=()=>{const k=+x.dataset.k;d.ok=x.checked?[...d.ok,k]:d.ok.filter(y=>y!==k);guarda()});$('nota').oninput=e=>{d.nota=e.target.value;guarda()};
  $('vAnt').onclick=()=>irParada(i-1);$('vProx').onclick=()=>ult?relatorio():irParada(i+1);if($('vRel'))$('vRel').onclick=relatorio;
  if(Cena.pronto()){if(t)Cena.foco(t.id);else Cena.geral()}}
function relatorio(){$('corpoRel').innerHTML=VISITA.map((v,i)=>{const d=pag(i),t=v.id&&por(v.id);return`<h3>${i?i+'. ':''}${esc(t?t.nome:v.titulo)}</h3>${t?`<p>${esc(t.operacao)} ${esc(t.local)}, margem ${t.margem==='D'?'direita':'esquerda'}.</p>`:''}<p><b>Observado:</b> ${d.ok.length?[...d.ok].sort().map(k=>esc(v.observe[k])).join('; '):'nenhum item marcado'}</p><p><b>${esc(v.pergunta)}</b></p><blockquote>${esc(d.nota.trim()||'Sem resposta')}</blockquote>`}).join('');$('copiar').textContent='Copiar relatório';bootstrap.Modal.getOrCreateInstance($('relatorio')).show()}
$('copiar').onclick=async()=>{const x=['RELATÓRIO DA VISITA TÉCNICA AO PORTO DE SANTOS',...VISITA.map((v,i)=>{const d=pag(i),t=v.id&&por(v.id);return`${i?i+'. ':''}${t?t.nome:v.titulo}\nObservado: ${d.ok.length?[...d.ok].sort().map(k=>v.observe[k]).join('; '):'nenhum item marcado'}\n${v.pergunta}\n${d.nota.trim()||'Sem resposta'}`})].join('\n\n');try{await navigator.clipboard.writeText(x);$('copiar').textContent='Copiado'}catch{$('copiar').textContent='Não foi possível copiar. Selecione o texto.'}};

/* ---------- Teclado e início ---------- */
document.addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||document.querySelector('.modal.show')||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='/'){e.preventDefault();$('busca').focus()}else if(e.key==='Escape'){if(medindo)desligarRegua();else if(sel||modo==='manobra')fechar()}else if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&sel&&modo!=='visita'&&!e.target.closest('#mapa')){pararPasseio();andar(e.key==='ArrowRight'?1:-1)}});
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(por(h)&&h!==sel){vista('mapa');abrir(h)}else if(h==='manobra'&&modo!=='manobra'){vista('mapa');mudarModo('manobra')}});
new ResizeObserver(()=>map.invalidateSize({pan:false})).observe($('mapa'));
rotulos();telaFiltros();aplicar();if(por(location.hash.slice(1)))abrir(location.hash.slice(1));else if(location.hash==='#manobra')mudarModo('manobra');
}
