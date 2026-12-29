// Lo que se añade a cada parada: fecha y foto o video. La pantalla para editarlo y su parte en la película.
// En la parada: uid, fecha (null, "AAAA-MM" o "AAAA-MM-DD") y medio_parada (null o {archivo, tipo:"foto"|"clip"}).
// El archivo está en IndexedDB: base travel-wrapped, almacén archivos, clave "parada:"+uid.
const Paradas=(()=>{
  const $=i=>document.getElementById(i),FOTO=2.4,CLIP=4;
  const bd=(f,m='readonly')=>new Promise((ok,no)=>{const r=indexedDB.open('travel-wrapped',1);r.onupgradeneeded=()=>r.result.createObjectStore('archivos');r.onerror=()=>no(r.error);r.onsuccess=()=>{const t=r.result.transaction('archivos',m),q=f(t.objectStore('archivos'));t.oncomplete=()=>{ok(q.result);r.result.close()};t.onerror=t.onabort=()=>{no(t.error);r.result.close()}}});
  const leer=uid=>bd(s=>s.get('parada:'+uid)),borrar=uid=>bd(s=>s.delete('parada:'+uid),'readwrite').catch(()=>{});
  const uid=()=>[...crypto.getRandomValues(new Uint8Array(9))].map(n=>n.toString(36).padStart(2,'0')).join('');

  // ---- fechas
  const partes=f=>/^\d{4}-\d{2}(-\d{2})?$/.test(f||'')?f.split('-').map(Number):null;
  const escribe=(f,o)=>{const p=partes(f);if(!p)return'';return new Intl.DateTimeFormat(idioma(),{timeZone:'UTC',year:'numeric',...o,...(p[2]?{day:'numeric'}:{})}).format(Date.UTC(p[0],p[1]-1,p[2]||1))};
  const fecha=f=>escribe(f,{month:'long'}),corta=f=>escribe(f,{month:'short'});
  // Del primer mes al último con fecha: "enero – julio de 2026"
  function periodo(L){const f=L.map(p=>p.fecha).filter(partes).map(q=>q.slice(0,7)).sort();if(!f.length)return'';
    const d=q=>{const[a,m]=q.split('-');return Date.UTC(a,m-1,1)},F=new Intl.DateTimeFormat(idioma(),{timeZone:'UTC',month:'long',year:'numeric'});
    return f[0]===f.at(-1)?F.format(d(f[0])):F.formatRange?F.formatRange(d(f[0]),d(f.at(-1))):F.format(d(f[0]))+' – '+F.format(d(f.at(-1)))}

  // ---- archivos
  // Abre un video sin esperar para siempre: algunos teléfonos no avisan cuando no pueden.
  function video(b){const v=document.createElement('video'),u=URL.createObjectURL(b);v.muted=v.playsInline=true;v.preload='auto';v.setAttribute('playsinline','');
    const soltar=()=>{v.pause();v.removeAttribute('src');v.load();URL.revokeObjectURL(u)};
    return new Promise((ok,no)=>{const mal=()=>{clearTimeout(t);soltar();no(Error('video'))},t=setTimeout(mal,9000);v.onloadeddata=()=>{clearTimeout(t);v.videoWidth?ok({v,soltar}):mal()};v.onerror=mal;v.src=u;v.load()})}
  function lienzo(im,w,h,tope){const e=Math.min(1,tope/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*e));c.height=Math.max(1,Math.round(h*e));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);return c}
  async function preparar(f){
    if(f.type.startsWith('video/')){(await video(f)).soltar();return f}
    // La foto se guarda reducida: suficiente para el video y ocupa mucho menos.
    const i=await createImageBitmap(f),c=lienzo(i,i.width,i.height,1600);i.close();
    return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('foto')),'image/jpeg',.88))}
  const minis=new Map();
  function mini(id){if(!minis.has(id)){const p=(async()=>{const b=await leer(id);if(!b)return null;
      if(b.type.startsWith('video/')){const{v,soltar}=await video(b),u=lienzo(v,v.videoWidth,v.videoHeight,300).toDataURL('image/jpeg',.8);soltar();return u}
      const i=await createImageBitmap(b),u=lienzo(i,i.width,i.height,300).toDataURL('image/jpeg',.8);i.close();return u})().catch(()=>null);minis.set(id,p)}return minis.get(id)}
  const ponerMinis=raiz=>raiz.querySelectorAll('img[data-mini]').forEach(async m=>{const u=await mini(m.dataset.mini);u?m.src=u:m.remove()});

  // ---- pantalla de una parada
  let act=null,turno=0;
  const opc=(v,t,s)=>`<option value="${v}"${s?' selected':''}>${t}</option>`;
  function campos(){
    const p=partes(act.p.fecha)||[],hoy=new Date().getFullYear(),ano=p[0]||act.ano||hoy,F=new Intl.DateTimeFormat(idioma(),{timeZone:'UTC',month:'long'});
    $('d-mes').innerHTML=opc('',tx('parada.sinmes'),!p[1])+[...Array(12)].map((_,i)=>opc(i+1,F.format(Date.UTC(2024,i,1)),p[1]===i+1)).join('');
    const A=[];for(let a=hoy+2;a>=1950;a--)A.push(a);if(!A.includes(ano))A.push(ano);
    $('d-ano').innerHTML=A.map(a=>opc(a,a,a===ano)).join('');
    const n=p[1]?new Date(Date.UTC(ano,p[1],0)).getUTCDate():31;
    $('d-dia').innerHTML=opc('',tx('parada.sindia'),!p[2])+[...Array(n)].map((_,i)=>opc(i+1,i+1,p[2]===i+1)).join('');$('d-dia').disabled=!p[1];
    // Aviso suave si la fecha queda antes que la de una parada anterior
    const b=act.previas.filter(q=>partes(q.fecha)).at(-1),k=b&&act.p.fecha?Math.min(b.fecha.length,act.p.fecha.length):0;
    $('d-aviso').textContent=k&&act.p.fecha.slice(0,k)<b.fecha.slice(0,k)?tx('parada.antes',{nombre:b.nombre}):'';
  }
  function verMedio(msj=''){
    const m=act.p.medio_parada,id=act.p.uid;$('d-l-archivo').textContent=tx(m?'parada.cambiar':'parada.elegir');$('d-quitar').hidden=!m;$('d-msj').textContent=msj;
    $('d-marco').hidden=!m;$('d-marco').replaceChildren();
    if(m)mini(id).then(u=>{if(act?.p.uid!==id||!u||act.p.medio_parada!==m)return;const i=new Image();i.alt=tx('parada.'+m.tipo);i.src=u;$('d-marco').replaceChildren(i)})}
  function abrir(p,previas,cambio){turno++;act={p,previas,cambio,ano:partes(previas.filter(q=>partes(q.fecha)).at(-1)?.fecha)?.[0]};
    $('d-nombre').textContent=(bandera(p.pais)+' '+p.nombre).trim();campos();verMedio();$('parada').showModal();$('d-nombre').focus({preventScroll:true})}
  const aplicar=c=>{Object.assign(act.p,c);act.cambio(c)};
  function alFecha(){const m=+$('d-mes').value,a=+$('d-ano').value,d=+$('d-dia').value,D2=n=>String(n).padStart(2,'0');act.ano=a;
    const tope=m?new Date(Date.UTC(a,m,0)).getUTCDate():0;aplicar({fecha:m?`${a}-${D2(m)}${d?'-'+D2(Math.min(d,tope)):''}`:null});campos()}
  async function alArchivo(e){const f=e.target.files[0];e.target.value='';if(!f||!act)return;const yo=++turno,mio=act,sigue=()=>yo===turno&&act===mio;
    if(!/^(image|video)\//.test(f.type)){verMedio(tx('parada.tipo'));return}
    $('d-msj').textContent=tx('parada.preparando');let b;
    try{b=await preparar(f)}catch{if(sigue())verMedio(tx('parada.noabre'));return}
    if(!sigue())return;
    try{await bd(s=>s.put(b,'parada:'+mio.p.uid),'readwrite')}catch{if(sigue())verMedio(tx('parada.nocabe'));return}
    minis.delete(mio.p.uid);const c={medio_parada:{archivo:f.name,tipo:f.type.startsWith('video/')?'clip':'foto'}};Object.assign(mio.p,c);mio.cambio(c);if(act===mio)verMedio()}
  document.addEventListener('DOMContentLoaded',()=>{
    for(const i of['d-mes','d-ano','d-dia'])$(i).onchange=alFecha;$('d-archivo').onchange=alArchivo;
    $('d-quitar').onclick=()=>{const id=act.p.uid;turno++;aplicar({medio_parada:null});minis.delete(id);borrar(id);verMedio();$('d-archivo').focus()};
    $('d-listo').onclick=()=>$('parada').close();$('parada').addEventListener('close',()=>act=null)});
  // Paradas borradas: su archivo se quita cuando ya no se puede deshacer y ningún viaje guardado la usa.
  function olvidar(ids){if(ids.length)setTimeout(()=>{for(const id of ids){try{if(Object.values({...localStorage}).some(v=>v.includes(id)))continue}catch{continue}minis.delete(id);borrar(id)}},15000)}

  // ---- en la película
  // Devuelve, por cada parada, null o {tipo, w, h, dura, cuadro()} con lo que toca dibujar.
  async function cargar(ruta){
    const o=[];for(const p of ruta.lugares){let m=null;
      if(p.medio_parada&&p.uid)try{const b=await leer(p.uid);
        if(b?.type.startsWith('video/')){
          const{v,soltar}=await video(b),muestra=lienzo(v,v.videoWidth,v.videoHeight,900),d=isFinite(v.duration)&&v.duration>0?v.duration:CLIP;soltar();
          // Solo hay un video abierto cerca de su momento: un teléfono no aguanta muchos a la vez.
          let vivo=null,abre=null;
          m={tipo:'clip',w:muestra.width,h:muestra.height,largo:d,dura:Math.max(1.6,Math.min(CLIP,d))+.5,cuadro:()=>vivo&&vivo.v.readyState>=2?vivo.v:muestra,get v(){return vivo?.v},
            abrir:()=>abre??=video(b).then(r=>{if(!abre){r.soltar();return null}return vivo=r},()=>null),cerrar(){abre=null;vivo?.soltar();vivo=null}};
        }else if(b){const i=await createImageBitmap(b);m={tipo:'foto',w:i.width,h:i.height,dura:FOTO,cuadro:()=>i,cerrar(){},abrir:async()=>{}, fin:()=>i.close()}}
      }catch{}
      o.push(m)}
    return o}
  const enClip=(q,s)=>{const t=Math.max(0,s-q.t0),m=Math.min(CLIP,q.m.largo);return Math.min(q.m.largo-.05,m>.1?t%m:0)};
  // Reproducción normal: abre el video un poco antes, lo pone a andar en su momento y lo suelta después.
  function ritmo(pausas,s,va){for(const q of pausas||[]){if(q.m.tipo!=='clip')continue;const v=q.m.v,cerca=s>q.t0-3&&s<q.t1+.2;
    if(!cerca){q.m.cerrar();continue}q.m.abrir();if(!v)continue;
    if(s>=q.t0&&s<q.t1&&va){const t=enClip(q,s);if(Math.abs(v.currentTime-t)>.4&&!v.seeking)v.currentTime=t;if(v.paused)v.play().catch(()=>{})}
    else{if(!v.paused)v.pause();const t=s>=q.t0&&s<q.t1?enClip(q,s):0;if(Math.abs(v.currentTime-t)>.15&&!v.seeking){v.onseeked=()=>document.dispatchEvent(new Event('cuadro'));v.currentTime=t}}}}
  // Para grabar o saltar a un momento: deja puesto el cuadro exacto antes de pintar.
  async function exacto(pausas,s,saltar){for(const q of pausas||[]){if(q.m.tipo!=='clip')continue;if(s<q.t0||s>=q.t1){q.m.cerrar();continue}
    const r=await q.m.abrir();if(r){r.v.pause();await saltar(r.v,enClip(q,s))}}}
  const soltar=pausas=>{for(const q of pausas||[]){q.m.cerrar();q.m.fin?.()}};

  // ---- totales extra
  function records(L,km,conKm){
    let largo=null;for(let i=1;i<L.length;i++)if(!largo||L[i].km>largo.km)largo={de:L[i-1].nombre,a:L[i].nombre,pais_de:L[i-1].pais,pais_a:L[i].pais,km:L[i].km};
    const v=[];for(const p of L){const q=v.find(q=>conKm(q.p,p)<.05);q?q.veces++:v.push({p,veces:1})}
    const m=v.reduce((a,b)=>b.veces>a.veces?b:a,{veces:1});
    return{viaje_mas_largo:largo,mas_visitado:m.p?{nombre:m.p.nombre,pais:m.p.pais,veces:m.veces}:null,vueltas_tierra:+(km/40075).toFixed(2)}}
  const vueltas=n=>n<.01?'':num(n,n<.1?2:1);
  // Renglones [etiqueta, valor], los mismos en la pantalla y al final del video.
  function filas(T){const o=[],l=T.viaje_mas_largo,m=T.mas_visitado,b=c=>c?bandera(c)+' ':'';
    if(l&&T.tramos>1)o.push([tx('parada.largo'),`${b(l.pais_de)}${l.de} → ${b(l.pais_a)}${l.a}`,tx('parada.km',{km:num(l.km,l.km<10?1:0)})]);
    if(m)o.push([tx('parada.visitado'),b(m.pais)+m.nombre,tx('parada.veces',{n:m.veces})]);
    const v=vueltas(T.vueltas_tierra||0);if(v)o.push([tx('parada.vueltas'),v,'']);return o}
  return{uid,fecha,corta,periodo,abrir,ponerMinis,olvidar,cargar,ritmo,exacto,soltar,records,filas};
})();
