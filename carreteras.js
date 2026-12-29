// Kilómetros por carretera, calculados en el propio teléfono con un mapa de carreteras que viene con la página
// (carpeta carreteras/). No se envía ningún lugar a ningún servicio. Este archivo hace dos papeles:
// en la página ofrece Carreteras.km(a,b); en un hilo aparte (Worker) baja las zonas necesarias y busca la ruta.
{
const RT=6371,G=Math.PI/180;
const recta=(a,b)=>{const p=Math.sin((b.lat-a.lat)*G/2)**2+Math.cos(a.lat*G)*Math.cos(b.lat*G)*Math.sin((b.lon-a.lon)*G/2)**2;return 2*RT*Math.asin(Math.min(1,Math.sqrt(p)))};
const enPagina=typeof document!=='undefined';

if(enPagina){
  const CLAVE='travel-wrapped-carreteras-1',clave=(a,b)=>[a,b].map(p=>(+p.lat).toFixed(3)+','+(+p.lon).toFixed(3)).sort().join('|');
  let mem={};try{mem=JSON.parse(localStorage.getItem(CLAVE))||{}}catch{}
  const cola=new Map();let obrero=null,roto=false,n=0,esperan=[];
  const avisar=()=>{if(cola.size)return;for(const f of esperan.splice(0))f();document.dispatchEvent(new Event('carreteras'))};
  const rendir=()=>{roto=true;obrero?.terminate();obrero=null;cola.clear();avisar()};
  function pedir(k,a,b){
    if(roto||[...cola.values()].some(q=>q===k))return;
    if(!obrero)try{obrero=new Worker('carreteras.js');obrero.onerror=rendir;
      obrero.onmessage=({data:{id,km}})=>{const q=cola.get(id);cola.delete(id);
        // km: número; null si no hay carretera entre los dos; undefined si falló la descarga (se vuelve a intentar otro día).
        if(q&&km!==undefined){mem[q]=km;try{const e=Object.entries(mem);if(e.length>600)mem=Object.fromEntries(e.slice(-400));localStorage.setItem(CLAVE,JSON.stringify(mem))}catch{}}else if(q)fallidos.add(q);avisar()}}
    catch{rendir();return}
    cola.set(++n,k);obrero.postMessage({id:n,a:{lat:a.lat,lon:a.lon},b:{lat:b.lat,lon:b.lon}});
  }
  const fallidos=new Set();
  window.Carreteras={
    TIERRA:new Set(['carro','autobus','moto','bici','pie','tren']),
    // Devuelve los km por carretera, o null si no hay o aún no se sabe (y entonces los pide y avisa con el evento "carreteras").
    km(a,b){const k=clave(a,b);if(k in mem)return mem[k];if(recta(a,b)<1||fallidos.has(k))return null;pedir(k,a,b);return null},
    get ocupado(){return cola.size>0},
    // Espera a que termine lo pendiente, con un tope.
    listo:(tope=8000)=>!cola.size?Promise.resolve():new Promise(ok=>{esperan.push(ok);setTimeout(ok,tope)})
  };
}else{
  // fino: todas las vías hasta terciarias, para trayectos cortos; grueso: vías principales, para los largos.
  const NIV={fino:{dir:'fino/',T:8,Q:2500},grueso:{dir:'grueso/',T:10,Q:3000}};
  const LET={};[...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'].forEach((c,i)=>LET[c.charCodeAt(0)]=i);
  const paquetes=new Map();let lista=null;
  async function zona(niv,x,y){
    if(!lista)lista=fetch('carreteras/lista.json').then(r=>{if(!r.ok)throw Error('red');return r.json()}).catch(e=>{lista=null;throw e});
    // Las zonas vienen juntas en paquetes: lista.json dice en cuál está cada una, desde dónde y cuánto ocupa.
    const q=(await lista)[niv.dir+x+'-'+y];if(!q)return'';const k=q[0];
    if(!paquetes.has(k)){if(paquetes.size>24)paquetes.delete(paquetes.keys().next().value);const p=fetch('carreteras/'+k+'.txt').then(r=>{if(!r.ok)throw Error('red');return r.text()});paquetes.set(k,p);p.catch(()=>paquetes.delete(k))}
    return(await paquetes.get(k)).substr(q[1],q[2])}
  async function buscar(a,b,niv){
    const d=recta(a,b),{T,Q}=niv,M=Math.min(3,.35+d*.0022),t=new Set();
    // zonas a lo largo de la recta, con margen a los lados
    const pasos=Math.max(1,Math.ceil(d/60));let dl=((b.lon-a.lon+540)%360)-180;
    for(let i=0;i<=pasos;i++){const la=a.lat+(b.lat-a.lat)*i/pasos,lo=a.lon+dl*i/pasos,c=Math.max(.2,Math.cos(la*G));
      for(const u of[-1,0,1])for(const v of[-1,0,1]){const X=((lo+v*M/c+540)%360+360)%360,Y=la+u*M+90;if(Y>=0&&Y<180)t.add(Math.floor(X/T)+' '+Math.floor(Y/T))}}
    const txt=await Promise.all([...t].map(z=>zona(niv,...z.split(' ')))),id=new Map(),lat=[],lon=[],A=[],B=[],L=[],F=[];
    const E=Q/1e6,nodo=(x,y)=>{const k=x*2097152+y;let i=id.get(k);if(i===undefined){id.set(k,i=lat.length);lat.push((y+.5)*E-90);lon.push((x+.5)*E-180)}return i};
    for(const s of txt){let i=0,x=0,y=0;const u=()=>{let r=0,m=1,c;do{c=LET[s.charCodeAt(i++)];r+=(c&31)*m;m*=32}while(c&32);return r},z=()=>{const r=u();return r%2?-(r+1)/2:r/2};
      while(i<s.length){x+=z();y+=z();const X=x+z(),Y=y+z();A.push(nodo(x,y));B.push(nodo(X,Y));L.push(u()*.02);F.push(.7+u()*.025)}}
    const n=lat.length;if(!n)return null;
    const ini=new Int32Array(n+2);for(let i=0;i<A.length;i++){ini[A[i]+1]++;ini[B[i]+1]++}for(let i=0;i<n;i++)ini[i+1]+=ini[i];
    const pos=ini.slice(),ady=new Int32Array(A.length*2),lar=new Float32Array(A.length*2),cos=new Float32Array(A.length*2);
    for(let i=0;i<A.length;i++){let p=pos[A[i]]++;ady[p]=B[i];lar[p]=L[i];cos[p]=L[i]*F[i];p=pos[B[i]]++;ady[p]=A[i];lar[p]=L[i];cos[p]=L[i]*F[i]}
    // Enganche: las vías más cercanas al lugar, no solo una, por si la primera es un camino suelto.
    const cerca=p=>{const q=[];for(let i=0;i<n;i++)if(Math.abs(lat[i]-p.lat)<.35){const k=recta(p,{lat:lat[i],lon:lon[i]});if(k<25)q.push([k,i])}q.sort((r,s)=>r[0]-s[0]);if(!q.length)return[];const m=Math.max(2,q[0][0]*1.6);return q.filter(r=>r[0]<=m).slice(0,40)};
    const sal=cerca(a),lle=new Map(cerca(b).map(([k,i])=>[i,k*1.3]));if(!sal.length||!lle.size)return null;
    // A* con montón binario. Se busca la ruta más cómoda (cuenta menos una autopista que un camino) y se devuelven sus km.
    const D=new Float64Array(n).fill(Infinity),K=new Float64Array(n),hecho=new Uint8Array(n),h=[],P=[];
    const mete=(f,i)=>{let k=h.length;h.push(i);P.push(f);while(k){const q=k-1>>1;if(P[q]<=f)break;h[k]=h[q];P[k]=P[q];k=q}h[k]=i;P[k]=f};
    const saca=()=>{const r=h[0],f=P.pop(),i=h.pop(),m=h.length;if(m){let k=0;while(1){let c=2*k+1;if(c>=m)break;if(c+1<m&&P[c+1]<P[c])c++;if(P[c]>=f)break;h[k]=h[c];P[k]=P[c];k=c}h[k]=i;P[k]=f}return r};
    const H=i=>recta({lat:lat[i],lon:lon[i]},b)*.7;
    for(const[k,i]of sal){D[i]=k*1.6;K[i]=k*1.3;mete(D[i]+H(i),i)}
    let mejor=Infinity,largo=0;
    while(h.length){if(P[0]>=mejor)break;const i=saca();if(hecho[i])continue;hecho[i]=1;if(lle.has(i)){const f=lle.get(i),c=D[i]+f*1.25;if(c<mejor){mejor=c;largo=K[i]+f}}
      for(let p=ini[i];p<ini[i+1];p++){const j=ady[p],k=D[i]+cos[p];if(k<D[j]){D[j]=k;K[j]=K[i]+lar[p];mete(k+H(j),j)}}}
    // Un rodeo enorme suele querer decir que en medio hay mar o falta un trozo: mejor no inventar.
    return mejor<Infinity&&largo<Math.max(d*4,d+40)?Math.max(d,largo):null;
  }
  async function km(a,b){const d=recta(a,b);if(d>6000)return null;
    if(d<=350){const r=await buscar(a,b,NIV.fino);if(r!==null)return r}
    return buscar(a,b,NIV.grueso)}
  let turno=Promise.resolve();
  onmessage=({data:{id,a,b}})=>{turno=turno.then(async()=>{let r;try{r=await km(a,b);if(r!==null)r=+r.toFixed(1)}catch{}postMessage({id,km:r})})};
}
}
