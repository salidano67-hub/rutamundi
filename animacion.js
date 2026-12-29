// Película de la ruta: portada, recorrido por el globo y totales. pinta(t) dibuja el segundo t exacto,
// sin depender de los cuadros anteriores: así se puede pausar, saltar y grabar cuadro a cuadro (video.js).
// Entrada: el formato travel-wrapped/1 (ver FORMATO.md). Unidades de dibujo: 360 x 640.
function crearPelicula(cv,ruta,{medio=null,iconos={},medios=[]}={}){
  const AN=360,AL=640,F=1015,R=6371,CY=.47,x=cv.getContext('2d'),L=ruta.lugares,T=ruta.totales,ES=estiloDe(ruta.estilo);
  const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),sua=u=>{u=lim(u,0,1);return u*u*(3-2*u)},mez=(a,b,u)=>a+(b-a)*u,paso=(t,a,b)=>sua((t-a)/(b-a));
  const pt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],uni=a=>{const m=Math.hypot(...a)||1;return[a[0]/m,a[1]/m,a[2]/m]};
  const vec=(lon,lat)=>{const a=lat*RAD,o=lon*RAD;return[Math.cos(a)*Math.cos(o),Math.cos(a)*Math.sin(o),Math.sin(a)]};
  const miles=n=>num(n),kmTxt=(n,tot=n)=>num(n,tot<10?1:0);
  const letra=(p,t)=>`${p} ${t*ES.k}px ${ES.familia}`;
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);

  // ---- guion: cuánto dura cada tramo y qué tan cerca va la cámara
  const veces={},V=L.map(p=>vec(p.lon,p.lat)),tramos=L.slice(1).map((b,i)=>{
    const a=L[i],k=[a.nombre,b.nombre].sort().join('|')+[a.lat+b.lat,a.lon+b.lon],n=veces[k]=(veces[k]||0)+1,ang=Math.acos(lim(pt(V[i],V[i+1]),-1,1));
    let lado=cruz(V[i],V[i+1]);lado=Math.hypot(...lado)<1e-9?[0,0,1]:uni(lado);
    return{a,b,A:V[i],B:V[i+1],n,ang,lado,km:b.km,color:ES.ruta[i%ES.ruta.length],medio:b.transporte,cambia:a.pais!==b.pais&&!!b.pais,d:b.km<300?.86:1.25+.55*Math.min(1,b.km/4000)};
  });
  const suma=tramos.reduce((s,t)=>s+t.d,0),rit=suma>38?Math.max(.55,38/suma):1;
  // Parada con foto o video: la cámara espera al llegar. t.tv es el fin del viaje y t.t1 el fin de la espera.
  const espera=i=>medios[i]?.dura||0,pausas=[],hayMas=Paradas.filas(ruta.totales).length>0;
  const INI=2,ENTRA=1+espera(0),SALE=1.3,FIN=hayMas?4.4:1.8;let c=INI+ENTRA;if(medios[0])pausas.push({i:0,m:medios[0],t0:INI+1,t1:c});
  tramos.forEach((t,i)=>{t.d*=rit;t.t0=c;c+=t.d;t.tv=c;c+=espera(i+1);t.t1=c;if(medios[i+1])pausas.push({i:i+1,m:medios[i+1],t0:t.tv-.12*t.d,t1:c})});
  const tFin=c,dur=c+SALE+FIN;
  const ancho=L.map((_,i)=>lim(2.4*Math.min(i?tramos[i-1].km:1e9,i<tramos.length?tramos[i].km:1e9),260,2400));
  const LEJOS=13000;
  let m=[0,0,0];V.forEach(v=>v.forEach((q,i)=>m[i]+=q));
  const cenFin=Math.hypot(...m)<.05*L.length?[L[0].lon,lim(L[0].lat,-40,40)]:[Math.atan2(m[1],m[0])/RAD,lim(Math.asin(uni(m)[2])/RAD,-40,40)];
  const girar=(a,b,u)=>[a[0]+(((b[0]-a[0]+540)%360+360)%360-180)*u,a[1]+(b[1]-a[1])*u];
  const enArco=(t,u)=>{const s=Math.sin(t.ang);if(s<1e-6)return t.A;const p=Math.sin((1-u)*t.ang)/s,q=Math.sin(u*t.ang)/s;return[0,1,2].map(i=>t.A[i]*p+t.B[i]*q)};
  const ll=v=>[Math.atan2(v[1],v[0])/RAD,Math.asin(lim(v[2],-1,1))/RAD];
  for(const t of tramos){let M=0;for(let i=0;i<=20;i++)M=Math.max(M,Math.abs(ll(enArco(t,i/20))[1]));t.polar=M>62}
  // Punto del recorrido a la altura h (el arco se despega del suelo; si el tramo se repite, se separa hacia un lado).
  function punto(t,u,suelo){
    const p=enArco(t,u),s=Math.sin(Math.PI*u),l=s*t.ang*(.035+.045*(t.n-1)),h=suelo?0:s*Math.min(.09,t.ang*.17);
    const q=uni([0,1,2].map(i=>p[i]+t.lado[i]*l));return q.map(v=>v*(1+h));
  }
  const avance=(t,s)=>sua((s-t.t0)/(t.tv-t.t0)/.86);
  function plano(s){
    const P=i=>[L[i].lon,L[i].lat];
    if(s<INI+ENTRA){const u=paso(s,medio?INI-.5:.2,INI+1);const p0=[P(0)[0]-(1-u)*38,mez(lim(P(0)[1],-35,35),P(0)[1],u)];return[...p0,Math.exp(mez(Math.log(LEJOS),Math.log(ancho[0]),u))]}
    if(s>=tFin){const u=paso(s,tFin,tFin+SALE),p=girar(P(L.length-1),cenFin,u),g=Math.max(0,s-tFin-SALE)*2;return[p[0]+g,p[1],Math.exp(mez(Math.log(ancho.at(-1)),Math.log(LEJOS),u))]}
    const i=Math.max(0,tramos.findIndex(t=>s<t.t1)),t=tramos[i],u=avance(t,s),a=Math.log(ancho[i]),b=Math.log(ancho[i+1]);
    const med=Math.log(Math.min(7500,Math.max(t.km*.95,260))),z=mez(a,b,u)+Math.sin(Math.PI*u)*Math.max(0,med-(a+b)/2);
    const p=t.polar?girar(P(i),P(i+1),u):ll(enArco(t,u));return[p[0],p[1],Math.exp(z)];
  }

  // ---- cámara
  let C,der,arr,fr;
  function camara([lon,lat,s]){
    lat=lim(lat,-84,84);
    const up=vec(lon,lat),n=vec(lon,lat+90),d=s/R*F/AN,p=40*(1-lim(Math.log(s/400)/Math.log(LEJOS/400),0,1)**2.4)*RAD;
    C=up.map((v,i)=>v+d*(Math.cos(p)*v-Math.sin(p)*n[i]));fr=uni(up.map((v,i)=>v-C[i]));der=uni(cruz(n,up));arr=cruz(der,fr);
  }
  const NEAR=.004;
  const aCam=p=>{const q=[p[0]-C[0],p[1]-C[1],p[2]-C[2]];return[pt(q,der),pt(q,arr),pt(q,fr)]};
  const aPan=q=>[AN/2+F*q[0]/q[2],AL*CY-F*q[1]/q[2]];
  function visible(p){const d=[p[0]-C[0],p[1]-C[1],p[2]-C[2]],a=pt(d,d),b=pt(C,d),k=pt(C,C)-1,D=b*b-a*k;if(D<=0)return true;const r=(-b-Math.sqrt(D))/a;return r>.9995||r<0}
  const pan=p=>{if(!visible(p))return null;const q=aCam(p);return q[2]>NEAR?aPan(q):null};

  // ---- globo satelital (WebGL)
  const gcv=document.createElement('canvas'),gl=gcv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
  let prog,cielo,base=null;const trozos=[];
  // 0: imagen satelital; 1: de noche, con las luces de las ciudades; 2: mapa dibujado (los colores ya vienen en la textura).
  const MODO={satelite:0,noche:1}[ES.mapa]??2;
  if(gl){
    const pr=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;'+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);return p};
    const cab='uniform vec3 C,der,arr,fr;uniform vec4 k;';
    prog=pr(cab+`in vec3 p;in vec2 uv;out vec2 t;out vec3 q;void main(){t=uv;q=p;vec3 d=p-C;float z=dot(d,fr);gl_Position=vec4(dot(d,der)*k.x,dot(d,arr)*k.y+z*k.z,0.,z);}`,
      cab+`in vec2 t;in vec3 q;uniform sampler2D s,l;uniform int modo;uniform vec4 lu;uniform vec3 aire;out vec4 o;void main(){vec3 c=texture(s,t).rgb;float b=max(0.,dot(normalize(C-q),normalize(q)));
        if(modo==1){float g=dot(c,vec3(.3,.55,.15));c/=1.+1.6*g*g;g/=1.+1.6*g*g;c=mix(vec3(g),c,.45)*vec3(.30,.40,.74)*.62+vec3(.008,.014,.04);
          vec2 w=t*lu.xy+lu.zw;float n=max(0.,texture(l,w).r-.07),h=max(0.,texture(l,w,2.5).r-.05),m=max(0.,texture(l,w,4.5).r-.04);c+=vec3(1.,.80,.46)*n*1.5+vec3(1.,.58,.22)*(h*.85+m*.7);}
        if(modo==0){float m=max(c.r,max(c.g,c.b));c*=1.16/(1.+.36*m*m*m);c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.08);}
        c=mix(c,aire,pow(1.-b,5.)*(modo==2?.3:.55));o=vec4(c*mix(modo==2?.8:.62,1.,smoothstep(0.,.35,b)),1.);}`);
    cielo=pr(cab+`in vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}`,
      cab+`in vec2 v;uniform vec3 aire,fondo;out vec4 o;void main(){vec3 d=normalize(fr+der*v.x/k.x+arr*(v.y-k.z)/k.y);float b=-dot(C,d);float h=length(C+d*b)-1.;float a=b>0.?exp(-max(h,0.)*38.)*.5:0.;o=vec4(mix(fondo,aire,a),1.);}`);
    cielo.b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,cielo.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  }
  const AIRE=rgb(ES.aire),FONDO=rgb(ES.fondo);
  function malla(lo0,la1,lo1,la0,n,m){
    const v=[],ix=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){v.push(...vec(mez(lo0,lo1,i/n),mez(la1,la0,j/m)),i/n,j/m);if(i<n&&j<m){const a=j*(n+1)+i,b=a+n+1;ix.push(a,b,a+1,a+1,b,b+1)}}
    const b=gl.createBuffer(),e=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);return{b,e,n:ix.length};
  }
  function textura(im){
    const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);
    const a=gl.getExtension('EXT_texture_filter_anisotropic');if(a)gl.texParameterf(gl.TEXTURE_2D,a.TEXTURE_MAX_ANISOTROPY_EXT,8);return t;
  }
  function globo(){
    gl.viewport(0,0,gcv.width,gcv.height);gl.enable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST);
    const k=[F/(AN/2),F/(AL/2),1-2*CY,0],un=p=>{gl.useProgram(p);for(const[n,v]of[['C',C],['der',der],['arr',arr],['fr',fr]])gl.uniform3fv(gl.getUniformLocation(p,n),v);gl.uniform4fv(gl.getUniformLocation(p,'k'),k);gl.uniform3fv(gl.getUniformLocation(p,'aire'),AIRE)};
    un(cielo);gl.uniform3fv(gl.getUniformLocation(cielo,'fondo'),FONDO);gl.bindBuffer(gl.ARRAY_BUFFER,cielo.b);let l=gl.getAttribLocation(cielo,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3);
    un(prog);gl.uniform1i(gl.getUniformLocation(prog,'s'),0);gl.uniform1i(gl.getUniformLocation(prog,'l'),1);gl.uniform1i(gl.getUniformLocation(prog,'modo'),MODO);const LU=gl.getUniformLocation(prog,'lu');const p=gl.getAttribLocation(prog,'p'),u=gl.getAttribLocation(prog,'uv');gl.enableVertexAttribArray(p);gl.enableVertexAttribArray(u);
    for(const g of base?[base,...trozos]:[]){if(MODO===1){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,g.l.t);gl.uniform4fv(LU,g.l.uv);gl.activeTexture(gl.TEXTURE0)}gl.bindTexture(gl.TEXTURE_2D,g.t);gl.bindBuffer(gl.ARRAY_BUFFER,g.m.b);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g.m.e);gl.vertexAttribPointer(p,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(u,2,gl.FLOAT,false,20,12);gl.drawElements(gl.TRIANGLES,g.m.n,gl.UNSIGNED_SHORT,0)}
  }

  // ---- carga
  const paises={};let anillos=[],dibujos=null;
  const imagen=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('No cargó '+u));i.src=u});
  async function cargar(progreso=()=>{}){
    if(!gl)throw Error('sin-webgl');
    // Solo se baja lo que la cámara ve: zonas medianas de 22,5° (m) y, donde se acerca, zonas de 5,625° (z).
    const poca=(navigator.deviceMemory||8)<=4;
    const zonas=(g,radio,tope,hasta)=>{const z=new Map();L.forEach((p,i)=>{if(ancho[i]>hasta)return;const r=radio(ancho[i]/111),co=Math.max(.2,Math.cos(p.lat*RAD));
      // La cámara mira inclinada hacia el norte: se ve más hacia arriba que hacia abajo.
      for(const[a,b]of[[0,0],[.8,0],[0,-1],[0,1],[.8,-1],[.8,1],[-.8,0],[1.5,0],[-.8,-1],[-.8,1],[1.5,-1],[1.5,1]]){const la=lim(p.lat+a*r,-89.9,89.9),lo=((p.lon+b*r/co+540)%360+360)%360,k=Math.floor(lo/g)%(360/g)+'-'+Math.floor((90-la)/g),d=Math.hypot(a*.9,b);if(!(z.get(k)<=d))z.set(k,d)}});
      return[...z].sort((a,b)=>a[1]-b[1]).slice(0,tope).map(q=>q[0])};
    const hay=MODO===2?null:await fetch('tierra/lista.json').then(r=>{if(!r.ok)throw Error('lista');return r.json()});
    // Varias zonas vecinas van pegadas en un mismo archivo; lista.json dice en cuál, desde dónde y cuánto ocupa cada una.
    const paquetes={},zona=async(c,k)=>{const[n,de,l]=hay[c][k],b=await(paquetes[n]??=fetch(`tierra/p/${n}.webp`).then(r=>{if(!r.ok)throw Error('zona');return r.arrayBuffer()})),u=URL.createObjectURL(new Blob([b.slice(de,de+l)],{type:'image/webp'}));try{return await imagen(u)}finally{URL.revokeObjectURL(u)}};
    // Las zonas cercanas vienen de cuatro en cuatro: el archivo a-b tiene las zonas 2a y 2a+1 a lo ancho, y 2b y 2b+1 a lo alto.
    const hoja=k=>k.split('-').map(n=>n>>1).join('-'),hojas={};
    const recorte=async k=>{const h=hoja(k),im=await(hojas[h]??=zona('z',h)),[i,j]=k.split('-').map(Number),c=document.createElement('canvas'),w=im.naturalWidth/2,a=im.naturalHeight/2;c.width=w;c.height=a;c.getContext('2d').drawImage(im,i%2*w,j%2*a,w,a,0,0,w,a);return c};
    const esta=(k,c)=>!hay||k in hay[c],med=zonas(22.5,r=>lim(r*.55,2,8),poca?6:10,1e9),cer=zonas(5.625,r=>r*.6,poca?9:16,1300);
    // Primero lo mediano y encima lo cercano. Las zonas que son puro mar no tienen archivo: basta lo que hay debajo.
    const trabajos=[...med.filter(k=>esta(k,'m')).map(k=>['m',k,22.5]),...cer.filter(k=>esta(hoja(k),'z')).map(k=>['z',k,5.625])];
    let n=0;const tot=trabajos.length+4,uno=()=>progreso(++n/tot);progreso(0);
    const sil=fetch('siluetas.json').then(r=>{if(!r.ok)throw Error('siluetas');return r.json()}).then(j=>{const q=new Set(L.map(p=>p.pais));for(const f of j)if(q.has(f.cc))paises[f.cc]=silueta(f.r);if(MODO===2)anillos=j.flatMap(f=>f.r.map(anillo2));uno()});
    const luz={},ponLuz=(k,im)=>luz[k]={t:textura(im)};
    if(MODO===1)await Promise.all([imagen('tierra/l/base.webp').then(i=>ponLuz('base',i)),...new Set(trabajos.map(([c,k,g])=>{const[i,j]=k.split('-').map(Number),q=g/22.5;return Math.floor(i*q)+'-'+Math.floor(j*q)}))].map(k=>typeof k!=='string'?k:esta(k,'l')?zona('l',k).then(i=>ponLuz(k,i)).catch(()=>{}):null));
    // De noche, cada zona usa la parte que le toca de la imagen de luces.
    const luzDe=(lo0,la1,gr)=>{const i=Math.floor((lo0+180)/22.5),j=Math.floor((90-la1)/22.5),t=luz[i+'-'+j];return t?{t:t.t,uv:[gr/22.5,gr/22.5,((lo0+180)/22.5)%1,((90-la1)/22.5)%1]}:{t:luz.base?.t,uv:[gr/360,gr/180,(lo0+180)/360,(90-la1)/180]}};
    if(MODO===2)await sil;
    const respiro=()=>new Promise(ok=>setTimeout(ok));
    const hechos=trabajos.map(async([c,k,g])=>{const[i,j]=k.split('-').map(Number),lo=i*g-180,la=90-j*g;
      try{let im;if(MODO===2){await respiro();im=lienzo(lo,la,g,poca?1024:1536,poca?1024:1536)}else im=c==='z'?await recorte(k):await zona('m',k);
        return{t:textura(im),m:malla(lo,la,lo+g,la-g,24,24),l:luzDe(lo,la,g)}}catch(e){if(MODO===2)throw e;return null}finally{uno()}});
    await Promise.all([sil,
      (MODO===2?respiro().then(()=>lienzo(-180,90,360,4096,2048)):imagen('tierra/base.webp')).then(i=>{base={t:textura(i),m:malla(-180,90,180,-90,120,60),l:{t:luz.base?.t,uv:[1,1,0,0]}};uno()}),
      ES.iconos?imagen('iconos.webp').then(i=>{dibujos=i}).catch(()=>{}).then(uno):uno(),
      Promise.all(hechos).then(q=>trozos.push(...q.filter(Boolean))),
      document.fonts.load(`700 20px ${ES.fuente}`),document.fonts.load('700 20px Figtree'),document.fonts.load('20px Banderas','🇩🇴')]).then(uno);
    anillos=[];if(dibujos)colocar();
  }
  // Un contorno en grados, con los límites que ocupa.
  function anillo2(r){let a=0,b=0,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const o=new Float32Array(r.length);for(let i=0;i<r.length;i+=2){a+=r[i];b+=r[i+1];const Y=o[i+1]=b/500;let X=a/500;
    // Un país que cruza la línea del cambio de fecha sigue de largo en vez de dar la vuelta al mapa.
    if(i&&Y>-84){const u=o[i-2];if(X-u>180)X-=360;else if(X-u<-180)X+=360}o[i]=X;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}return{o,x0,x1,y0,y1}}
  // Mapa dibujado: pinta los países en un lienzo que hace de textura. Es vectorial, así que cada zona sale nítida.
  function lienzo(lo0,la1,gr,w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;const y=c.getContext('2d'),e=w/gr,ey=h/(la1===90&&gr===360?180:gr),a1=lo0+gr,b0=la1-h/ey,viejo=ES.mapa==='antiguo';
    y.fillStyle=ES.mar;y.fillRect(0,0,w,h);const z=e/12;
    if(viejo){y.strokeStyle='#7a5a3344';y.lineWidth=Math.max(1,z*.09);y.beginPath();const p=gr>=360?15:gr>10?5:1;for(let g=Math.ceil(lo0/p)*p;g<=a1;g+=p){y.moveTo((g-lo0)*e,0);y.lineTo((g-lo0)*e,h)}for(let g=Math.ceil(b0/p)*p;g<=la1;g+=p){y.moveTo(0,(la1-g)*ey);y.lineTo(w,(la1-g)*ey)}y.stroke()}
    const P=new Path2D(),m=3/e;
    for(const r of anillos)for(const v of[0,360,-360]){if(r.x1+v<lo0-m||r.x0+v>a1+m||r.y1<b0-m||r.y0>la1+m)continue;if((r.x1-r.x0)*e<.6&&gr>300)continue;const o=r.o;let ux=1e9,uy=1e9;
      for(let i=0;i<o.length;i+=2){const X=(o[i]+v-lo0)*e,Y=(la1-o[i+1])*ey;if(i&&Math.abs(X-ux)<.5&&Math.abs(Y-uy)<.5)continue;i?P.lineTo(X,Y):P.moveTo(X,Y);ux=X;uy=Y}P.closePath()}
    y.lineJoin='round';
    // Orilla: una franja más clara (o de tinta) alrededor de la costa.
    y.strokeStyle=viejo?'#7a5a3340':'#ffffff30';for(const g of[.5,.26]){y.lineWidth=Math.max(2,g*e);y.stroke(P)}
    y.fillStyle=ES.tierra;y.fill(P,'evenodd');y.strokeStyle=ES.borde;y.globalAlpha=gr>300?.5:viejo?.9:.75;y.lineWidth=gr>300?.8:gr>10?1.6:3;y.stroke(P);y.globalAlpha=1;
    if(viejo&&gr<300){y.globalAlpha=.05;y.fillStyle='#5a3d1c';for(let i=0;i<2600;i++)y.fillRect((i*7919)%w,(i*104729)%h,3+i%5,2+i%3);y.globalAlpha=1}
    return c;
  }
  function silueta(an){
    const llenos=an.map(r=>{let a=0,b=0;const o=[];for(let i=0;i<r.length;i+=2){a+=r[i];b+=r[i+1];o.push([a/500,b/500])}return o});
    const S=[0,.03,.12].map(tol=>llenos.map(r=>{const o=[r[0]];for(const p of r)if(Math.hypot(p[0]-o.at(-1)[0],p[1]-o.at(-1)[1])>=tol)o.push(p);return o}).filter(r=>r.length>3||r===llenos[0]).map(r=>r.map(p=>vec(...p))));S.grados=llenos;return S;
  }
  function pais(cc,op,s,trazo){
    const P=paises[cc];if(!P||op<=0)return;
    const D=Math.hypot(...C),c=C.map(v=>v/D),cH=1/D,sH=Math.sqrt(1-cH*cH);
    x.save();x.beginPath();
    for(const r of P[s<900?0:s<3500?1:2]){
      let algo=false;const q=r.map(p=>{const k=pt(p,c);if(k>=cH){algo=true;return aCam(p)}const e=uni([p[0]-k*c[0],p[1]-k*c[1],p[2]-k*c[2]]);return aCam([0,1,2].map(i=>c[i]*cH+e[i]*sH))});
      if(!algo)continue;
      let pri=1;const pon=v=>{const w=aPan(v);const X=lim(w[0],-4000,4000),Y=lim(w[1],-4000,4000);pri?x.moveTo(X,Y):x.lineTo(X,Y);pri=0};
      for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],da=a[2]>NEAR,db=b[2]>NEAR;if(da)pon(a);if(da!==db){const u=(NEAR*1.01-a[2])/(b[2]-a[2]);pon(a.map((v,j)=>v+(b[j]-v)*u))}}
      if(!pri)x.closePath();
    }
    x.globalAlpha=op;x.fillStyle=ES.color==='original'&&MODO<2?'#6fb6d84d':ES.pais+(MODO===2?'73':'3d');x.fill('evenodd');x.lineJoin='round';
    x.strokeStyle=ES.pais;x.lineWidth=1.1;x.stroke();
    if(trazo<1){x.globalAlpha=op*(1-trazo);x.strokeStyle='#fff';x.lineWidth=1.8;x.stroke()}
    x.restore();
  }

  // ---- ruta, transporte y letreros
  function linea(t,u,op=1){
    const N=Math.max(12,Math.min(72,Math.ceil(t.ang*60)+24)),q=[];for(let i=0;i<=N;i++)q.push(pan(punto(t,u*i/N)));
    x.beginPath();let pen=0;for(const s of q){if(!s||Math.abs(s[0])>3e3||Math.abs(s[1])>3e3){pen=0;continue}pen?x.lineTo(s[0],s[1]):x.moveTo(s[0],s[1]);pen=1}
    x.save();x.globalAlpha=op;x.lineCap=x.lineJoin='round';x.strokeStyle='#0006';x.lineWidth=4;x.stroke();x.strokeStyle=t.color;x.lineWidth=2.3;x.stroke();x.restore();
  }
  const AVION=new Path2D('M0-22c1.9 0 3 3.2 3 6.6V-6L21 6.5v4L3 5v9l6 4.6V21l-9-2.2L-9 21v-2.4L-3 14V5l-18 5.5v-4L-3-6v-9.4C-3-18.8-1.9-22 0-22Z'),MOTOR=new Path2D('M8.4-4.6h3v6l-3-2.1ZM-11.4-4.6h3v3.9l-3 2.1Z');
  function icono(k){const s=(iconos[k]||[])[1]||'',p=new Path2D();for(const m of s.matchAll(/ d="([^"]+)"/g))p.addPath(new Path2D(m[1]));for(const m of s.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)){p.moveTo(+m[1]+ +m[3],+m[2]);p.arc(+m[1],+m[2],+m[3],0,7)}return p}
  const icos={};
  function viajero(t,u){
    const p=pan(punto(t,u)),op=Math.min(paso(u,0,.07),1-paso(u,.93,1));if(!p||op<=0)return;
    if(t.medio!=='avion'){x.save();x.translate(...p);x.scale(op,op);x.beginPath();x.arc(0,0,12,0,7);x.fillStyle='#fff';x.shadowColor='#0008';x.shadowBlur=6;x.fill();x.shadowColor='transparent';x.scale(.66,.66);x.translate(-12,-12);x.strokeStyle='#14171f';x.lineWidth=2.2;x.lineCap=x.lineJoin='round';x.stroke(icos[t.medio]??=icono(t.medio));x.restore();return}
    const a=pan(punto(t,Math.max(0,u-.012))),b=pan(punto(t,Math.min(1,u+.012)));if(!a||!b)return;
    const g=Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/2,e=mez(.35,1,Math.sin(Math.PI*u))*(t.km<700?.8:1.05),s=pan(punto(t,u,true));
    if(s){x.save();x.globalAlpha=.32*op;x.translate(s[0]+5,s[1]+7);x.rotate(g);x.scale(e*.9,e*.9);x.fillStyle='#000';x.fill(AVION);x.restore()}
    x.save();x.globalAlpha=op;x.translate(...p);x.rotate(g);x.scale(e,e);x.fillStyle='#aab6c6';x.fill(MOTOR);x.fillStyle='#fff';x.fill(AVION);x.beginPath();x.moveTo(0,-20);x.lineTo(2.6,-14);x.lineTo(2.6,17);x.lineTo(0,18);x.fillStyle='#c9d3e066';x.fill();x.restore();
  }
  const cajas=[];
  function letrero(p,v,op,tam=13){
    const s=pan(v);if(!s||op<=0||s[0]<-60||s[0]>AN+60||s[1]<-20||s[1]>AL+20)return;
    x.save();x.globalAlpha=op;x.beginPath();x.arc(s[0],s[1],2.4,0,7);x.fillStyle='#fff';x.fill();
    x.font=letra(700,tam);let tx=(p.pais?bandera(p.pais)+' ':'')+p.nombre;const w=Math.min(AN-12,x.measureText(tx).width+14),h=tam+11;
    // Si el punto está dentro de la pantalla, el letrero no se sale por los lados.
    const X=s[0]>0&&s[0]<AN?lim(s[0]-w/2,6,AN-6-w):s[0]-w/2;let lugar=null;
    for(const Y of[s[1]-h-9,s[1]+10])if(!cajas.some(b=>X<b[0]+b[2]+2&&X+w+2>b[0]&&Y<b[1]+b[3]+2&&Y+h+2>b[1])){lugar=Y;break}
    if(lugar!==null){cajas.push([X,lugar,w,h]);x.beginPath();x.roundRect?x.roundRect(X,lugar,w,h,5):x.rect(X,lugar,w,h);x.fillStyle=ES.placa+'cc';x.fill();x.fillStyle='#fff';x.textBaseline='middle';x.fillText(tx,X+7,lugar+h/2+.5,w-14)}
    x.restore();
  }
  // ---- iconos típicos: unos pocos por parada, clavados al mapa cerca del lugar
  const adornos=[];
  // ¿El punto cae dentro del país? Contornos en grados; un país puede tener varios.
  function dentro(cc,lon,lat){let d=false;for(const r of paises[cc]?.grados||[]){for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>lat)!==(b[1]>lat)&&lon<(b[0]-a[0])*(lat-a[1])/(b[1]-a[1])+a[0])d=!d}}return d}
  function colocar(){
    const vistos={};
    L.forEach((p,i)=>{
      const clave=p.nombre+p.lat,cc=p.pais,todos=ICONOS_PAIS[cc]||ICONOS_OTROS,lug=vistos[cc]??=[];let n=lug.indexOf(clave);if(n<0)n=lug.push(clave)-1;
      camara([p.lon,p.lat,ancho[i]]);const co=Math.max(.2,Math.cos(p.lat*RAD)),puestos=[],s0=pan(V[i]);if(!s0)return;
      const rutas=[tramos[i-1]&&V[i-1],tramos[i]&&V[i+1]].filter(Boolean).map(v=>{const t=uni(cruz(V[i],v)),q=pan(uni([0,1,2].map(j=>V[i][j]+cruz(t,V[i])[j]*.004)));return q&&Math.atan2(q[1]-s0[1],q[0]-s0[0])}).filter(a=>a!=null);
      const cand=[];for(let g=0;g<24;g++)for(const f of[.25,.33,.42]){
        const a=(g*15+i*37%15)*RAD,d=f*ancho[i]/111,lo=p.lon+Math.cos(a)*d/co,la=p.lat+Math.sin(a)*d*1.1;if(Math.abs(la)>84)continue;
        const v=vec(lo,la),s=pan(v);if(!s||s[0]<34||s[0]>AN-34||s[1]<96||s[1]>AL*.6)continue;
        if(Math.abs(s[0]-s0[0])<62&&Math.abs(s[1]-s0[1])<48)continue;
        const an=Math.atan2(s[1]-s0[1],s[0]-s0[0]);let m=dentro(cc,lo,la)?3:0;
        for(const r of rutas)if(Math.abs(Math.atan2(Math.sin(an-r),Math.cos(an-r)))<.42)m-=1.6;
        cand.push({v,s,m:m-Math.abs(f-.33)*2})}
      for(let k=0;k<Math.min(3,todos.length);k++){
        let mejor=null,mm=-9;for(const c of cand){let m=c.m;for(const q of puestos){const d=Math.hypot(c.s[0]-q.s[0],c.s[1]-q.s[1]);if(d<58)m=-99;else m-=Math.max(0,150-d)/60}if(m>mm){mm=m;mejor=c}}
        if(!mejor||mm<-4)break;puestos.push({...mejor,n:todos[(n*3+k)%todos.length]})}
      adornos[i]=puestos;
    });
  }
  function dibujo(n,X,Y,lado,op=1){
    if(op<=0||lado<=0)return;x.save();x.globalAlpha=op;x.fillStyle='#0005';x.beginPath();x.ellipse(X,Y+lado*.47,lado*.36,lado*.1,0,0,7);x.fill();
    x.drawImage(dibujos,n%ICONOS_FILA*ICONOS_LADO,Math.floor(n/ICONOS_FILA)*ICONOS_LADO,ICONOS_LADO,ICONOS_LADO,X-lado/2,Y-lado/2,lado,lado);x.restore()}
  // Salen uno tras otro con un pequeño rebote al llegar (u de 0 a 1) y se apagan al irse.
  function decorar(i,u,op){
    if(!dibujos||op<=0)return;(adornos[i]||[]).forEach((q,k)=>{const s=pan(q.v);if(!s||s[0]<-30||s[0]>AN+30||s[1]<-30||s[1]>AL+30)return;
      const w=lim((u-k*.2)/.6,0,1),r=w<=0?0:1+2.2*Math.pow(w-1,3)+1.2*Math.pow(w-1,2);dibujo(q.n,s[0],s[1]-3*Math.sin(Math.PI*w),39*Math.max(0,r),op*Math.min(1,w*3))})}
  function anillo(v,u){const s=pan(v);if(!s||u<=0||u>=1)return;x.save();x.globalAlpha=1-u;x.strokeStyle='#fff';x.lineWidth=2;x.beginPath();x.ellipse(s[0],s[1],4+15*u,3+12*u,0,0,7);x.stroke();x.restore()}
  function texto(s,X,Y,{f=letra(700,20),op=1,al='center',max=AN-32}={}){if(op<=0)return;x.save();x.globalAlpha=op;x.font=f;x.textAlign=al;x.textBaseline='middle';x.shadowColor='#000c';x.shadowBlur=7;x.fillStyle='#fff';x.fillText(s,X,Y,max);x.restore()}
  // Tarjeta con la foto o el cuadro del video: crece desde el punto de la parada y vuelve a él.
  function tarjeta(q,s){
    const p=L[q.i],a=paso(s,q.t0,q.t0+.38),b=1-paso(s,q.t1-.28,q.t1),op=Math.min(a,b),m=q.m,im=m.cuadro();if(op<=0||!im)return;
    const M=7,PIE=30,e=Math.min(236/m.w,290/m.h),w=m.w*e,h=m.h*e,W=w+2*M,H=h+M+PIE,o=pan(V[q.i])||[AN/2,AL*CY],z=mez(.08,1,op)*(1+.025*sua((s-q.t0)/(q.t1-q.t0)));
    x.save();x.globalAlpha=.3*op;x.fillStyle='#000';x.fillRect(0,0,AN,AL);x.globalAlpha=Math.min(1,op*2.5);
    x.translate(mez(o[0],AN/2,op),mez(o[1],240,op));x.scale(z,z);x.rotate((q.i%2?-1:1)*2*RAD*op);
    x.shadowColor='#000a';x.shadowBlur=18*k0();x.shadowOffsetY=5*k0();x.fillStyle='#fff';x.beginPath();x.roundRect?x.roundRect(-W/2,-H/2,W,H,9):x.rect(-W/2,-H/2,W,H);x.fill();x.shadowColor='transparent';
    x.save();x.beginPath();x.roundRect?x.roundRect(-w/2,-H/2+M,w,h,5):x.rect(-w/2,-H/2+M,w,h);x.clip();x.imageSmoothingQuality='high';x.drawImage(im,-w/2,-H/2+M,w,h);x.restore();
    x.fillStyle='#14171f';x.textAlign='center';x.textBaseline='middle';let g=14;const tx=(p.pais?bandera(p.pais)+' ':'')+p.nombre;x.font=letra(700,g);while(g>9&&x.measureText(tx).width>W-12)x.font=letra(700,--g);
    x.fillText(tx,0,H/2-PIE/2+1,W-10);x.restore();
  }
  const k0=()=>cv.width/AN;
  // Totales extra: arriba, después de contar los principales.
  function extras(s,op){
    const f=Paradas.filas(T);if(!f.length||op<=0)return;
    const al=34+f.length*41,g=x.createLinearGradient(0,0,0,al+34);g.addColorStop(0,ES.fondo+'e6');g.addColorStop(.75,ES.fondo+'b8');g.addColorStop(1,ES.fondo+'00');x.save();x.globalAlpha=op;x.fillStyle=g;x.fillRect(0,0,AN,al+34);x.restore();
    f.forEach(([et,va,de],i)=>{const o=op*paso(s,tFin+SALE+.35+i*.3,tFin+SALE+.75+i*.3),y=30+i*41;texto(et,AN/2,y,{f:letra(600,12),op:o*.85});
      let g=17;const tx=de?va+' · '+de:va;x.font=letra(700,g);while(g>11&&x.measureText(tx).width>AN-28)x.font=letra(700,--g);texto(tx,AN/2,y+17,{f:letra(700,g),op:o,max:AN-24})})}
  function rotulo(op){
    const s=ruta.titulo||(ruta.inicio?'':tx('ini.defecto',{a:ruta.anio}));if(!s||op<=0)return;
    x.font=letra(800,24);const partir=a=>{const f=[];let l='';for(const p of s.split(/\s+/)){const n=l?l+' '+p:p;if(x.measureText(n).width>a&&l){f.push(l);l=p}else l=n}f.push(l);return f};
    // Renglones parejos: se angosta mientras no haga falta uno más.
    let f=partir(AN-48);for(let a=AN-60;a>90;a-=12){const g=partir(a);if(g.length>f.length||g.some(q=>x.measureText(q).width>AN-48))break;f=g}
    f.slice(0,5).forEach((q,i)=>texto(q,AN/2,(medio?204:62)+i*29,{f:letra(800,24),op}));
  }

  function pinta(s){
    s=lim(s,0,dur);const k=cv.width/AN;if(gcv.width!==cv.width||gcv.height!==cv.height){gcv.width=cv.width;gcv.height=cv.height}
    const pl=plano(s);camara(pl);x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;globo();x.drawImage(gcv,0,0);x.setTransform(k,0,0,k,0,0);cajas.length=0;
    const i=tramos.findIndex(t=>s<t.t1),t=s>=INI+ENTRA&&i>=0?tramos[i]:null,u=t?avance(t,s):0,fin=paso(s,tFin+.2,tFin+SALE);
    // país: se ilumina al acercarse y se apaga al salir hacia otro
    if(s<tFin){
      if(t&&t.cambia){pais(t.a.pais,1-paso(u,.05,.25),pl[2],1);pais(t.b.pais,paso(u,.45,.65),pl[2],paso(u,.6,.95))}
      else{const cc=t?t.b.pais:L[0].pais;pais(cc,t?.55:paso(s,INI,INI+.6),pl[2],t?1:paso(s,INI+.3,INI+1))}
    }else{const v=[...new Set(L.map(p=>p.pais))];const u=L.at(-1).pais;for(const cc of v)pais(cc,cc===u?mez(.55,1,fin):fin,pl[2],1)}
    // Mientras hay una foto en pantalla, los iconos se retiran.
    const libre=1-Math.max(0,...pausas.map(q=>Math.min(paso(s,q.t0-.1,q.t0+.15),1-paso(s,q.t1-.25,q.t1))));
    if(s<INI+ENTRA)decorar(0,(s-INI-.4)/.8,libre);
    else if(t){decorar(i,1,libre*(1-paso(u,.04,.28)));decorar(i+1,((s-t.t0)/(t.tv-t.t0)/.86-.55)/.42,libre)}
    else decorar(L.length-1,1,1-paso(s,tFin,tFin+.5));
    if(s>=INI+ENTRA)for(const q of tramos)if(s>=q.t1)linea(q,1);
    if(t){linea(t,u);viajero(t,u)}
    if(s<INI+ENTRA){const a=paso(s,INI+.25,INI+.7);letrero(L[0],V[0],a);anillo(V[0],(s-INI-.6)/.6)}
    else if(t){letrero(t.b,t.B,paso(u,.3,.5));letrero(t.a,t.A,1-paso(u,.45,.75));if(i&&s-t.t0<.45)anillo(t.A,(s-t.t0)/.45)}
    else{
      letrero(L.at(-1),V.at(-1),1,mez(13,11,fin));
      const vis=new Set([L.at(-1).nombre+L.at(-1).lat]);
      // Primero un lugar por país, para que ninguno se quede sin letrero; luego los demás, si caben.
      const cc=new Set([L.at(-1).pais]),pri=[],seg=[];L.forEach((p,j)=>{const q=p.nombre+p.lat;if(vis.has(q))return;vis.add(q);(cc.has(p.pais)?seg:pri).push(j);cc.add(p.pais)});
      if(fin>0)for(const j of[...pri,...seg])letrero(L[j],V[j],fin,11);
      // Al final, un icono por país si queda sitio.
      if(fin>0&&dibujos)for(const j of[L.length-1,...pri]){const q=pan(V[j]);if(!q)continue;const la=24;
        for(const[a,b]of[[0,-42],[0,46],[-46,-8],[46,-8],[-40,-40],[40,-40],[-40,40],[40,40]]){const X=q[0]+a,Y=q[1]+b;if(X<18||X>AN-18||Y<(hayMas?205:100)||Y>455||cajas.some(c=>X-la/2<c[0]+c[2]&&X+la/2>c[0]&&Y-la/2<c[1]+c[3]&&Y+la/2>c[1]))continue;
          cajas.push([X-la/2,Y-la/2,la,la]);dibujo((ICONOS_PAIS[L[j].pais]||ICONOS_OTROS)[0],X,Y,la*fin,fin);break}}
    }
    // foto o video de la parada
    for(const q of pausas)if(s>q.t0&&s<q.t1)tarjeta(q,s);
    // kilómetros del tramo: cuentan mientras avanza y se quedan un instante después de llegar
    if(t){const cuenta=paso(u,.15,.97);texto(`+${kmTxt(t.km*cuenta,t.km)} km`,AN/2,AL*.655,{f:letra(700,17),op:paso(u,.15,.35)});
      if(i&&u<.15)texto(`+${kmTxt(tramos[i-1].km)} km`,AN/2,AL*.655,{f:letra(700,17),op:1-paso(u,.02,.15)})}
    else if(s>=tFin&&tramos.length)texto(`+${kmTxt(tramos.at(-1).km)} km`,AN/2,AL*.655,{f:letra(700,17),op:1-paso(s,tFin,tFin+.4)});
    // fecha de llegada: aparece con el letrero y se va al salir hacia la siguiente parada
    const dia=(p,op)=>p.fecha&&texto(Paradas.fecha(p.fecha),AN/2,AL*.692,{f:letra(600,14),op});
    if(s<INI+ENTRA)dia(L[0],paso(s,INI+.25,INI+.7));
    else if(t){dia(t.b,paso(u,.35,.55));dia(t.a,1-paso(u,.02,.15))}
    else dia(L.at(-1),1-paso(s,tFin,tFin+.4));
    // nombre del país
    const nom=(p,op)=>texto(`${bandera(p.pais)} ${p.pais_nombre}`,AN/2,AL*.89,{f:letra(700,24),op});
    if(s<INI+ENTRA)nom(L[0],paso(s,INI+.1,INI+.5));
    else if(t){const j=i?tramos[i-1]:null;if(t.cambia)nom(t.b,paso(u,.5,.68));else if(!i||j.cambia)nom(t.a,1-paso(u,.25,.6))}
    else if(tramos.length&&tramos.at(-1).cambia)nom(L.at(-1),1-paso(s,tFin,tFin+.4));
    // totales
    if(fin>0){
      const g=x.createLinearGradient(0,AL*.74,0,AL);g.addColorStop(0,ES.fondo+'00');g.addColorStop(.45,ES.fondo+'cc');g.addColorStop(1,ES.fondo);x.save();x.globalAlpha=fin;x.fillStyle=g;x.fillRect(0,AL*.74,AN,AL*.26);x.restore();
      const n=paso(s,tFin+.4,tFin+SALE+.5);texto(miles(T.km*n)+' km',AN/2,508,{f:letra(800,44),op:fin});
      [[T.lugares,tx('tot.lugar1'),tx('tot.lugares')],[T.tramos,tx('tot.tramo1'),tx('tot.tramos')],[T.paises,tx('tot.pais1'),tx('tot.paises')]].forEach(([v,a,b],j)=>{const X=AN/2+(j-1)*104;texto(String(Math.round(v*n)),X,554,{f:letra(800,27),op:fin});texto(v===1?a:b,X,577,{f:letra(600,14),op:fin})});
      const pe=Paradas.periodo(L);if(pe)texto(pe[0].toUpperCase()+pe.slice(1),AN/2,474,{f:letra(600,14),op:fin});
      extras(s,paso(s,tFin+SALE+.2,tFin+SALE+.6));
    }
    // portada
    const po=1-paso(s,INI-.25,INI+.3);
    if(medio&&po>0){const w=medio.videoWidth||medio.naturalWidth,h=medio.videoHeight||medio.naturalHeight;if(w){const e=Math.max(AN/w,AL/h)*(medio.videoWidth?1:1+.05*s/INI);x.save();x.globalAlpha=po;x.drawImage(medio,(AN-w*e)/2,(AL-h*e)/2,w*e,h*e);x.restore()}}
    rotulo(1-paso(s,INI-.2,INI+.15));
  }
  return{dur,INI,tFin,pausas,cargar,pinta,tramos,perdido:()=>!!gl?.isContextLost(),soltar(){gl?.getExtension('WEBGL_lose_context')?.loseContext()}};
}

// ---- reproductor a pantalla completa
const Reproductor=(()=>{
  const $=i=>document.getElementById(i);let peli=null,s=0,va=false,antes=0,cuadro=0,video=null,url=null,turno=0,graba=false,hecho=null,nombre='';
  let guardador;const permiso=permisoGuardar.then(d=>guardador=d);
  const icono=()=>{const f=peli&&s>=peli.dur;$('p-play').innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${va?'<path d="M8 5v14M16 5v14"/>':f?'<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>':'<path d="M7 4.5v15l12-7.5z"/>'}</svg>`;$('p-play').setAttribute('aria-label',tx(va?'peli.pausar':f?'peli.otra':'peli.play'))};
  const medir=()=>{const r=$('p-cv').getBoundingClientRect(),w=Math.min(1080,Math.round(r.width*Math.min(devicePixelRatio||1,3)/2)*2)||720;if($('p-cv').width!==w){$('p-cv').width=w;$('p-cv').height=Math.round(w*16/9)}};
  const dibuja=()=>{Paradas.ritmo(peli.pausas,s,va&&!graba);peli.pinta(s);$('p-barra').value=s;$('p-barra').style.setProperty('--v',s/peli.dur*100+'%')};
  const clip=()=>{if(!video)return;if(va&&s<peli.INI+.3){if(video.paused)video.play().catch(()=>{})}else if(!video.paused)video.pause()};
  function bucle(t){if(!va)return;s=Math.min(peli.dur,s+Math.min(.1,(t-antes)/1000));antes=t;clip();dibuja();if(s>=peli.dur)parar();else cuadro=requestAnimationFrame(bucle)}
  function andar(){if(!peli||graba)return;if(s>=peli.dur){s=0;if(video)video.currentTime=0}va=true;antes=performance.now();icono();cancelAnimationFrame(cuadro);cuadro=requestAnimationFrame(bucle)}
  function parar(){va=false;cancelAnimationFrame(cuadro);clip();if(peli)Paradas.ritmo(peli.pausas,s,false);icono()}
  function limpiar(){turno++;graba=false;hecho=null;va=false;cancelAnimationFrame(cuadro);if(peli){Paradas.soltar(peli.pausas);peli.soltar()}peli=null;if(video){video.pause();video.removeAttribute('src');video.load()}video=null;if(url)URL.revokeObjectURL(url);url=null}
  async function abrir(ruta,archivo,iconos){
    limpiar();const yo=turno;s=0;nombre=(ruta.titulo||tx('video.archivo')).replace(/[^\p{L}\p{N} _-]+/gu,'').trim().slice(0,60)||tx('video.archivo');$('pelicula').showModal();$('p-mandos').hidden=true;panel(tx('peli.prepara'),{carga:0});
    // Un lienzo nuevo cada vez: así no queda la imagen de la ruta anterior.
    const v=$('p-cv'),n=v.cloneNode();v.replaceWith(n);n.onclick=()=>va?parar():andar();medir();
    let medio=null;
    if(archivo){url=URL.createObjectURL(archivo);const esV=archivo.type.startsWith('video/');medio=document.createElement(esV?'video':'img');
      // El clip se prepara sin esperar para siempre: si el navegador no lo abre, se usa la portada sin él.
      const listo=new Promise(ok=>{medio[esV?'onloadeddata':'onload']=()=>ok(true);medio.onerror=()=>ok(false);setTimeout(()=>ok(false),6000)});
      if(esV){medio.muted=medio.playsInline=medio.loop=true;medio.preload='auto';medio.setAttribute('playsinline','')}medio.src=url;if(esV){video=medio;medio.play().then(()=>{if(!va)medio.pause()}).catch(()=>{})}
      if(!await listo)medio=null;if(yo!==turno)return;if(!medio)video=null}
    try{
      const medios=await Paradas.cargar(ruta);if(yo!==turno){Paradas.soltar(medios.filter(Boolean).map(m=>({m})));return}
      const p=crearPelicula(n,ruta,{medio,iconos,medios});await p.cargar(q=>{if(yo===turno)$('p-cargo').style.width=q*100+'%'});
      if(yo!==turno){Paradas.soltar(p.pausas);p.soltar();return}
      peli=p;$('p-barra').max=p.dur;if(video)video.currentTime=0;$('p-espera').hidden=true;$('p-mandos').hidden=false;andar();$('p-play').focus({preventScroll:true});
    }catch(e){if(yo!==turno)return;e.message==='sin-webgl'?panel(tx('peli.sin3d')):panel(tx('peli.nocarga'),{boton:tx('peli.intentar'),al:()=>abrir(ruta,archivo,iconos)})}
  }
  // ---- descargar como video
  function panel(texto,{carga=null,boton='',al=null,volver=''}={}){
    $('p-espera').hidden=false;$('p-msj').textContent=texto;$('p-carga').hidden=carga===null;$('p-pct').textContent='';$('p-cargo').style.width=(carga||0)*100+'%';
    $('p-otra').hidden=!boton;$('p-otra').textContent=boton;$('p-otra').onclick=al;$('p-volver').hidden=!volver;$('p-volver').textContent=volver}
  function volver(){graba=false;$('p-espera').hidden=true;$('p-espera').classList.remove('velo');$('p-mandos').hidden=false;if(peli){medir();dibuja();icono()}}
  async function descargar(){
    if(!peli||graba)return;parar();const yo=turno;graba=true;$('p-mandos').hidden=true;$('p-espera').classList.add('velo');
    if(guardador===null&&!hecho){panel(tx('video.singuardar'),{volver:tx('video.volver')});return}
    if(!hecho){
      panel(tx('video.creando'),{carga:0,volver:tx('video.cancelar')});let luz=null;try{luz=await navigator.wakeLock?.request('screen')}catch{}
      const mio={};descargar.mio=mio;
      try{
        const b=await grabarVideo(peli,$('p-cv'),{clip:video,sigue:()=>yo===turno&&graba&&descargar.mio===mio,progreso:q=>{$('p-cargo').style.width=q*100+'%';$('p-pct').textContent=Math.floor(q*100)+' %'}});
        if(yo!==turno||!graba)return;hecho=b;
      }catch(e){
        if(yo!==turno||e.message==='cancelado')return;console.error(e);
        if(e.message==='sin-video')panel(tx('video.nopuede'),{volver:tx('video.volver')});
        else if(e.message==='globo-perdido')panel(tx('video.corte'));
        else panel(tx('video.fallo'),{boton:tx('peli.intentar'),al:()=>{graba=false;descargar()},volver:tx('video.volver')});
        return;
      }finally{luz?.release().catch(()=>{})}
    }
    guardar();
  }
  async function guardar(){
    const yo=turno,b=hecho,mb=(b.size/1048576).toFixed(0);panel(tx('video.confirma'));
    const d=await permiso;if(yo!==turno)return;
    if(!d){panel(tx('video.singuardar'),{volver:tx('video.volver')});return}
    const otra={boton:tx('video.boton',{mb}),al:guardar,volver:tx('video.volver')};
    try{await d.save({filename:nombre+'.mp4',data:b});if(yo===turno)panel(tx('video.hecho'),{volver:tx('video.valver')})}
    catch(e){if(yo!==turno)return;
      if(e.code==='declined')panel(tx('video.listo'),otra);
      else if(e.code==='rate_limited')panel(tx('video.espera'),otra);
      else if(['host_unavailable','unavailable','not_granted','capability_disabled','capability_removed','extension_not_enabled'].includes(e.code))panel(tx('video.singuardar'),{volver:tx('video.volver')});
      else{console.error(e);panel(tx('video.noguarda'),otra)}}
  }
  $('p-bajar').onclick=descargar;$('p-volver').onclick=volver;
  $('p-play').onclick=()=>va?parar():andar();
  $('p-barra').oninput=e=>{if(!peli)return;parar();s=+e.target.value;if(video&&s<peli.INI+.3)video.currentTime=Math.min(s,video.duration||s);dibuja();icono()};
  $('p-cerrar').onclick=()=>$('pelicula').close();$('pelicula').addEventListener('close',limpiar);
  // En pausa, el cuadro del video de una parada llega un poco después de pedirlo.
  document.addEventListener('cuadro',()=>{if(peli&&!va&&!graba)dibuja()});
  addEventListener('resize',()=>{if(peli&&!graba){medir();dibuja()}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&va)parar()});
  return{abrir,ir:t=>{parar();s=t;dibuja();icono()},get dur(){return peli?.dur}};
})();
