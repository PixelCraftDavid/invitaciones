# Candela

Demostración local de invitaciones de cumpleaños y bodas con Next.js, React y TypeScript estricto.

## Ejecutar

```sh
npm install
npm run dev -- --port 3001
npm test
npm run typecheck
npm run build
```

El servidor de desarrollo usa .next-dev; producción usa .next.

## Experiencia

Tres diseños originales: Afterparty, Club Cereza y Planeta Fiesta. Inicio, catálogo por categoría, editor con fotografía de hasta 2 MB, fechas con zona horaria explícita, vista previa móvil/escritorio, guardado y enlace local. La invitación incluye sobre, coreografía de scroll, fotografía con borde SVG vivo, cuenta atrás, ubicación y RSVP editable. No presenta marca ni navegación del estudio.

Música instrumental original sintetizada en Web Audio: dembow de reggaetón, house, disco y pop espacial. El anfitrión elige el ambiente o Sin música. El invitado activa el sonido; dispone de pausa y volumen. El visualizador usa un analizador real. El audio se detiene al ocultar la pestaña, salir de la vista o cambiar de pista. No se incluyen canciones comerciales ni integración con Spotify.

El RSVP solicita nombre y mensaje opcional. Solo ofrece acompañantes al responder sí y si están habilitados, respetando el límite. UUID y token por invitación permiten actualizar sin duplicar; el nombre no identifica a la persona. Al aceptar aparecen confeti y globos finitos. El panel separa sí/no, busca y filtra, suma invitados, acompañantes y total. No inventa una lista de personas sin respuesta.

## Arquitectura

- lib/data.ts: modelos, validación, zonas horarias y Repository local intercambiable.
- components/Studio.tsx y StudioViews.tsx: navegación, editor, catálogo y panel.
- components/InvitationDesign.tsx: representación separada de los datos y del tema.
- components/EnvelopeIntro.tsx y useSceneMotion.ts: apertura y coreografía GSAP.
- components/Music.tsx y lib/sound-engine.ts: controles y composición de audio.
- app/system.css, experience.css y effects.css: estudio, invitaciones y efectos.
- public/art: originales PNG y derivados WebP; scripts/prepare-art.mjs prepara los nuevos derivados.

DESIGN.md describe el sistema vigente. ART-DIRECTION.md documenta referencias, arte y prompts. artifacts contiene evidencia visual de las comprobaciones.

## Firebase y Vercel

El proyecto usa Firestore para invitaciones y RSVP y Vercel Blob para fotografías y MP3 compartidos. Cuando las variables de Firebase están configuradas, el enlace público carga el documento desde Firestore, el anfitrión inicia sesión con correo y contraseña para editar y consultar el panel, y los invitados guardan una respuesta privada bajo el evento con autenticación anónima. El panel no consulta respuestas desde la ruta pública. Sin credenciales, sigue funcionando la demostración local.

1. En Firebase Console crea un proyecto, una app web y Firestore. No hace falta habilitar Firebase Storage.
2. En Authentication habilita Email/Password y Anonymous. La pareja anfitriona crea su cuenta desde “Tu estudio”.
3. Copia `.env.example` como `.env.local` y reemplaza los cuatro valores de Firebase de la app web.
4. Publica las reglas incluidas: `npx firebase-tools login`, `npx firebase-tools use --add`, y `npx firebase-tools deploy --only firestore:rules`. Selecciona el proyecto que configuraste.
5. En Vercel → Storage crea una tienda **Blob pública** y conéctala a este proyecto; marca la opción para añadir `BLOB_READ_WRITE_TOKEN` a las variables del proyecto. La app emite tokens de subida breves solo tras validar una sesión Firebase no anónima. Configura también las cuatro variables `NEXT_PUBLIC_FIREBASE_*` en Production y Preview y vuelve a desplegar.
6. Para usar Blob desde local, conecta también el entorno Development a la tienda y trae las variables con `vercel env pull`. No publiques `BLOB_READ_WRITE_TOKEN` ni lo incluyas en variables `NEXT_PUBLIC_`.

Las reglas de Firestore validan la fecha límite y el tope de acompañantes; las respuestas solo las puede leer el anfitrión autenticado y cada invitado solo puede editar su propio documento. Las fotos optimizadas y los MP3 de hasta 20 MB se guardan en Blob. Los archivos tienen URL pública para que puedan verse/reproducirse desde la invitación; las respuestas RSVP permanecen privadas en Firestore. El enlace copiado después de guardar apunta a la ficha compartible una vez conectados Firebase, Blob y el despliegue.

## Límites

Sin configurar Firebase y sus reglas, la app está en modo local: no existe autenticación ni publicación, el enlace no traslada los datos a otro dispositivo, y localStorage no protege el panel. Las respuestas RSVP guardan una identidad anónima por navegador para poder modificarlas; cambiar de navegador crea otra identidad. Para editar una respuesta desde otro dispositivo hace falta un flujo de recuperación con correo o un código privado. La vista de confirmación por correo, QR y recordatorios sigue siendo de demostración; no se envían correos ni se programan recordatorios.

Firebase sustituye Repository cuando está configurado. Despliega siempre las reglas de `firestore.rules` y `storage.rules` antes de compartir enlaces. Configura App Check en Firebase para producción si necesitas reducir tráfico automatizado.

## Verificación

Las pruebas de datos cubren guardado y actualización, identidades distintas con nombres iguales, límites, respuestas negativas, cierre y zonas horarias; también música heredada, selección explícita, silencio y persistencia. El código se comprueba con TypeScript estricto y compilación de producción.

La comprobación visual de esta revisión se documenta en ART-DIRECTION.md. Movimiento reducido implementado con CSS y matchMedia. No se han medido FPS ni Lighthouse; queda pendiente probar tacto, teclado y audio en un teléfono físico.

## Candela Atelier: boda Black Tie

`/boda` abre la invitación de Elena y Nicolás, con datos de demostración: ébano, champaña, arte botánico original, Motion, sobre arrastrable, parallax, shader WebGL acotado, cronograma con drawers, moodboard 3D y RSVP con pase QR y calendario descargable. `/boda/arquitectura` permite leer la especificación en el navegador. BODA-ARQUITECTURA.md incluye arquitectura detallada, propiedades exactas, textos y el contrato Mailer Kowalski.

La lógica de correo tiene planificación por revisión, cancelación, consentimiento e interfaces de cola/transporte; los tests usan un transporte falso. El producto solo guarda localmente y muestra la vista previa HTML. No hay proveedor conectado, proceso activo, correos enviados, recordatorios programados ni verificación real de acceso mediante QR.

## Boda personalizable en el estudio

Atelier · Black Tie forma parte del catálogo (filtro Bodas) y del mismo editor y panel de respuestas. El editor permite ambos nombres, fecha/hora/zona, ciudad, foto de portada y de historia, texto, cierre del evento, tres momentos con sus lugares, direcciones y coordenadas opcionales, galería de hasta ocho fotos con títulos/recuerdos/orden y selección musical. Las imágenes JPG/PNG/WebP de hasta 2 MB se optimizan antes del guardado local. Las ilustraciones de galería predeterminadas están identificadas como ejemplos.

La vista previa usa el mismo WeddingExperience con movimiento, sonido y RSVP desactivados; responde al ancho del dispositivo simulado mediante container queries. Al abrir una invitación guardada se mantienen el sobre, los gestos, Motion, metal líquido, parallax, cronograma y dress code. Cada invitación tiene su propia apertura en sessionStorage y su propio token RSVP; cumpleaños y bodas comparten el repositorio del panel. /boda?invite=ID recupera la boda local y permite abrir los pases QR de esa invitación. No incluye datos de invitados en el enlace.

El carrusel suministrado por el usuario se integró y adaptó en components/ui/polaroid-line-carousel.tsx: cuerda, pinzas, gravedad, inercia y balanceo, autoplay con pausa, flechas, Home/End y soporte táctil sin bloquear el scroll vertical. La simulación se pausa fuera de pantalla y al ocultar la pestaña; reduced motion y la pausa global conservan una galería navegable sin balanceo. El demo independiente está en components/ui/demo.tsx. Los paisajes se pintan de forma diferida y se reutilizan en memoria.

El mapa expansible de components/ui/expandable-map.tsx usa Motion layout y resorte 200/27/0.8; se abre con toque, teclado o hover de ratón. Escape primero contrae la tarjeta. La cuadrícula es ilustrativa: las direcciones editadas alimentan Google Maps y Waze. Solo se muestran coordenadas cuando el anfitrión las introduce; no se simula ubicación en vivo.

### Estructura compatible con shadcn y Tailwind

El proyecto ya tenía Next.js y TypeScript estricto. Se añadió Tailwind 4 con @tailwindcss/postcss en postcss.config.mjs, y app/tailwind.css como entrada de utilidades y tokens semánticos. Los estilos de autor siguen en app/system.css, experience.css, effects.css y boda/wedding.css para conservar la identidad.

components.json configura shadcn: React Server Components, TSX, iconos Lucide, alias @/components/ui y @/lib/utils. tsconfig.json resuelve @/* desde la raíz. lib/utils.ts exporta cn con clsx y tailwind-merge. components/ui se creó como destino estable para componentes reutilizables y para que los imports y futuras incorporaciones desde el registro coincidan; la lógica específica de boda permanece en components/wedding.

No hace falta volver a ejecutar init en este proyecto. Para añadir después un componente del registro: npx shadcn@latest add button (revisando el cambio generado). En un proyecto nuevo sin configuración, la vía CLI es npx shadcn@latest init; la instalación manual equivalente está documentada por [shadcn](https://ui.shadcn.com/docs/installation/manual). La integración de PostCSS sigue la [guía oficial de Tailwind para Next.js](https://tailwindcss.com/docs/installation/framework-guides/nextjs).

La música se elige entre los cuatro ambientes instrumentales originales, un MP3 propio o Sin música. Los archivos propios se guardan como Blob en IndexedDB; en la invitación solo se almacena su referencia. No se suministran canciones comerciales.

## Música propia, flores y regalos

El editor admite MP3 de hasta 20 MB, comprueba extensión, tipo, cabecera y decodificación/duración real antes de guardarlo. lib/audio-store.ts almacena el Blob en IndexedDB (candela-media/music) y CustomMusic guarda únicamente ID, nombre, tamaño y duración en la invitación. No se carga el binario en localStorage ni se envía a un servidor. MusicPreview permite escucharlo y cambiar de vuelta a los ambientes originales.

Al tocar o deslizar el sello, WeddingEnvelope llama start() dentro del gesto, antes de esperar la apertura. El archivo se prepara de antemano y FileMusicEngine inicia HTMLMediaElement.play() y AudioContext.resume() de forma síncrona; un GainNode controla volumen y el analizador alimenta la onda real. Hay pausa, reanudación sin reiniciar la canción, bucle y volumen de 0 a 100 %. El sonido se detiene al ocultar la pestaña o desmontar la experiencia. Al volver a una invitación ya abierta no se reproduce sin otro gesto. Si el navegador bloquea la solicitud, el control de música muestra cómo activarlo. Esto sigue las restricciones descritas por [MDN sobre play()](https://developer.mozilla.org/en-US/docs/Web/API/HTMLMediaElement/play) y [autoplay](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay). No se puede garantizar el arranque en todos los dispositivos o configuraciones; móvil físico no se verificó.

La boda incorpora un degradado forestal/ciruela/champaña en capas que animan transform/opacity; controles de cristal con tinte, reflejo fino y radios curvos; nombres dorados; dos tulipanes SVG con hojas, pétalos independientes y respuesta a toque/teclado/puntero. El viento se detiene fuera de vista y al ocultar la pestaña. Pausar movimiento y prefers-reduced-motion detienen el fondo y los bucles; las interacciones conservan sus estados legibles. No se añadieron dependencias.

En el apartado 07 se activa la caja de regalos, se escriben ideas, título y enlace de lista, y opcionalmente banco, titular, cuenta/CLABE/IBAN y concepto. La caja abre la tapa en 3D; la tarjeta gira y responde al puntero. Los botones copian cuenta y concepto, con confirmación y error. Solo se permiten URLs http/https. La tarjeta muestra datos para que el invitado use su banco: no procesa transferencias ni pagos. No se inventa una cuenta cuando está desactivada o sin configurar.

El MP3 permanece en el navegador en el que se subió. Una URL compartida con otro dispositivo necesita backend y almacenamiento remoto para que el archivo y los datos estén disponibles. La demo conserva los límites de autenticación y publicación ya descritos.
