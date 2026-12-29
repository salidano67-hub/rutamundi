{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`,P=d=>`<path d="${d}"/>`;
const MEDIOS={
 avion:['medio.avion',P('M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z')],
 carro:['medio.carro',P('M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2M9 17h6')+'<circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>'],
 autobus:['medio.autobus',P('M8 6v6M15 6v6M2 12h19.6M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3M9 18h5')+'<circle cx="7" cy="18" r="2"/><circle cx="16" cy="18" r="2"/>'],
 tren:['medio.tren',P('M8 3.1V7a4 4 0 0 0 8 0V3.1M9 15l-1-1M15 15l1-1M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5ZM8 19l-2 3M16 19l2 3')],
 barco:['medio.barco',P('M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1 .6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M19.38 20A11.6 11.6 0 0 0 21 14l-9-4-9 4c0 2.9.94 5.34 2.81 7.76M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6M12 10v4M12 2v3')],
 moto:['medio.moto','<circle cx="5" cy="17" r="3"/><circle cx="19" cy="17" r="3"/>'+P('M8 17h5l3-6 3 6M14 6h2l1 3M5 12h4l2 2 4-3')],
 bici:['medio.bici','<circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/>'+P('M12 17.5V14l-3-3 4-3 2 3h2')],
 pie:['medio.pie',P('M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0ZM20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0ZM16 17h4M4 13h4')]};
const EJEMPLO=()=>[[2267057,'Lisboa','PT','Lisbon',38.717,-9.133],[2988507,'París','FR','Île-de-France',48.853,2.349],[3164603,'Venecia','IT','Veneto',45.437,12.333,'tren'],[264371,'Atenas','GR','Attica',37.984,23.728],[360630,'El Cairo','EG','Cairo',30.063,31.250],[1850147,'Tokio','JP','Tokyo',35.690,139.692],[1857910,'Kioto','JP','Kyoto',35.021,135.754,'tren'],[2267057,'Lisboa','PT','Lisbon',38.717,-9.133]].map(([id,nombre,pais,region,lat,lon,transporte])=>limpio({id,nombre,pais,region,lat,lon,transporte}));
const nuevoId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
// Para un lugar que se añade: siempre es una parada nueva.
function limpio(p){return{uid:nuevoId(),id:p.id,nombre:p.nombre,pais:p.pais||'',region:p.region||'',lat:p.lat,lon:p.lon,transporte:p.transporte||null}}

// Lo que se muestra de un lugar. Las regiones de sitios.js solo están en español.
const zona=p=>[p.region!==p.nombre&&(idioma()==='es'||!String(p.id).startsWith('s-'))&&p.region,nomPais(p.pais)].filter(Boolean).join(', ');
const conNombre=p=>({...p,nombre:nomLugar(p)});

// ---- estado y guardado. S es el viaje abierto; cada viaje se guarda aparte (ver FORMATO.md).
const VIEJA='travel-wrapped-1',INDICE='tw-indice',CLAVE=id=>'tw-viaje-'+id;
// Copia en memoria: si el navegador no deja guardar, la app sigue funcionando hasta que se cierre.
const mem={},leer=k=>{if(k in mem)return mem[k];try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const escribir=(k,v)=>{mem[k]=JSON.parse(JSON.stringify(v));try{localStorage.setItem(k,JSON.stringify(v));delete mem[k];return true}catch{return false}};
const quitar=k=>{delete mem[k];try{localStorage.removeItem(k)}catch{}};
// En enero y febrero todavía se suele contar el año que acaba de pasar.
const anio=()=>{const d=new Date();return d.getFullYear()-(d.getMonth()<2?1:0)};
const nomViaje=v=>v.nombre||tx('viajes.defecto',{a:v.anio||anio()});
const anioDe=v=>+(String(v.nombre||'').match(/\b(?:19|20)\d\d\b/)||[v.anio||anio()])[0];
const viajeNuevo=(d={})=>({nombre:'',anio:anio(),titulo:'',lugares:[],ejemplo:false,inicio:null,...d,id:nuevoId()});
// Conserva todos los campos de la parada, también los que añadan otras partes de la app.
const cargado=p=>({...p,uid:p.uid||nuevoId(),pais:p.pais||'',region:p.region||'',transporte:MEDIOS[p.transporte]?p.transporte:null});
const claveInicio=v=>v.claveInicio||'inicio:'+v.id;
let S=viajeNuevo(),previo=null;
const valido=d=>d&&Array.isArray(d.lugares)&&d.lugares.every(p=>p&&isFinite(p.lat)&&isFinite(p.lon)&&p.nombre);
// El orden se relee al guardar para no pisar viajes creados en otra pestaña.
const indice=()=>{const i=leer(INDICE);return i&&Array.isArray(i.orden)?i:{actual:null,orden:[]}};
const guardar=()=>{escribir(CLAVE(S.id),S);const i=indice();if(i.actual!==S.id||!i.orden.includes(S.id)){if(!i.orden.includes(S.id))i.orden.unshift(S.id);i.actual=S.id;escribir(INDICE,i)}};
const bd=f=>new Promise((ok,no)=>{const r=indexedDB.open('travel-wrapped',1);r.onupgradeneeded=()=>r.result.createObjectStore('archivos');r.onerror=()=>no(r.error);r.onsuccess=()=>{const t=r.result.transaction('archivos','readwrite'),q=f(t.objectStore('archivos'));t.oncomplete=()=>{ok(q?.result);r.result.close()};t.onerror=t.onabort=()=>no(t.error)}});

// ---- cuentas
const km=(a,b)=>d3.geoDistance([a.lon,a.lat],[b.lon,b.lat])*6371;
const n0=n=>num(n);
const mismo=(a,b)=>a.id===b.id||km(a,b)<.05;
// Sin elección de la persona: hasta 300 km se supone carro; más lejos, avión.
const medio=(a,b)=>b.transporte||(km(a,b)>300?'avion':'carro');
function calcular(L=S.lugares){
  const tramos=[],unicos=[],COLORES=estiloDe(S.estilo).ruta;let suma=0;
  L.forEach((p,i)=>{if(!unicos.some(u=>mismo(u,p)))unicos.push(p);
    if(i&&!mismo(L[i-1],p)){const md=medio(L[i-1],p),ca=Carreteras.TIERRA.has(md)?Carreteras.km(L[i-1],p):null,d=ca??km(L[i-1],p);suma+=d;tramos.push({a:L[i-1],b:p,i,km:d,por:ca===null?'recta':'carretera',medio:md,color:COLORES[tramos.length%COLORES.length]})}});
  return{tramos,unicos,km:suma,paises:new Set(L.map(p=>p.pais).filter(Boolean))};
}
function datos(){
  const c=calcular(),porI=Object.fromEntries(c.tramos.map(t=>[t.i,t])),out=[];
  S.lugares.forEach((p,i)=>{const t=porI[i],mas={uid:p.uid,fecha:p.fecha||null,medio_parada:p.medio_parada||null};
    // Repetida seguida: no es un tramo, pero su fecha y su foto pasan a la anterior si le faltan.
    if(i&&!t){const u=out.at(-1);u.fecha??=mas.fecha;if(!u.medio_parada&&mas.medio_parada){u.medio_parada=mas.medio_parada;u.uid=mas.uid}return}
    out.push({orden:out.length+1,nombre:nomLugar(p),region:p.region,pais:p.pais,pais_nombre:nomPais(p.pais),lat:p.lat,lon:p.lon,transporte:t?t.medio:null,km:t?+t.km.toFixed(1):0,color:t?t.color:null,por:t?t.por:null,...mas})});
  return{formato:'travel-wrapped/1',titulo:S.titulo.trim(),anio:anioDe(S),idioma:idioma(),inicio:S.inicio,estilo:S.estilo||{},lugares:out,totales:{km:Math.round(c.km),lugares:c.unicos.length,tramos:c.tramos.length,paises:c.paises.size,...Paradas.records(out,c.km,km)}};
}

// ---- pintar
const globo=crearGlobo($('globo'));
function pintar(mover=true){
  const c=calcular(),L=S.lugares,porI=Object.fromEntries(c.tramos.map(t=>[t.i,t]));
  $('t-km').textContent=n0(c.km);$('t-lug').textContent=c.unicos.length;$('t-tra').textContent=c.tramos.length;$('t-pai').textContent=c.paises.size;
  $('lista').innerHTML=L.map((p,i)=>{const t=porI[i];
    return `<li data-i="${i}">${!i?'':t?`<div class="tramo" style="--c:${t.color}"><label class="medio">${svg(MEDIOS[t.medio][1])}<select id="m-${i}" aria-label="${esc(tx('ruta.transporte',{n:nomLugar(p)}))}">${Object.entries(MEDIOS).map(([k,m])=>`<option value="${k}"${k===t.medio?' selected':''}>${tx(m[0])}</option>`).join('')}</select></label><span>${tx(Carreteras.TIERRA.has(t.medio)?'parada.'+t.por:'parada.km',{km:num(t.km,t.km<10?1:0)})}</span></div>`:`<div class="tramo" style="--c:var(--raya)"><span>${tx('ruta.mismo')}</span></div>`}
    <div class="parada"><button class="mango" id="o-${i}" aria-label="${esc(tx('ruta.mover',{n:nomLugar(p)}))}">${svg('<circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>')}</button><span class="bandera">${bandera(p.pais)}</span><button class="detalle" id="d-${i}" aria-label="${esc(tx('parada.editar',{nombre:nomLugar(p)})+(p.fecha?'. '+Paradas.fecha(p.fecha):''))}"><span><b>${esc(nomLugar(p))}</b><small>${esc(zona(p))}</small><i>${p.fecha?esc(Paradas.corta(p.fecha)):p.medio_parada?tx('parada.'+(p.medio_parada.tipo==='clip'?'clip':'foto')):tx('parada.sumar')}</i></span>${p.medio_parada?`<img alt="" data-mini="${esc(p.uid)}">`:''}</button><button class="borrar" aria-label="${esc(tx('ruta.borrar',{n:nomLugar(p)}))}">${svg(P('M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6'))}</button></div></li>`}).join('');
  Paradas.ponerMinis($('lista'));
  const D=datos(),fi=c.tramos.length?Paradas.filas(D.totales):[];$('records').hidden=!fi.length;$('l-records').innerHTML=fi.map(([a,b,x])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}${x?`<small>${esc(x)}</small>`:''}</dd></div>`).join('');
  $('vacio').hidden=L.length>0;$('ayuda').hidden=L.length<2;$('b-cero').hidden=!L.length;$('b-ejemplo').hidden=L.length>0;$('nota').hidden=!S.ejemplo;$('b-ver').hidden=!c.tramos.length;
  $('v-nombre').textContent=nomViaje(S);$('titulo').placeholder=tx('ini.defecto',{a:anioDe(S)});
  $('rotulo').textContent=S.titulo.trim()||(S.inicio?'':$('titulo').placeholder);
  $('json').textContent=JSON.stringify(D,null,2);
  pintarEstilo();globo.puntos=c.unicos.map(conNombre);globo.tramos=c.tramos;globo.visitados=c.paises;
  mover?globo.encuadrar():globo.pinta();
}
// ---- estilo del mapa. Los controles se rehacen solo si cambia el idioma; el resto del tiempo se marca lo elegido.
let estiloEn='';
function pintarEstilo(){
  const e=estiloDe(S.estilo);
  if(estiloEn!==idioma()){estiloEn=idioma();
    const op=(g,k,dentro)=>`<label class="op"><input type="radio" name="e-${g}" value="${k}"><span>${dentro}<b>${esc(tx('mapa.'+k))}</b></span></label>`;
    $('e-mapa').innerHTML=MAPAS.map(k=>op('mapa',k,`<img src="estilo/${k}.webp" alt="" width="150" height="150" loading="lazy">`)).join('');
    $('e-color').innerHTML=Object.entries(PALETAS).map(([k,p])=>op('color',k,`<i class="muestra" style="background:${p.fondo}">${[0,1,2,3].map(j=>`<u style="background:${p.ruta[j%p.ruta.length]}"></u>`).join('')}</i>`)).join('');
    $('e-letra').innerHTML=Object.entries(LETRAS).map(([k,[f,z]])=>op('letra',k,`<em style="font-family:${f},sans-serif;font-size:${Math.round(30*z)}px">Aa</em>`)).join('')}
  for(const g of['mapa','color','letra']){const r=document.querySelector(`input[name=e-${g}][value=${e[g]}]`);if(r)r.checked=true}
  $('e-iconos').checked=e.iconos;$('cielo').style.background=e.fondo;globo.estilo=mapa.estilo=e;
}
$('estilo').addEventListener('change',e=>{const g=e.target.id==='e-iconos'?'iconos':e.target.name.slice(2);S.estilo={...S.estilo,[g]:g==='iconos'?e.target.checked:e.target.value};guardar();pintar(false)});
const cambiar=(f,msj)=>{const antes=JSON.stringify({l:S.lugares,e:S.ejemplo}),con=S.lugares.filter(p=>p.medio_parada).map(p=>p.uid);f();Paradas.olvidar(con.filter(u=>!S.lugares.some(p=>p.uid===u)));S.ejemplo=false;guardar();pintar();if(msj){previo=antes;tostada(msj,true)}else if(previo){previo=null;$('tostada').classList.remove('ver')}};
let reloj;
function tostada(t,des){$('tostada').firstElementChild.textContent=t;$('b-deshacer').hidden=!des;$('tostada').classList.add('ver');clearTimeout(reloj);reloj=setTimeout(()=>$('tostada').classList.remove('ver'),6000)}
$('b-deshacer').onclick=()=>{if(!previo)return;const p=JSON.parse(previo);previo=null;S.lugares=p.l;S.ejemplo=p.e;guardar();pintar();$('tostada').classList.remove('ver')};
$('b-cero').onclick=()=>cambiar(()=>S.lugares=[],tx('ruta.vacia'));
$('b-ejemplo').onclick=()=>{S.lugares=EJEMPLO();S.ejemplo=true;guardar();pintar()};
$('lista').addEventListener('change',e=>{const m=e.target.id.match(/^m-(\d+)$/);if(!m)return;cambiar(()=>S.lugares[m[1]].transporte=e.target.value);$(e.target.id)?.focus()});
$('lista').addEventListener('click',e=>{const b=e.target.closest('.borrar');if(!b)return;const i=+b.closest('li').dataset.i,n=nomLugar(S.lugares[i]);cambiar(()=>S.lugares.splice(i,1),tx('ruta.borrado',{n}))});

// ---- fecha y foto de cada parada
$('lista').addEventListener('click',e=>{const b=e.target.closest('.detalle');if(!b)return;const i=+b.closest('li').dataset.i,V=S,u=S.lugares[i].uid;
  Paradas.abrir({...S.lugares[i],nombre:nomLugar(S.lugares[i])},S.lugares.slice(0,i).map(conNombre),c=>{if(S!==V)return;const p=S.lugares.find(p=>p.uid===u);if(p)cambiar(()=>Object.assign(p,c))});
  $('parada').addEventListener('close',()=>$('d-'+S.lugares.findIndex(p=>p.uid===u))?.focus(),{once:true})});
document.addEventListener('carreteras',()=>{if(!$('lista').classList.contains('moviendo'))pintar(false);if($('viajes').open&&$('f-viaje').hidden&&!borrando)pintarViajes()});

// ---- cambiar el orden
$('lista').addEventListener('keydown',e=>{const b=e.target.closest('.mango'),d={ArrowUp:-1,ArrowDown:1}[e.key];if(!b||!d)return;e.preventDefault();
  const i=+b.closest('li').dataset.i,j=i+d;if(j<0||j>=S.lugares.length)return;cambiar(()=>{const[p]=S.lugares.splice(i,1);S.lugares.splice(j,0,p)});$('o-'+j).focus()});
$('lista').addEventListener('pointerdown',e=>{
  const b=e.target.closest('.mango');if(!b||e.button)return;e.preventDefault();
  const li=b.closest('li'),ol=$('lista');let y=e.clientY,vivo=true;
  li.classList.add('mueve');ol.classList.add('moviendo');
  // Se mueven los vecinos y no la fila tocada: así el dedo no pierde el arrastre.
  const paso=()=>{if(!vivo)return;
    const top=$('totales').getBoundingClientRect().bottom+40;
    if(y<top)scrollBy(0,-Math.min(14,(top-y)/4));else if(y>innerHeight-130)scrollBy(0,Math.min(14,(y-innerHeight+130)/6));
    for(let s;(s=li.previousElementSibling)&&y<medioY(s);)li.after(s);
    for(let s;(s=li.nextElementSibling)&&y>medioY(s);)li.before(s);
    requestAnimationFrame(paso)};
  const medioY=n=>{const r=n.querySelector('.parada').getBoundingClientRect();return r.top+r.height/2};
  const mover=v=>{if(v.pointerId===e.pointerId)y=v.clientY};
  const fin=v=>{if(v.pointerId!==e.pointerId)return;vivo=false;removeEventListener('pointermove',mover);removeEventListener('pointerup',fin);removeEventListener('pointercancel',fin);
    li.classList.remove('mueve');ol.classList.remove('moviendo');
    const o=[...ol.children].map(n=>+n.dataset.i);if(o.some((n,i)=>n!==i))cambiar(()=>S.lugares=o.map(i=>S.lugares[i]))};
  addEventListener('pointermove',mover);addEventListener('pointerup',fin);addEventListener('pointercancel',fin);paso();
});

// ---- buscar y añadir
let TODOS=null,fallo=false;
const pb={},paisBusca=c=>pb[c]??=IDIOMAS.map(i=>nomPais(c,i)).join(' ');
const prep=p=>{const o=NOMBRES[p.id]||[];p.nombre=nomLugar(p);p.n1=norm(p.nombre);p.n=norm([p.nombre,p.es,...o].filter((n,i,a)=>n&&a.indexOf(n)===i).join(' '));p.k=' '+p.n+' '+norm(p.region+' '+paisBusca(p.pais));return p};
SITIOS.forEach(prep);
function cargar(){fallo=false;return fetch('lugares.csv').then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>{
  TODOS=t.split('\n').slice(1).map(l=>{const c=l.split(';');return prep({id:+c[0],nombre:c[2]||c[1],es:c[1],pais:c[3],region:c[4],lat:+c[5],lon:+c[6]})});
  mapa.ciudades=TODOS;buscar()}).catch(()=>{fallo=true;buscar()})}
let hallados=[];
function buscar(){
  const crudo=$('q').value.trim(),q=norm(crudo),co=crudo.match(/^(-?\d{1,2}(?:\.\d+)?)[,\s]+(-?\d{1,3}(?:\.\d+)?)$/);
  hallados=[];let msj='';
  if(co&&Math.abs(co[1])<=90&&Math.abs(co[2])<=180){abrirMapa(+co[2],+co[1]);return}
  if(q){
    const tk=q.split(' '),r=[[],[],[],[]];
    for(const p of[...SITIOS,...(TODOS||[])]){if(!tk.every(t=>p.k.includes(' '+t)))continue;
      r[p.n1===q||p.n===q?0:p.n1.startsWith(q)||p.n.startsWith(q)?1:(' '+p.n).includes(' '+tk[0])?2:3].push(p)}
    hallados=r.flat().slice(0,30);
    msj=hallados.length?'':TODOS?tx('buscar.nada'):tx(fallo?'buscar.fallo':'buscar.carga');
    if(fallo&&!TODOS)cargar.t||(cargar.t=setTimeout(()=>{cargar.t=0;cargar()},3000));
  }
  if(msj||q)$('aviso').textContent=msj;
  $('res').innerHTML=hallados.map((p,i)=>`<li><button data-i="${i}"><span class="bandera">${bandera(p.pais)}</span><span><b>${esc(nomLugar(p))}</b><small>${esc(zona(p))}</small></span></button></li>`).join('');
  repetidos();
}
function repetidos(){const L=S.lugares,u=L.at(-1);$('repetir').hidden=!!$('q').value.trim();
  $('repetir').innerHTML=calcular().unicos.map((p,i)=>u&&mismo(p,u)?'':`<button data-i="${i}">${esc(tx('buscar.volver',{n:nomLugar(p)}))}</button>`).join('')}
function anadir(p){
  const u=S.lugares.at(-1);
  if(u&&mismo(u,p)){$('aviso').textContent=tx('buscar.ya',{n:nomLugar(p)});return false}
  cambiar(()=>S.lugares.push(limpio(p)));$('q').value='';buscar();
  const c=calcular();$('aviso').textContent=tx(c.tramos.length===1?'buscar.anadido1':'buscar.anadido',{n:nomLugar(p),km:n0(c.km),t:c.tramos.length});return true;
}
$('q').addEventListener('input',buscar);
$('q').addEventListener('keydown',e=>{if(e.key==='Enter'&&hallados[0]){e.preventDefault();anadir(hallados[0])}});
$('res').onclick=e=>{const b=e.target.closest('button');if(b){anadir(hallados[b.dataset.i]);$('q').focus()}};
$('repetir').onclick=e=>{const b=e.target.closest('button');if(b)anadir(calcular().unicos[b.dataset.i])};
$('b-anadir').onclick=()=>{$('q').value='';$('aviso').textContent=tx(S.lugares.length?'buscar.despues':'buscar.salida');vista(false);buscar();$('buscar').showModal();$('q').focus()};
$('b-listo').onclick=()=>$('buscar').close();
$('buscar').addEventListener('close',()=>{globo.encuadrar();if(S.lugares.length)$('lista').lastElementChild.scrollIntoView({block:'center'})});

// ---- marcar en el mapa
const mapa=crearGlobo($('mapa'),{zoom:true,alMover:()=>{clearTimeout(donde.t);donde.t=setTimeout(donde,120)}});
let aqui='';
function donde(){
  const p=[mapa.lon,mapa.lat],f=mapa.paises?.find(f=>d3.geoContains(f,p));aqui=f?.properties.cc||'';
  if(!aqui&&TODOS){let m=60;for(const c of TODOS){if(Math.abs(c.lat-p[1])<.6){const d=km(c,{lon:p[0],lat:p[1]});if(d<m){m=d;aqui=c.pais}}}}
  $('donde').textContent=`${bandera(aqui)} ${nomPais(aqui)}`;
}
const vista=m=>{$('v-mapa').hidden=!m;$('v-lista').hidden=m};
function abrirMapa(lon,lat){const u=S.lugares.at(-1);vista(true);mapa.puntos=calcular().unicos.map(conNombre);
  const a=lon!==undefined?[lon,lat,60]:u?[u.lon,u.lat,14]:[-70,15,1.2];mapa.ir(...a,true);$('n-sitio').value=lon===undefined&&!hallados.length?$('q').value.trim():'';donde()}
$('b-mapa').onclick=()=>abrirMapa();
$('b-atras').onclick=()=>{$('q').value='';vista(false);buscar();$('aviso').textContent=''};
$('z-mas').onclick=()=>mapa.acercar(1.7);$('z-menos').onclick=()=>mapa.acercar(1/1.7);
$('b-poner').onclick=()=>{const n=$('n-sitio').value.trim();if(!n){$('n-sitio').focus();$('n-sitio').placeholder=tx('marcar.falta');return}
  donde();const lat=+mapa.lat.toFixed(4),lon=+mapa.lon.toFixed(4);vista(false);anadir({id:`p-${lat},${lon}`,nombre:n,pais:aqui,region:'',lat,lon})};

// ---- inicio: título y foto o clip
let url,archivoInicio=null;
function verArchivo(b){
  archivoInicio=b;
  if(url)URL.revokeObjectURL(url);url=null;$('marco').querySelector('img,video')?.remove();
  $('b-quitar').hidden=!b;$('l-archivo').textContent=tx(b?'ini.cambiar':'ini.elegir');$('m-archivo').textContent=b&&S.inicio?S.inicio.archivo:tx('ini.nota');
  if(!b)return;
  url=URL.createObjectURL(b);const v=b.type.startsWith('video/'),m=document.createElement(v?'video':'img');
  if(v){m.muted=m.loop=m.autoplay=m.playsInline=true;m.setAttribute('playsinline','')}else m.alt=tx('ini.foto');
  m.onerror=()=>{m.remove();$('m-archivo').textContent=tx('ini.noabre')};
  m.src=url;$('marco').prepend(m);if(v)m.play().catch(()=>{});
}
$('archivo').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  if(!/^(image|video)\//.test(f.type)){$('m-archivo').textContent=tx('ini.tipo');return}
  S.inicio={archivo:f.name,tipo:f.type.startsWith('video/')?'clip':'foto'};verArchivo(f);guardar();pintar(false);
  const S0=S;try{await bd(s=>s.put(f,claveInicio(S0)))}catch{if(S0===S)$('m-archivo').textContent=tx('ini.noguarda',{n:f.name})}};
$('b-quitar').onclick=()=>{S.inicio=null;verArchivo(null);guardar();pintar(false);bd(s=>s.delete(claveInicio(S))).catch(()=>{})};
$('titulo').addEventListener('input',e=>{S.titulo=e.target.value.replace(/\n/g,' ');guardar();pintar(false)});
$('b-copiar').onclick=async()=>{try{await navigator.clipboard.writeText($('json').textContent);tostada(tx('datos.copiados'))}catch{document.querySelector('details').open=true;getSelection().selectAllChildren($('json'));tostada(tx('datos.manten'))}};

// ---- película
$('b-ver').onclick=async()=>{if($('b-ver').disabled)return;$('b-ver').disabled=true;await Carreteras.listo();$('b-ver').disabled=false;Reproductor.abrir(datos(),S.inicio?archivoInicio:null,MEDIOS)};

// ---- mis viajes
function abrirViaje(v){
  S={...v,titulo:v.titulo||'',inicio:v.inicio||null,lugares:v.lugares.map(cargado)};
  previo=null;$('tostada').classList.remove('ver');$('titulo').value=S.titulo;verArchivo(null);guardar();pintar(false);globo.encuadrar(true);
  const yo=S;if(S.inicio)bd(s=>s.get(claveInicio(yo))).then(b=>{if(S!==yo)return;if(b)verArchivo(b);else{S.inicio=null;guardar();pintar(false)}}).catch(()=>{});
}
let editando=null,borrando=null;
function pintarViajes(){
  $('l-viajes').innerHTML=indice().orden.map(id=>{const v=id===S.id?S:leer(CLAVE(id));if(!valido(v))return'';
    const n=nomViaje(v),c=calcular(v.lugares),k=c.unicos.length;
    if(id===borrando)return`<li class="seguro"><p>${esc(tx('viajes.seguro',{n}))}</p><div class="fila"><button class="texto" data-h="no">${tx('viajes.cancelar')}</button><button class="boton peligro" data-h="si" data-id="${esc(id)}">${tx('viajes.si')}</button></div></li>`;
    return`<li${id===S.id?' class="actual"':''}><button class="abre" data-h="abre" data-id="${esc(id)}"><b>${esc(n)}</b><small>${[id===S.id&&tx('viajes.abierto'),k?`${num(k)} ${tx(k===1?'tot.lugar1':'tot.lugares')}, ${n0(c.km)} km`:tx('viajes.vacio')].filter(Boolean).join(' · ')}</small></button><button class="mini" data-h="edita" data-id="${esc(id)}" aria-label="${esc(tx('viajes.renombrar',{n}))}">${svg(P('M12 20h9M16.500 3.500a2.100 2.100 0 0 1 3 3L7 19l-4 1 1-4Z'))}</button><button class="mini" data-h="borra" data-id="${esc(id)}" aria-label="${esc(tx('viajes.borrar',{n}))}">${svg(P('M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2'))}</button></li>`}).join('');
}
// Un solo formulario para crear (id null) y cambiar el nombre.
function formulario(ver,id=null){editando=id;$('f-viaje').hidden=!ver;$('b-nuevo').hidden=ver;if(!ver)return;
  const v=id&&(id===S.id?S:leer(CLAVE(id)));$('n-viaje').value=v?nomViaje(v):'';$('n-viaje').placeholder=tx('viajes.ej',{a:anio()-1});$('b-si-viaje').textContent=tx(id?'viajes.guardar':'viajes.crear');$('n-viaje').focus();$('n-viaje').select()}
$('b-viajes').onclick=()=>{borrando=null;guardar();pintarViajes();formulario(false);$('viajes').showModal()};
$('b-cerrar-viajes').onclick=()=>$('viajes').close();
$('b-nuevo').onclick=()=>{borrando=null;pintarViajes();formulario(true)};
$('b-no-viaje').onclick=()=>formulario(false);
$('f-viaje').onsubmit=e=>{e.preventDefault();const n=$('n-viaje').value.trim();
  if(!editando){abrirViaje(viajeNuevo({nombre:n}));$('viajes').close();scrollTo(0,0);return}
  if(editando===S.id){S.nombre=n;guardar();pintar(false)}else{const v=leer(CLAVE(editando));if(v)escribir(CLAVE(editando),{...v,nombre:n})}
  formulario(false);pintarViajes()};
$('l-viajes').onclick=e=>{const b=e.target.closest('button');if(!b)return;const{h,id}=b.dataset;
  if(h==='abre'){if(id!==S.id){const v=leer(CLAVE(id));if(valido(v))abrirViaje({...v,id})}$('viajes').close();scrollTo(0,0)}
  else if(h==='edita'){borrando=null;pintarViajes();formulario(true,id)}
  else if(h==='borra'){formulario(false);borrando=id;pintarViajes();$('l-viajes').querySelector('[data-h=no]').focus()}
  else if(h==='no'){borrando=null;pintarViajes()}
  else if(h==='si'){borrando=null;borrarViaje(id);pintarViajes()}};
function borrarViaje(id){
  const v=id===S.id?S:leer(CLAVE(id)),i=indice();i.orden=i.orden.filter(x=>x!==id);if(i.actual===id)i.actual=null;escribir(INDICE,i);quitar(CLAVE(id));
  if(v)bd(s=>{s.delete(claveInicio(v));for(const p of v.lugares||[])if(p.uid)s.delete('parada:'+p.uid)}).catch(()=>{});
  if(id===S.id){const q=i.orden.map(x=>{const w=leer(CLAVE(x));return w&&{...w,id:x}}).find(valido);abrirViaje(q||viajeNuevo())}
}

// ---- copia: todos los viajes en un archivo, sin fotos ni clips
$('b-copia').onclick=async()=>{guardar();
  const viajes=indice().orden.map(id=>id===S.id?S:leer(CLAVE(id))).filter(valido).map(({inicio,claveInicio,...v})=>({...v,lugares:v.lugares.map(({medio_parada,...p})=>p)}));
  const d=await permisoGuardar;if(!d){tostada(tx('datos.nopudo'));return}
  try{await d.save({filename:`${MARCA.nombre} - ${tx('datos.archivo')}.json`,data:JSON.stringify({formato:'rutamundi-copia/1',viajes},null,1)});tostada(tx('datos.guardada'))}
  catch(e){if(e.code!=='declined')tostada(tx('datos.nopudo'))}};
// Un archivo puede venir de otra persona: solo se toman los campos conocidos y con el tipo esperado.
function revisado(v){
  if(!v||!Array.isArray(v.lugares))return null;const tx1=(s,n)=>typeof s==='string'?s.slice(0,n):'';
  const lugares=v.lugares.slice(0,500).map(p=>{const lat=+p?.lat,lon=+p?.lon,nombre=tx1(p?.nombre,80);if(!nombre||!(Math.abs(lat)<=90&&Math.abs(lon)<=180))return null;
    return{...limpio({id:Number.isInteger(p.id)?p.id:tx1(p.id,80)||`p-${lat},${lon}`,nombre,pais:/^[A-Z]{2}$/.test(p.pais)?p.pais:'',region:tx1(p.region,80),lat,lon,transporte:Object.hasOwn(MEDIOS,p.transporte)?p.transporte:null}),...(/^\d{4}-\d\d(-\d\d)?$/.test(p.fecha)?{fecha:p.fecha}:{})}}).filter(Boolean);
  const estilo=v.estilo&&typeof v.estilo==='object'?Object.fromEntries(Object.entries(v.estilo).filter(([,x])=>typeof x==='boolean'||/^[\w#-]{1,30}$/.test(x))):null;
  return viajeNuevo({nombre:tx1(v.nombre,40),titulo:tx1(v.titulo,80),lugares,...(+v.anio>1900&&+v.anio<2200?{anio:+v.anio}:{}),...(estilo?{estilo}:{})});
}
$('archivo-copia').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let V=[];
  try{const d=JSON.parse(await f.text());V=(Array.isArray(d.viajes)?d.viajes:[d]).map(revisado).filter(v=>v&&v.lugares.length)}catch{}
  if(!V.length){tostada(tx('datos.mala',{app:MARCA.nombre}));return}
  const vacio=!S.lugares.length&&!S.nombre&&!S.titulo&&!S.inicio?S.id:null;
  for(const v of V.slice(1).reverse()){escribir(CLAVE(v.id),v);const i=indice();i.orden.unshift(v.id);escribir(INDICE,i)}
  abrirViaje(V[0]);if(vacio)borrarViaje(vacio);scrollTo(0,0);tostada(tx('datos.abierta',{n:V.length}))};

// ---- idioma
$('app').textContent=MARCA.nombre;$('logo').innerHTML=MARCA.logo;
$('idioma').onchange=e=>ponIdioma(e.target.value);
document.addEventListener('idioma',()=>{verArchivo(archivoInicio);(TODOS||[]).forEach(p=>{if(NOMBRES[p.id])prep(p)});SITIOS.forEach(prep);pintar(false);if($('buscar').open)buscar()});

// ---- arranque
function empezar(d){
  $('idioma').value=idioma();traducir();
  const i=indice();let v=null;
  if(i.orden.length){
    // Si el navegador guarda, lo guardado manda; d solo sirve si no se pudo guardar.
    v=[i.actual,...i.orden].map(id=>{const w=id&&leer(CLAVE(id));return w&&{...w,id}}).find(valido);
  }else{
    // Antes había un solo borrador: pasa a ser el primer viaje. El original no se borra, y su foto sigue en la clave 'inicio'.
    const viejo=leer(VIEJA);if(valido(viejo))v=viajeNuevo({...viejo,ejemplo:false,claveInicio:'inicio'});
  }
  if(!v&&valido(d))v=d.id?d:viajeNuevo({...d,ejemplo:false,claveInicio:'inicio'});
  abrirViaje(v||viajeNuevo());
  fetch('paises.json').then(r=>r.json()).then(t=>{globo.poner(t);mapa.poner(t)}).catch(()=>{});
  cargar();
  document.fonts?.load('14px Banderas','🇩🇴').then(()=>globo.pinta());document.fonts?.load('700 14px Figtree').then(()=>globo.pinta());
}
window.claude?.hot?.snapshot?.(()=>S);
window.claude?.hot?.ready?window.claude.hot.ready(empezar):empezar(window.claude?.hot?.data);
}
