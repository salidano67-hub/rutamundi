// Textos de la app en español, inglés y francés. Cada clave lleva los tres, en ese orden: [es, en, fr].
// Otros archivos suman los suyos con sumarTextos({...}). Se leen con tx('clave',{n:3}): cada {n} del texto se reemplaza.
// En el HTML: data-tx (texto), data-tx-ph (placeholder), data-tx-al (aria-label).
const IDIOMAS=['es','en','fr'],TEXTOS={};
const sumarTextos=t=>{Object.assign(TEXTOS,t)};
const {idioma,ponIdioma,tx,num,nomPais,nomLugar,traducir}=(()=>{
  const CL='tw-idioma';let act='es';
  // La primera vez se usa el idioma del teléfono, si es uno de los tres; si no, español.
  try{const g=localStorage.getItem(CL);act=IDIOMAS.includes(g)?g:(navigator.languages||[navigator.language]).map(l=>String(l).slice(0,2).toLowerCase()).find(l=>IDIOMAS.includes(l))||'es'}catch{}
  const idioma=()=>act;
  const tx=(k,v={})=>{const t=TEXTOS[k];if(!t){console.warn('Falta el texto',k);return k}return(t[IDIOMAS.indexOf(act)]??t[0]).replace(/\{(\w+)\}/g,(m,c)=>c in v?v[c]:m)};
  const num=(n,dec=0)=>{const[a,b]=Math.abs(n).toFixed(dec).split('.');return(n<0&&+n.toFixed(dec)?'-':'')+a.replace(/\B(?=(\d{3})+$)/g,{es:'.',en:',',fr:'\u00a0'}[act])+(b?(act==='en'?'.':',')+b:'')};
  const regiones={},paises={};
  // nomPais(codigo[, idioma]): "" es mar abierto.
  const nomPais=(c,i=act)=>{if(!c)return tx('mar');const k=i+c;if(!(k in paises)){let n=c;try{n=(regiones[i]??=new Intl.DisplayNames([i],{type:'region'})).of(c)||c}catch{}paises[k]=n}return paises[k]};
  // Un lugar conocido se muestra en el idioma elegido; si la persona le puso su propio nombre, se respeta.
  const nomLugar=p=>{const n=NOMBRES[p.id];return n&&n.includes(p.nombre)?n[{en:0,es:1,fr:2}[act]]:p.nombre};
  function traducir(raiz=document){
    if(raiz===document)document.documentElement.lang=act;
    for(const[a,f]of[['tx',(e,t)=>e.textContent=t],['tx-ph',(e,t)=>e.placeholder=t],['tx-al',(e,t)=>e.setAttribute('aria-label',t)]])
      raiz.querySelectorAll(`[data-${a}]`).forEach(e=>f(e,tx(e.getAttribute('data-'+a),{app:MARCA.nombre})));
  }
  const ponIdioma=i=>{if(!IDIOMAS.includes(i))return;act=i;try{localStorage.setItem(CL,i)}catch{}traducir();document.dispatchEvent(new Event('idioma'))};
  return{idioma,ponIdioma,tx,num,nomPais,nomLugar,traducir};
})();

sumarTextos({
 'mar':['Mar abierto','Open sea','Pleine mer'],
 'app.lema':['Arma tu travel wrapped','Make your travel wrapped','Crée ton travel wrapped'],
 'app.idioma':['Idioma','Language','Langue'],
 'app.globo':['Globo con la ruta dibujada','Globe with your route drawn on it','Globe avec ton itinéraire'],
 'tot.km':['km','km','km'],
 'tot.lugares':['lugares','places','lieux'],
 'tot.tramos':['tramos','legs','trajets'],
 'tot.paises':['países','countries','pays'],
 'tot.lugar1':['lugar','place','lieu'],
 'tot.tramo1':['tramo','leg','trajet'],
 'tot.pais1':['país','country','pays'],

 'viajes.boton':['Viaje abierto','Open trip','Voyage ouvert'],
 'viajes.cambiar':['Mis viajes','My trips','Mes voyages'],
 'viajes.defecto':['Viajes {a}','Trips {a}','Voyages {a}'],
 'viajes.titulo':['Mis viajes','My trips','Mes voyages'],
 'viajes.nota':['Haz uno por año o por viaje. Cada uno tiene su ruta, su título y su video.','Make one per year or per trip. Each has its own route, title and video.','Fais-en un par année ou par voyage. Chacun a son itinéraire, son titre et sa vidéo.'],
 'viajes.nuevo':['Viaje nuevo','New trip','Nouveau voyage'],
 'viajes.nombre':['Nombre','Name','Nom'],
 'viajes.ej':['Por ejemplo, {a} o Luna de miel','For example, {a} or Honeymoon','Par exemple, {a} ou Lune de miel'],
 'viajes.crear':['Crear','Create','Créer'],
 'viajes.guardar':['Guardar','Save','Enregistrer'],
 'viajes.cancelar':['Cancelar','Cancel','Annuler'],
 'viajes.vacio':['Sin lugares todavía','No places yet','Aucun lieu pour l’instant'],
 'viajes.abierto':['Abierto','Open','Ouvert'],
 'viajes.renombrar':['Cambiar el nombre de {n}','Rename {n}','Renommer {n}'],
 'viajes.borrar':['Borrar {n}','Delete {n}','Supprimer {n}'],
 'viajes.seguro':['¿Borrar «{n}» con sus fotos? No se puede deshacer.','Delete “{n}” and its photos? This can’t be undone.','Supprimer « {n} » et ses photos ? C’est irréversible.'],
 'viajes.si':['Borrar','Delete','Supprimer'],
 'viajes.cerrar':['Listo','Done','OK'],

 'ruta.titulo':['Tu ruta','Your route','Ton itinéraire'],
 'ruta.cero':['Empezar de cero','Start over','Repartir de zéro'],
 'ruta.ejemplo':['Ver un ejemplo','See an example','Voir un exemple'],
 'ruta.nota':['Esta ruta es solo un ejemplo. Cámbiala o empieza de cero.','This route is just an example. Change it or start over.','Cet itinéraire est un exemple. Modifie-le ou repars de zéro.'],
 'ruta.vacio':['Todavía no hay lugares. Añade primero el sitio desde donde saliste.','No places yet. First add the place you set off from.','Aucun lieu pour l’instant. Ajoute d’abord ton point de départ.'],
 'ruta.ayuda':['Arrastra los puntos de la izquierda para cambiar el orden. Los tramos por tierra se miden por carretera y los demás en línea recta. En tren es una aproximación.','Drag the dots on the left to change the order. Land legs are measured by road and the rest in a straight line. For trains it’s an estimate.','Fais glisser les points à gauche pour changer l’ordre. Les trajets terrestres sont mesurés par la route, les autres à vol d’oiseau. En train, c’est une estimation.'],
 'ruta.vacia':['Ruta vacía','Route cleared','Itinéraire vidé'],
 'ruta.transporte':['Transporte hasta {n}','Transport to {n}','Transport jusqu’à {n}'],
 'ruta.mismo':['Mismo lugar que el anterior: no cuenta como tramo','Same place as the one before: not counted as a leg','Même lieu que le précédent : ne compte pas comme trajet'],
 'ruta.mover':['Mover {n}. Usa las flechas arriba y abajo','Move {n}. Use the up and down arrow keys','Déplacer {n}. Utilise les flèches haut et bas'],
 'ruta.borrar':['Borrar {n}','Remove {n}','Supprimer {n}'],
 'ruta.borrado':['Borraste {n}','{n} removed','{n} supprimé'],
 'ruta.deshacer':['Deshacer','Undo','Annuler'],

 'medio.avion':['Avión','Plane','Avion'],
 'medio.carro':['Carro','Car','Voiture'],
 'medio.autobus':['Autobús','Bus','Bus'],
 'medio.tren':['Tren','Train','Train'],
 'medio.barco':['Barco','Boat','Bateau'],
 'medio.moto':['Moto','Motorbike','Moto'],
 'medio.bici':['Bicicleta','Bicycle','Vélo'],
 'medio.pie':['A pie','On foot','À pied'],

 'ini.titulo':['El inicio del video','How the video starts','Le début de la vidéo'],
 'ini.campo':['Título (opcional)','Title (optional)','Titre (facultatif)'],
 'ini.defecto':['Así se ve mi travel wrapped {a}','This is my travel wrapped {a}','Voici mon travel wrapped {a}'],
 'ini.elegir':['Elegir foto o clip','Choose a photo or clip','Choisir une photo ou un clip'],
 'ini.cambiar':['Cambiar','Change','Changer'],
 'ini.quitar':['Quitar','Remove','Retirer'],
 'ini.nota':['Opcional. Se queda en este teléfono, no se sube a ningún sitio.','Optional. It stays on this device and isn’t uploaded anywhere.','Facultatif. Elle reste sur cet appareil et n’est envoyée nulle part.'],
 'ini.foto':['Foto de inicio','Opening photo','Photo de début'],
 'ini.noabre':['Este navegador no puede mostrar ese archivo. Prueba con una foto JPG o un clip MP4.','This browser can’t show that file. Try a JPG photo or an MP4 clip.','Ce navigateur ne peut pas afficher ce fichier. Essaie une photo JPG ou un clip MP4.'],
 'ini.tipo':['Elige una foto o un clip de video.','Choose a photo or a video clip.','Choisis une photo ou un clip vidéo.'],
 'ini.noguarda':['{n}. No se pudo guardar: tendrás que elegirlo otra vez si cierras la página.','{n}. It couldn’t be saved: you’ll have to choose it again if you close the page.','{n}. Impossible de l’enregistrer : il faudra le choisir à nouveau si tu fermes la page.'],

 'datos.titulo':['Tus datos','Your data','Tes données'],
 'datos.nota':['Tus viajes y fotos se guardan solo en este navegador. Nadie más los ve, tampoco quien te pasó el enlace. Si borras los datos del navegador, se pierden: guarda una copia de vez en cuando.','Your trips and photos are saved only in this browser. Nobody else can see them, not even the person who sent you the link. If you clear your browser data they’re lost, so save a copy now and then.','Tes voyages et tes photos sont enregistrés uniquement dans ce navigateur. Personne d’autre ne les voit, pas même la personne qui t’a envoyé le lien. Si tu effaces les données du navigateur, ils sont perdus : enregistre une copie de temps en temps.'],
 'datos.guardar':['Guardar una copia','Save a copy','Enregistrer une copie'],
 'datos.abrir':['Abrir una copia','Open a copy','Ouvrir une copie'],
 'datos.sinfotos':['La copia lleva todos tus viajes, sin las fotos ni los clips. Sirve para pasarlos a otro teléfono.','The copy has all your trips, without photos or clips. Use it to move them to another device.','La copie contient tous tes voyages, sans les photos ni les clips. Elle sert à les passer sur un autre appareil.'],
 'datos.archivo':['copia de mis viajes','copy of my trips','copie de mes voyages'],
 'datos.guardada':['Copia guardada','Copy saved','Copie enregistrée'],
 'datos.abierta':['Viajes añadidos: {n}','Trips added: {n}','Voyages ajoutés : {n}'],
 'datos.mala':['Ese archivo no es una copia de {app}.','That file isn’t a {app} copy.','Ce fichier n’est pas une copie de {app}.'],
 'datos.nopudo':['No se pudo guardar la copia.','The copy couldn’t be saved.','Impossible d’enregistrer la copie.'],
 'datos.ver':['Ver los datos de la ruta','See the route data','Voir les données de l’itinéraire'],
 'datos.copiar':['Copiar los datos','Copy the data','Copier les données'],
 'datos.copiados':['Datos copiados','Data copied','Données copiées'],
 'datos.manten':['Mantén pulsado el texto para copiarlo','Press and hold the text to copy it','Appuie longuement sur le texte pour le copier'],
 'datos.creditos':['Ciudades: GeoNames (CC BY 4.0). Mapa: Natural Earth. Imagen de la Tierra: NASA Blue Marble. Banderas: Twemoji (CC BY 4.0). Iconos: Lucide.','Cities: GeoNames (CC BY 4.0). Map: Natural Earth. Earth image: NASA Blue Marble. Flags: Twemoji (CC BY 4.0). Icons: Lucide.','Villes : GeoNames (CC BY 4.0). Carte : Natural Earth. Image de la Terre : NASA Blue Marble. Drapeaux : Twemoji (CC BY 4.0). Icônes : Lucide.'],

 'barra.anadir':['Añadir lugar','Add place','Ajouter un lieu'],
 'barra.ver':['Ver animación','Play animation','Voir l’animation'],

 'buscar.dialogo':['Añadir un lugar','Add a place','Ajouter un lieu'],
 'buscar.campo':['Ciudad, país o sitio','City, country or sight','Ville, pays ou site'],
 'buscar.al':['Buscar un lugar','Search for a place','Chercher un lieu'],
 'buscar.listo':['Listo','Done','OK'],
 'buscar.mapa':['¿No aparece? Márcalo en el mapa','Not listed? Mark it on the map','Introuvable ? Place-le sur la carte'],
 'buscar.nada':['No encontré ese lugar. Márcalo en el mapa.','Place not found. Mark it on the map.','Lieu introuvable. Place-le sur la carte.'],
 'buscar.fallo':['No se pudo cargar la lista de ciudades. Revisa la conexión y vuelve a escribir.','The city list couldn’t load. Check your connection and type again.','La liste des villes n’a pas pu se charger. Vérifie ta connexion et tape à nouveau.'],
 'buscar.carga':['Cargando ciudades…','Loading cities…','Chargement des villes…'],
 'buscar.volver':['Volver a {n}','Back to {n}','Retour à {n}'],
 'buscar.ya':['Ya estás en {n}. Elige otro lugar.','You’re already in {n}. Choose another place.','Tu es déjà à {n}. Choisis un autre lieu.'],
 'buscar.anadido1':['Añadido: {n}. Llevas {km} km en 1 tramo.','Added: {n}. {km} km so far in 1 leg.','Ajouté : {n}. {km} km en 1 trajet.'],
 'buscar.anadido':['Añadido: {n}. Llevas {km} km en {t} tramos.','Added: {n}. {km} km so far in {t} legs.','Ajouté : {n}. {km} km en {t} trajets.'],
 'buscar.despues':['¿A dónde fuiste después?','Where did you go next?','Et ensuite, où ?'],
 'buscar.salida':['¿Desde dónde saliste?','Where did you set off from?','Quel est ton point de départ ?'],
 'marcar.al':['Mapa para marcar un punto','Map to mark a point','Carte pour placer un point'],
 'marcar.acercar':['Acercar','Zoom in','Zoomer'],
 'marcar.alejar':['Alejar','Zoom out','Dézoomer'],
 'marcar.mueve':['Mueve el mapa hasta que la punta quede sobre el sitio.','Move the map until the tip is over the place.','Déplace la carte jusqu’à ce que la pointe soit sur le lieu.'],
 'marcar.nombre':['Nombre del sitio','Place name','Nom du lieu'],
 'marcar.ej':['Por ejemplo, Playa Rincón','For example, Rincón Beach','Par exemple, Plage Rincón'],
 'marcar.falta':['Escribe un nombre primero','Type a name first','Écris d’abord un nom'],
 'marcar.volver':['Volver','Back','Retour'],
 'marcar.poner':['Añadir este punto','Add this point','Ajouter ce point'],

 'peli.dialogo':['Animación de tu ruta','Animation of your route','Animation de ton itinéraire'],
 'peli.globo':['Globo que recorre tu ruta','Globe following your route','Globe qui suit ton itinéraire'],
 'peli.cerrar':['Cerrar la animación','Close the animation','Fermer l’animation'],
 'peli.momento':['Momento de la animación','Animation position','Position dans l’animation'],
 'peli.pausar':['Pausar','Pause','Pause'],
 'peli.otra':['Ver otra vez','Watch again','Revoir'],
 'peli.play':['Reproducir','Play','Lire'],
 'peli.prepara':['Preparando el globo…','Getting the globe ready…','Préparation du globe…'],
 'peli.sin3d':['Este navegador no puede mostrar el globo en 3D. Prueba con otro navegador.','This browser can’t show the 3D globe. Try another browser.','Ce navigateur ne peut pas afficher le globe en 3D. Essaie un autre navigateur.'],
 'peli.nocarga':['No se pudo cargar el globo. Revisa la conexión.','The globe couldn’t load. Check your connection.','Le globe n’a pas pu se charger. Vérifie ta connexion.'],
 'peli.intentar':['Intentar otra vez','Try again','Réessayer'],
 'video.archivo':['Mi travel wrapped','My travel wrapped','Mon travel wrapped'],
 'video.bajar':['Descargar','Download','Télécharger'],
 'video.volver':['Volver','Back','Retour'],
 'video.singuardar':['Aquí no se pueden guardar archivos. Si estás en la app de Claude, abre esta página en Chrome. Si alguien te pasó el enlace, graba la pantalla de tu teléfono mientras ves la animación.','Files can’t be saved here. If you’re in the Claude app, open this page in Chrome. If someone sent you the link, record your phone’s screen while the animation plays.','Impossible d’enregistrer des fichiers ici. Si tu es dans l’app Claude, ouvre cette page dans Chrome. Si quelqu’un t’a envoyé le lien, enregistre l’écran de ton téléphone pendant l’animation.'],
 'video.creando':['Creando tu video. No cierres esta pantalla.','Making your video. Keep this screen open.','Création de ta vidéo. Garde cet écran ouvert.'],
 'video.cancelar':['Cancelar','Cancel','Annuler'],
 'video.nopuede':['Este navegador no puede crear el video. Abre esta misma página en Chrome actualizado.','This browser can’t make the video. Open this page in an up-to-date Chrome.','Ce navigateur ne peut pas créer la vidéo. Ouvre cette page dans Chrome à jour.'],
 'video.corte':['El video se interrumpió. Cierra la animación, ábrela otra vez e inténtalo sin salir de la pantalla.','The video was interrupted. Close the animation, open it again and retry without leaving the screen.','La vidéo a été interrompue. Ferme l’animation, rouvre-la et réessaie sans quitter l’écran.'],
 'video.fallo':['No se pudo crear el video.','The video couldn’t be made.','La vidéo n’a pas pu être créée.'],
 'video.confirma':['Tu video está listo. Confirma para guardarlo.','Your video is ready. Confirm to save it.','Ta vidéo est prête. Confirme pour l’enregistrer.'],
 'video.boton':['Guardar video ({mb} MB)','Save video ({mb} MB)','Enregistrer la vidéo ({mb} Mo)'],
 'video.hecho':['Listo. Tu video se guardó en las descargas.','Done. Your video was saved to your downloads.','C’est fait. Ta vidéo est dans tes téléchargements.'],
 'video.valver':['Volver a la animación','Back to the animation','Retour à l’animation'],
 'video.listo':['Tu video está listo.','Your video is ready.','Ta vidéo est prête.'],
 'video.espera':['Espera unos segundos y vuelve a tocar Guardar.','Wait a few seconds and tap Save again.','Attends quelques secondes et touche à nouveau Enregistrer.'],
 'video.noguarda':['No se pudo guardar el video.','The video couldn’t be saved.','La vidéo n’a pas pu être enregistrée.']
});
