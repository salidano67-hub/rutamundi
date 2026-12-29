// Estilos del viaje: tipo de mapa, colores, letra e iconos. Se guardan en S.estilo = {mapa,color,letra,iconos}; lo que falte es el aspecto original.
// estiloDe(S.estilo) devuelve todo lo que necesitan el globo de la pantalla (globo.js), la animación (animacion.js) y la lista de tramos.
const MAPAS=['satelite','noche','dibujo','antiguo'];
// ruta: arcos, en orden. pais: borde del país que se visita. fondo: espacio. tierra y mar: solo en el mapa "dibujo".
const PALETAS={
  original:{ruta:['#8b7bff','#ff8a4c','#ff4fa8','#22b8c7','#f59a0b','#f43f5e','#58b821','#b45cf0'],pais:'#5db4ff',fondo:'#1b1c20',tierra:'#7cc08a',mar:'#2f7fd0'},
  neon:{ruta:['#ff2bd6','#00e5ff','#b6ff00','#ffe600','#ff5c00','#9d5cff'],pais:'#00e5ff',fondo:'#12091f',tierra:'#5a3fb0',mar:'#1d1147'},
  atardecer:{ruta:['#ffd166','#ff7b54','#ff4d6d','#ffa630','#ff9ebb','#ffe29a'],pais:'#ffb37a',fondo:'#2a1420',tierra:'#f29a6b',mar:'#7a2d5c'},
  tropical:{ruta:['#ffe94a','#ff6f91','#2ee6c5','#ff9f1c','#3fa9ff','#7cf06a'],pais:'#2ee6c5',fondo:'#06262e',tierra:'#ffd98a',mar:'#12a5a8'},
  pastel:{ruta:['#ffc6d9','#c9b8ff','#aee6ff','#fff0a8','#b9f2cf','#ffd3b0'],pais:'#ffffff',fondo:'#3a3550',tierra:'#f7e3cf',mar:'#93b7e6'},
  blanco:{ruta:['#ffffff'],pais:'#ffffff',fondo:'#0c0d0f',tierra:'#8a8f98',mar:'#2b2e34'}
};
// k: ajuste de tamaño para que todas se lean igual de grandes.
const LETRAS={moderna:['Figtree',1],cartel:['Oswald',1],elegante:['Playfair',.97],redonda:['Fredoka',1],mano:['Caveat',1.22]};
function estiloDe(e){
  e=e||{};const mapa=MAPAS.includes(e.mapa)?e.mapa:'satelite',color=Object.hasOwn(PALETAS,e.color)?e.color:'original',letra=Object.hasOwn(LETRAS,e.letra)?e.letra:'moderna';
  const p=PALETAS[color],[familia,k]=LETRAS[letra],r={mapa,color,letra,iconos:e.iconos!==false,...p,familia:`Banderas,${familia},Figtree,sans-serif`,fuente:familia,k,aire:'#3885ff',placa:'#14304d'};
  if(mapa==='antiguo')Object.assign(r,{tierra:'#e3c795',mar:'#b9a57c',borde:'#7a5a33',fondo:color==='original'?'#2b2118':p.fondo,aire:'#e8c98c',placa:'#4a321c'});
  else if(mapa==='dibujo')Object.assign(r,{borde:'#ffffff',aire:p.pais});
  else if(mapa==='noche')Object.assign(r,{tierra:'#24314f',mar:'#0c1530',borde:'#7f95c9',aire:'#3a63d8',placa:'#0f1833'});
  if(mapa!=='satelite'&&color!=='original')r.placa=p.fondo;
  if(mapa==='antiguo'&&color==='original')Object.assign(r,{ruta:['#a4262c','#1f5a7a','#4f6b2a','#7a3e8a','#c0561c','#25605a'],pais:'#8c2f1b'});
  return r;
}
