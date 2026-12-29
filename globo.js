// Globo dibujado en un canvas: gira, se acerca y pinta la ruta. Lo usan la pantalla principal y el mapa para marcar un punto.
const RAD=Math.PI/180;
const bandera=c=>/^[A-Z]{2}$/.test(c||'')?String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt())):'';
function crearGlobo(cv,{zoom=false,alMover}={}){
  const x=cv.getContext('2d'),pr=d3.geoOrthographic().clipAngle(90).precision(.6),path=d3.geoPath(pr,x);
  const g={lon:-70,lat:15,k:1,paises:null,visitados:new Set(),puntos:[],tramos:[],ciudades:null,estilo:estiloDe()};
  let W=0,H=0,D=1,pend=0,anim=0;
  const base=()=>Math.min(W,H)*.46;
  g.pinta=()=>{if(!pend)pend=requestAnimationFrame(()=>{pend=0;dibuja()})};
  function medir(){const r=cv.getBoundingClientRect();if(!r.width)return;D=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;cv.width=W*D;cv.height=H*D;dibuja()}
  const tam=new ResizeObserver(medir);tam.observe(cv);
  const px=p=>{const v=d3.geoDistance([g.lon,g.lat],[p.lon,p.lat])<Math.PI/2;return v?pr([p.lon,p.lat]):null};
  function dibuja(){
    if(!W)return;
    const R=base()*g.k;
    x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,W,H);
    pr.rotate([-g.lon,-g.lat]).scale(R).translate([W/2,H*(zoom?.5:.55)]).clipExtent([[-20,-20],[W+20,H+20]]);
    const c=pr.translate();
    // En satélite se usan los colores de siempre; los demás mapas traen los suyos.
    const e=g.estilo,sat=e.mapa==='satelite',mar=x.createRadialGradient(c[0],c[1],R*.2,c[0],c[1],R);mar.addColorStop(0,sat?'#1560bd':e.mar);mar.addColorStop(1,sat?'#0c3f88':e.mar);
    x.beginPath();x.arc(c[0],c[1],R,0,7);x.fillStyle=mar;x.fill();x.strokeStyle=sat?'#4da3ff':e.aire;x.lineWidth=2;x.stroke();
    if(g.paises){
      x.beginPath();path(g.tierra);x.fillStyle=sat?'#3a7348':e.tierra;x.fill();
      const v=g.paises.filter(f=>g.visitados.has(f.properties.cc));
      if(v.length){x.beginPath();v.forEach(f=>path(f));x.globalAlpha=sat?1:.5;x.fillStyle=sat?'#8fc4b8':e.pais;x.fill();x.globalAlpha=1}
      x.beginPath();path(g.bordes);x.strokeStyle=sat?'#ffffff55':e.borde+'77';x.lineWidth=.8;x.stroke();
      if(v.length){x.beginPath();v.forEach(f=>path(f));x.strokeStyle='#fff';x.lineWidth=1.2;x.stroke()}
    }
    const veces={};
    for(const t of g.tramos){
      const clave=[t.a.lon+','+t.a.lat,t.b.lon+','+t.b.lat].join('>'),n=veces[clave]=(veces[clave]||0)+1;
      const it=d3.geoInterpolate([t.a.lon,t.a.lat],[t.b.lon,t.b.lat]),N=48,q=[];
      for(let i=0;i<=N;i++){const s=it(i/N);q.push(d3.geoDistance([g.lon,g.lat],s)<Math.PI/2?pr(s):null)}
      const A=q[0]||q.find(Boolean),B=q[N]||[...q].reverse().find(Boolean);if(!A||!B)continue;
      const dx=B[0]-A[0],dy=B[1]-A[1];
      x.beginPath();let pen=0;
      q.forEach((s,i)=>{if(!s){pen=0;return}const h=Math.sin(Math.PI*i/N)*(.06+.07*n);const X=s[0]+dy*h,Y=s[1]-dx*h;pen?x.lineTo(X,Y):x.moveTo(X,Y);pen=1});
      x.lineCap='round';x.strokeStyle='#0005';x.lineWidth=5;x.stroke();x.strokeStyle=t.color;x.lineWidth=2.8;x.stroke();
    }
    const cajas=[];
    const letrero=(p,fuerte)=>{
      const s=px(p);if(!s||s[0]<-10||s[0]>W+10||s[1]<-10||s[1]>H+10)return;
      if(fuerte||p.punto){x.beginPath();x.arc(s[0],s[1],fuerte?4:2.5,0,7);x.fillStyle='#fff';x.fill()}
      x.font=(fuerte?'700 14px':'600 13px')+' '+e.familia;
      const tx=(fuerte?bandera(p.pais)+' ':'')+p.nombre,w=x.measureText(tx).width+(fuerte?16:4),h=fuerte?25:17;
      for(const [ox,oy] of [[-w/2,-h-8],[-w/2,9],[10,-h/2],[-w-10,-h/2]]){
        const X=s[0]+ox,Y=s[1]+oy;
        if(X<4||X+w>W-4||Y<(zoom?4:100)||Y+h>H-4||cajas.some(b=>X<b[0]+b[2]+3&&X+w+3>b[0]&&Y<b[1]+b[3]+2&&Y+h+2>b[1]))continue;
        cajas.push([X,Y,w,h]);
        if(fuerte){x.beginPath();x.roundRect?x.roundRect(X,Y,w,h,6):x.rect(X,Y,w,h);x.fillStyle=e.placa+'dd';x.fill()}
        else{x.lineWidth=3;x.strokeStyle='#12391fcc';x.lineJoin='round';x.strokeText(tx,X+2,Y+13)}
        x.fillStyle='#fff';x.fillText(tx,X+(fuerte?8:2),Y+(fuerte?17:13));return}
    };
    g.puntos.forEach(p=>letrero(p,1));
    if(zoom&&g.ciudades&&g.k>2.5){
      const a=Math.min(60,Math.hypot(W,H)/2/R/RAD),co=Math.max(.2,Math.cos(g.lat*RAD));let n=0;
      for(const p of g.ciudades){if(!g.puntos.some(q=>q.id===p.id)&&Math.abs(p.lat-g.lat)<a&&Math.abs(((p.lon-g.lon+540)%360)-180)<a/co){p.punto=1;letrero(p,0);if(++n>26)break}}
    }
  }
  g.poner=t=>{g.paises=topojson.feature(t,t.objects.countries).features;g.tierra=topojson.merge(t,t.objects.countries.geometries);g.bordes=topojson.mesh(t,t.objects.countries,(a,b)=>a!==b);g.pinta()};
  g.ir=(lon,lat,k,ya)=>{
    cancelAnimationFrame(anim);const a=[g.lon,g.lat],k0=g.k,it=d3.geoInterpolate(a,[lon,lat]);
    if(ya||matchMedia('(prefers-reduced-motion:reduce)').matches||!W){g.lon=lon;g.lat=lat;g.k=k;g.pinta();return}
    const t0=performance.now(),f=t=>{const u=Math.min(1,Math.max(0,(t-t0)/700)),e=1-Math.pow(1-u,3),p=u<1?it(e):[lon,lat];g.lon=p[0];g.lat=p[1];g.k=k0*Math.pow(k/k0,e);dibuja();if(u<1)anim=requestAnimationFrame(f)};
    anim=requestAnimationFrame(f)};
  g.encuadrar=ya=>{
    const P=g.puntos;if(!P.length)return g.ir(-70,15,1,ya);
    let v=[0,0,0];for(const p of P){const a=p.lat*RAD,o=p.lon*RAD;v[0]+=Math.cos(a)*Math.cos(o);v[1]+=Math.cos(a)*Math.sin(o);v[2]+=Math.sin(a)}
    const m=Math.hypot(...v);let c=m<.05*P.length?[P[0].lon,P[0].lat]:[Math.atan2(v[1],v[0])/RAD,Math.asin(v[2]/m)/RAD];
    c[1]=Math.max(-70,Math.min(70,c[1]));
    const d=Math.max(...P.map(p=>d3.geoDistance(c,[p.lon,p.lat])));
    g.ir(c[0],c[1],P.length<2?3:Math.max(1,Math.min(14,d>1.3?1:.72/Math.sin(d))),ya)};
  const dedos=new Map();let dist=0;
  cv.addEventListener('pointerdown',e=>{cancelAnimationFrame(anim);dedos.set(e.pointerId,[e.clientX,e.clientY]);dist=0;cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{const a=dedos.get(e.pointerId);if(!a)return;
    const b=[e.clientX,e.clientY],f=1/(base()*g.k)/RAD/dedos.size;
    g.lon=((g.lon-(b[0]-a[0])*f/Math.max(.25,Math.cos(g.lat*RAD))+540)%360)-180;
    if(zoom||e.pointerType==='mouse')g.lat=Math.max(-85,Math.min(85,g.lat+(b[1]-a[1])*f));
    dedos.set(e.pointerId,b);
    if(zoom&&dedos.size===2){const[p,q]=[...dedos.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(dist)g.k=Math.max(1,Math.min(400,g.k*d/dist));dist=d}
    g.pinta();alMover&&alMover()});
  for(const ev of['pointerup','pointercancel'])cv.addEventListener(ev,e=>{dedos.delete(e.pointerId);dist=0});
  g.acercar=f=>{g.k=Math.max(1,Math.min(400,g.k*f));g.pinta();alMover&&alMover()};
  if(zoom)cv.addEventListener('wheel',e=>{e.preventDefault();g.acercar(Math.exp(-e.deltaY*.002))},{passive:false});
  return g;
}
