// Graba la película cuadro a cuadro y la convierte en un MP4 (H.264) dentro del propio navegador; no se sube nada.
// Pinta en el mismo lienzo de la película, así que mientras graba no se debe reproducir ni cambiar de tamaño.
const VIDEO_FPS=30;
// Permiso para guardar archivos. En claude.ai lo da la página (null si no se puede: por ejemplo, a quien solo tiene el enlace).
// Si la app se aloja en otro sitio, se usa la descarga normal del navegador.
const permisoGuardar=Promise.resolve(window.claude?.use?window.claude.use('downloads'):{save:async({filename,data})=>{
  const a=document.createElement('a');a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data]));a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);return{status:'saved'}}}).catch(()=>null);
async function grabarVideo(peli,cv,{clip=null,progreso=()=>{},sigue=()=>true}){
  if(!window.VideoEncoder||!window.VideoFrame)throw Error('sin-video');
  // De mejor a más ligero: si el teléfono no puede con uno, se intenta el siguiente.
  const calidades=[[1080,1920,8e6,'avc1.640028'],[1080,1920,8e6,'avc1.420028'],[720,1280,5e6,'avc1.64001f'],[720,1280,5e6,'avc1.42001f']];
  const logo=await logoFirma();
  let fallo=Error('sin-video'),tope=1080;
  for(const[w,h,bitrate,codec]of calidades){
    if(w>tope)continue;
    const conf={codec,width:w,height:h,bitrate,framerate:VIDEO_FPS,avc:{format:'avc'}};
    if(!await VideoEncoder.isConfigSupported(conf).then(r=>r.supported,()=>false))continue;
    try{return await grabar(conf)}catch(e){if(e.message==='cancelado'||e.message==='globo-perdido')throw e;if(e.message==='lento')tope=720;fallo=e}
  }
  throw fallo;

  async function grabar(conf){
    const mux=new Mp4Muxer.Muxer({target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:'avc',width:conf.width,height:conf.height,frameRate:VIDEO_FPS},fastStart:'in-memory'});
    let error=null;const enc=new VideoEncoder({output:(c,m)=>{try{mux.addVideoChunk(c,m)}catch(e){error=e}},error:e=>{error=e}});
    const total=Math.round(peli.dur*VIDEO_FPS),us=1e6/VIDEO_FPS,mc=new MessageChannel();
    // MessageChannel y no setTimeout: los temporizadores se frenan si la persona cambia de pestaña.
    const respiro=()=>new Promise(ok=>{mc.port1.onmessage=ok;mc.port2.postMessage(0)});
    const mira=()=>{if(!sigue())throw Error('cancelado');if(error)throw error;if(peli.perdido())throw Error('globo-perdido')};
    try{
      enc.configure(conf);cv.width=conf.width;cv.height=conf.height;progreso(0);let marca=0;
      for(let i=0;i<total;i++){
        const s=i/VIDEO_FPS;
        const antes=performance.now();if(clip&&s<peli.INI+.3)await saltar(clip,s);await Paradas.exacto(peli.pausas,s,saltar);if(i>90&&i<=120)marca+=performance.now()-antes;
        mira();peli.pinta(s);firma(cv,logo);mira();
        const f=new VideoFrame(cv,{timestamp:Math.round(i*us),duration:Math.round(us)});
        try{enc.encode(f,{keyFrame:i%60===0})}finally{f.close()}
        while(enc.encodeQueueSize>4&&!error){await new Promise(ok=>{enc.addEventListener('dequeue',ok,{once:true});setTimeout(ok,200)});mira()}
        progreso((i+1)/total);await respiro();
        if(i===90)marca=performance.now();
        if(i===120&&conf.width>720&&(performance.now()-marca)/30*total>15e4)throw Error('lento');
      }
      await enc.flush();mira();mux.finalize();
      return new Blob([mux.target.buffer],{type:'video/mp4'});
    }finally{if(enc.state!=='closed')enc.close();mc.port1.close()}
  }
  function saltar(v,s){return new Promise(ok=>{const t=setTimeout(fin,1500);function fin(){clearTimeout(t);v.removeEventListener('seeked',fin);ok()}
    v.addEventListener('seeked',fin);const d=isFinite(v.duration)&&v.duration>0?v.duration:0;v.currentTime=d?s%d:s})}
}

// Marca de agua: logo y nombre (marca.js) abajo a la izquierda (arriba salen los récords del final). Solo sale en el video descargado, no en la animación.
function logoFirma(){return new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src='data:image/svg+xml,'+encodeURIComponent(MARCA.logo.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" fill="none" stroke-linecap="round"'))})}
function firma(cv,logo){
  const x=cv.getContext('2d'),k=cv.width/360;x.save();x.setTransform(k,0,0,k,0,0);x.globalAlpha=.85;x.shadowColor='#000b';x.shadowBlur=5*k;
  if(logo)x.drawImage(logo,12,609,20,20);
  x.font='700 13px Figtree,sans-serif';x.textAlign='left';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(MARCA.nombre,logo?36:12,620);x.restore();
}
