# Candela · dirección vigente

## Una fiesta que empieza con la invitación

Sistema editorial con energía de club: carteles grandes, fotografías escultóricas, tipografía condensada y cursivas de contraste. El estudio usa papel #f5f1e8, tinta #191819, lima #d9ef83 y naranja #ed6e47. La marca es tipográfica, sin símbolo radial. Las invitaciones ocupan la pantalla completa, sin cabecera ni bandas del estudio.

## Tres universos

- Afterparty (`party`): tinta violeta #151020, blanco cálido #f6efed y lima #d9f784; Anton, cromo y luz violeta. Ambiente dembow de 96 BPM.
- Club Cereza (`table`): merlot #421329, rosa #fbd4df y acento #fac3d3; Cormorant Garamond, cerezas, satén y composición editorial. Ambiente disco de 112 BPM.
- Planeta Fiesta (`orbit`): cobalto #2148de, limón #f0f5b0 y rosa suave; Fredoka, cohete nacarado y planeta inflable. Pop espacial de 100 BPM.

DM Sans sirve los detalles y las herramientas. Fuentes WOFF2 locales, con licencias en public/fonts. El arte nuevo es original; las miniaturas son portadas reales del componente InvitationDesign.

## Ritmo y composición

Un único botón abre el sobre. El sello desaparece, la solapa gira, la carta asciende y el foco pasa al nombre. Escape permite entrar directamente. La apertura de una invitación guardada se recuerda durante la sesión.

La portada dispersa letras y retira la imagen al bajar. La historia se ensambla en posiciones distintas; el recorte SVG de la fotografía respira y distorsiona sus bordes manteniendo el centro nítido. Un campo de partículas dibujado en canvas aporta profundidad. El vinilo gira al reproducir música. La postal de ubicación revela ruta y pin y enlaza a Google Maps; la ruta es ilustrativa, no cartografía real. Confirmar un sí guardado lanza confeti desde ambos lados y siete globos, durante un tiempo acotado.

GSAP y ScrollTrigger se cargan bajo demanda en la invitación. No hay scroll secuestrado ni secciones fijadas. Los detalles y el RSVP tienen accesos directos. CSS anima transform y opacity en controles y bucles. La distorsión SVG queda limitada a imágenes visibles; canvas limita densidad y resolución en móvil. IntersectionObserver y visibilitychange pausan decoración fuera de vista y con la pestaña oculta. La vista previa permanece estable.

prefers-reduced-motion conserva contenido estático y elimina la ceremonia y los efectos. El control Pausar movimiento permite detener el movimiento adicional. La música es independiente: siempre empieza por un gesto explícito y se detiene al ocultar o abandonar la vista.

## Sonido

Cuatro arreglos instrumentales originales sintetizados con Web Audio: dembow, house, disco y pop espacial. Sin grabaciones de artistas ni peticiones a servicios musicales. Play, pausa, volumen y visualizador conectado al analizador real. El anfitrión puede elegir un ambiente diferente al predeterminado o desactivar la música.

## Interfaz de trabajo

Catálogo con tres categorías, editor por grupos de datos y vista previa móvil/escritorio. Panel con búsqueda, filtro, respuestas separadas y sumas reales. Controles táctiles de al menos 44 px, inputs de 16 px, foco visible, formularios nativos y confirmaciones explícitas. Estados vacíos, errores y éxito conservan la misma identidad.

## Extensión Atelier · boda

La boda tiene un registro independiente: #11120f, #ece4d2 y #d7c5a0, Cormorant Garamond y DM Sans. Utiliza Motion por petición explícita; el flujo de cumpleaños mantiene su GSAP existente, sin motores superpuestos en una misma escena. El sistema conserva una única autoridad visual en este documento y detalla la implementación de la boda en BODA-ARQUITECTURA.md. El sitio de boda es una demostración con datos ficticios y correo inactivo.

La integración con el estudio conserva esta dirección: cuarto tema en Bodas y pieza editorial independiente en inicio, nombres y fotografías reales del anfitrión en la misma representación. Las miniaturas usan WeddingPoster estático, sin WebGL ni simulaciones. Polaroids sobre negro, papel marfil y pinzas cálidas; mapa de carbón con pin verde salvia. El preview permanece silencioso y estable; las animaciones pertenecen a la experiencia abierta. El mapa se declara ilustrativo y nunca muestra LIVE. Los cambios del RSVP llegan al panel local común, sin una segunda copia del registro.

## Atelier vivo · octubre de 2026

La ampliación conserva el fondo ébano y suma oliva (#56644b), ciruela (#674057) y champaña, con una capa oscura para sostener el contraste. Dos campos de gradientes animan transform/opacity en un fondo fijo; la foto se funde por una máscara en el borde, sin un corte vertical. Los nombres usan #dec38e. El cristal se limita a controles y al reproductor: tinte suficiente, blur estático de 10–12 px, brillo interior y borde fino; existe un fondo opaco de reserva.

Los tulipanes constituyen una pausa narrativa entre recuerdos y cronograma. Dos ilustraciones SVG originales florecen al toque o teclado y usan resorte al responder al puntero. En móvil se ubican abajo y a los lados de la lectura, con overflow:clip para que el foco no desplace horizontalmente la escena. La caja y la tarjeta siguen el mismo material: papel champaña, cinta oliva y reverso verde profundo. La tapa y el giro comunican el cambio de estado; los datos y controles no requieren esperar una secuencia.

La vista previa es estática y no precarga el MP3. En la invitación abierta el gesto del sello inicia el sonido; pausa/volumen son independientes de la pausa de movimiento. Ningún audio se presenta como reproducción activa hasta que el motor confirme el arranque.
