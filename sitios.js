// Sitios que no son ciudades. Coordenadas aproximadas (puestas a mano). nombre;país;región;lat;lon
const SITIOS=`Presa Palomino;DO;San Juan;18.80;-71.01
Volcán Santa Ana (Ilamatepec);SV;Santa Ana;13.853;-89.630
Isla Saona;DO;La Altagracia;18.15;-68.70
Bahía de las Águilas;DO;Pedernales;17.86;-71.65
Pico Duarte;DO;Cordillera Central;19.023;-70.998
27 Charcos de Damajagua;DO;Puerto Plata;19.73;-70.82
Cayo Levantado;DO;Samaná;19.165;-69.273
Los Haitises;DO;Hato Mayor;19.05;-69.60
Machu Picchu;PE;Cusco;-13.163;-72.545
Salar de Uyuni;BO;Potosí;-20.13;-67.49
Cataratas del Iguazú;AR;Misiones;-25.695;-54.437
Glaciar Perito Moreno;AR;Santa Cruz;-50.50;-73.14
Torres del Paine;CL;Magallanes;-50.94;-73.41
Islas Galápagos;EC;Galápagos;-0.74;-90.31
Isla de Pascua;CL;Valparaíso;-27.12;-109.37
Salto Ángel;VE;Bolívar;5.968;-62.536
Tayrona;CO;Magdalena;11.31;-74.03
Guatapé;CO;Antioquia;6.233;-75.158
Lago de Atitlán;GT;Sololá;14.69;-91.20
Tikal;GT;Petén;17.222;-89.624
Volcán Arenal;CR;Alajuela;10.463;-84.703
Chichén Itzá;MX;Yucatán;20.683;-88.569
Teotihuacán;MX;Estado de México;19.692;-98.844
Gran Cañón;US;Arizona;36.06;-112.14
Yellowstone;US;Wyoming;44.60;-110.50
Yosemite;US;California;37.75;-119.59
Cataratas del Niágara;CA;Ontario;43.08;-79.08
Stonehenge;GB;Inglaterra;51.179;-1.826
Santorini;GR;Egeo Meridional;36.42;25.43
Capadocia;TR;Nevşehir;38.64;34.83
Pirámides de Guiza;EG;Guiza;29.979;31.134
Petra;JO;Ma'an;30.329;35.444
Taj Mahal;IN;Uttar Pradesh;27.175;78.042
Monte Fuji;JP;Honshu;35.361;138.727
Angkor Wat;KH;Siem Riep;13.412;103.867
Monte Everest;NP;Himalaya;27.988;86.925
Bali;ID;Bali;-8.41;115.19
Maldivas;MV;Malé;4.175;73.509
Kilimanjaro;TZ;Kilimanjaro;-3.076;37.353
Serengueti;TZ;Mara;-2.33;34.83
Cataratas Victoria;ZW;Matabeleland;-17.924;25.857
Uluru;AU;Territorio del Norte;-25.344;131.036
Gran Barrera de Coral;AU;Queensland;-18.29;147.70
Bora Bora;PF;Islas de la Sociedad;-16.50;-151.74`.split('\n').map(l=>{const[n,p,r,a,o]=l.split(';');return{id:'s-'+n,nombre:n,pais:p,region:r,lat:+a,lon:+o,sitio:1}});
