# Candela Atelier · Elena & Nicolás

Dirección elegida por el usuario: Black Tie, ébano y champaña. Nombres, fecha y lugares son demostración. La experiencia vive en `/boda`; la explicación navegable, en `/boda/arquitectura`.

## Concepto y arquitectura del sitio

Una carta privada que se convierte en una pieza editorial. La cuadrícula se rompe con nombres descentrados, fotografía botánica escultórica, un cronograma horizontal en escritorio y una secuencia vertical en móvil. No hay cabecera de SaaS ni acumulación de bloques iguales. El negro #11120f, el marfil #ece4d2 y la champaña #d7c5a0 mantienen continuidad con el arte original. Cormorant Garamond aporta contraste y cursiva; DM Sans sirve los datos y controles. Los archivos de fuente son locales.

1. **Sobre:** una sola indicación; sello de cera arrastrable y alternativa de toque/Enter. Fecha y ciudad visibles. Escape entra directamente. No es un cargador artificial: el contenido ya está disponible detrás.
2. **Portada:** los nombres, la fecha y la ciudad dominan. Acceso directo a confirmar y flecha hacia la historia. Arte botánico con parallax y campo metálico WebGL independiente del texto.
3. **Historia:** revelado progresivo de palabras, cuerpo de texto estable y fotografía en una columna descentrada.
4. **Cronograma:** tres momentos comparables. El icono enlaza visualmente con un drawer que contiene explicación, mapa ilustrativo y enlaces a Google Maps y Waze. El mapa decorativo no pretende ser cartografía real ni una reserva de venue.
5. **Dress code:** dos tarjetas tridimensionales; reverso con paleta y detalles. Clic/Enter funciona además del hover. La versión sin movimiento sustituye las caras sin giro.
6. **RSVP:** sí/no, nombre, correo de prueba, mensaje opcional y acompañantes solo al aceptar. Stepper limitado a dos. Consentimiento separado para futuros recordatorios. Guardado local y confirmación clara.
7. **Pase:** QR auténtico, revisión del registro y número de personas. Descarga de calendario y vista previa del correo. Al rechazar se retira el pase. Modificar conserva ID, incrementa revisión y sustituye token.

## Arquitectura técnica de movimiento

Se instaló `motion` a petición del usuario. La boda utiliza Motion; el flujo de cumpleaños conserva su GSAP existente. No se montan ambos motores sobre una misma escena. `MotionConfig` respeta la preferencia del sistema; un contexto adicional comparte la pausa manual.

| Pieza | Propiedades exactas | Física y salida |
| --- | --- | --- |
| Sello | `drag="y"`, `dragConstraints={{top:-150,bottom:0}}`, `dragElastic={.12}`, `dragSnapToOrigin`, `whileTap={{scale:.96}}` | Abre por offset inferior a −65 px o velocidad inferior a −420 px/s. Rotación derivada de y: −16° a 0°. `useSpring`: stiffness 180, damping 24, mass .8. Exit: opacity 0, scale .92, y −80; 220 ms. |
| Solapa y carta | `rotateX: 0 → -180`; carta `y:0 → -180`, `rotate:0 → 4` | Solapa 500 ms; carta 650 ms, retraso 150 ms; ease [.23,1,.32,1]. Ceremonia excepcional, reversible mediante Escape o navegación. |
| Botón magnético | `whileHover={{backgroundColor:'#f0e7d4'}}`, `whileTap={{scale:.98}}`; transform translate3d con dos resortes | Desplazamiento de 12–14% de la distancia al centro. stiffness 180, damping 22, mass .6; solo ratón fino. Al salir vuelve a cero. |
| Parallax | `useScroll({target:hero,offset:['start start','end start']})` → `useSpring` → `useTransform` | stiffness 80, damping 28, mass .8. Imagen: translateY 0→95 px, scale 1→1.06. Nombre: 0→−80 px y opacity 1→.1. Se escribe `transform`, no layout ni estado React por fotograma. |
| Texto | `whileInView` con transform translateY(12%)→0 y opacity .5→1; `viewport={{once:true,amount:.7}}` | 650 ms, stagger 45 ms por palabra. El HTML base es legible si no hay JS. |
| Cronograma | `layout`, `layoutId="moment-icon-{id}"`, `whileTap={{scale:.985}}` | stiffness 280, damping 30, mass .85. El ID expresa la continuidad del icono entre lista y drawer. |
| Drawer | `AnimatePresence`, transform translateX(100%)→0→100%, opacity 0→1→0 | 320 ms; ease [.32,.72,0,1]. `dialog` nativo mantiene foco, inercia del fondo y Escape. Vuelve al disparador al cerrar. |
| Moodboard | `animate={{rotateY:open?180:0}}` con perspective 1200 y backface hidden | stiffness 90, damping 20, mass .8. Mantiene una alternativa por clic/teclado y caras estáticas con movimiento reducido. |
| Selección RSVP | `layoutId="w-rsvp-selection"`; `AnimatePresence mode="wait"` entre formulario y resultado | stiffness 300, damping 32, mass .8. Resultado opacity 0→1 y translateY12→0 en 250 ms; salida 150 ms. El foco llega al resultado después de montarse. |
| Confeti metálico | 38 `motion.i`, opacity [0,1,1,0] y transform con tres puntos; sin repeat | 2.6–3.02 s, tiempos [0,.35,1], linear. Solo tras guardar un sí; nunca al recuperar una respuesta. Se desmonta, no intercepta clics y se omite con movimiento reducido o pausa. |

`useSpring` y `useScroll` evitan renders React por frame, pero no implican que todo el cálculo ocurra fuera del hilo principal. Se usan transform y opacity para facilitar composición; no se ha medido una tasa de fotogramas. El shader WebGL tiene resolución acotada y tope de 30 fps, con pausa por IntersectionObserver y visibilidad. Un fondo CSS y la imagen sostienen la experiencia si WebGL falla. Los efectos no fijan el scroll ni bloquean la consulta de datos.

## Mailer Kowalski

Es un nombre interno para esta arquitectura, no una librería de Emil Kowalski ni un proveedor de correo activo. La demostración implementa el planificador, el modelo de cola, un worker con contratos tipados y una plantilla HTML; el transporte y la base de datos todavía no están conectados.

```mermaid
sequenceDiagram
  participant G as Invitado
  participant API as API RSVP
  participant DB as DB y Outbox
  participant W as Worker Kowalski
  participant M as Proveedor de correo
  G->>API: Respuesta + token + idempotency key
  API->>API: Validar identidad, plazo, límites y consentimiento
  API->>DB: Transacción: upsert, revisión, pase y jobs
  DB-->>API: Commit
  API-->>G: Respuesta guardada + pase
  W->>DB: Claim due jobs con lease y SKIP LOCKED
  W->>DB: Releer revisión y consentimiento
  W->>M: HTML, texto, QR PNG e ICS + clave idempotente
  M-->>W: Message ID
  W->>DB: Guardar resultado o reintento
```

### Datos y transacción

- `weddings`: id, owner_id, config pública, fecha UTC, zona IANA y deadline.
- `guest_responses`: id UUID, wedding_id, identidad/token de edición con hash, nombre, email, sí/no, acompañantes, mensaje, consentimiento, revisión y updated_at. Unicidad por `(wedding_id,response_id)`, nunca por nombre.
- `passes`: response_id, revisión, hash del token opaco, revoked_at. El token tiene entropía criptográfica; su URL no incluye nombre, email ni acompañantes.
- `mail_outbox`: clave única `boda:respuesta:revisión:tipo`, due_at, status, attempts, lease_token, lease_until, provider_message_id. Solo el servidor puede consultar la cola.

En la misma transacción se bloquea y actualiza la respuesta, se aumenta la revisión, se revoca el pase anterior y se cancelan los jobs pendientes anteriores. Respuesta afirmativa: pase nuevo + confirmación. Respuesta negativa: agradecimiento sin QR ni ICS y sin recordatorios. Los formularios web deben enviar un token de edición opaco y una clave de idempotencia; el backend no debe confiar en UUID aportados sin autorización.

### Envío y seguimiento

`lib/mailer-kowalski.ts` expone `KowalskiQueue`, `KowalskiTransport`, `MessageRenderer`, `shouldDeliver` y `runKowalskiBatch`. El worker reclama hasta veinte jobs, valida revisión y consentimiento justo antes de renderizar y transmite con la clave estable del job. El proveedor/adaptador debe honrar esa idempotencia: no se promete entrega exactamente una vez sin ella. Un fallo entre aceptación y commit puede requerir reintentar con la misma clave. Una edición concurrente con un envío ya aceptado no puede retirar ese correo; el pase anterior sí queda revocado.

Reintentos exponenciales de 30 s hasta 1 h; después del límite, estado failed y revisión del registro privado. Producción requiere lease atómico con vencimiento, firma y deduplicación de webhooks, bajas/bounces/supresión y trazabilidad sin publicar PII. El contrato de cola no sustituye una base de datos ni las credenciales del proveedor.

Se calculan recordatorios a **21 y 7 días** del evento, únicamente para asistentes que los solicitaron y para fechas futuras. Antes de cada envío se reevalúan asistencia, revisión, consentimiento, evento y dirección de correo. No hace falta “IA” para esa decisión: reglas deterministas evitan inferencias sobre invitados. Un enlace abierto no permite saber quién no respondió; perseguir ausentes requiere una lista previa autorizada. No se ha creado una automatización externa ni un proceso activo de envíos.

### Correo y pase

Correo con tablas de presentación, CSS inline y adaptación de padding/título para móvil; texto plano equivalente. QR PNG como `cid:pass.png` para el email real, y data URL únicamente en la vista previa exportable. El QR debe apuntar en producción a un token validado por backend y el personal de acceso debe autenticarse; la URL no es una lista pública de asistentes.

Archivo `text/calendar` con UTF-8, CRLF, líneas plegadas, DTSTART/DTEND UTC, UID estable y SEQUENCE creciente. La descarga `.ics` funciona ahora. El correo mostrado es una vista previa sin envío. Apple/Google Calendar requieren que la persona importe o acepte el archivo; no se añade silenciosamente a su cuenta.

### API de producción propuesta

`GET /api/weddings/:slug/public` devuelve solo config pública. `PUT /api/weddings/:id/rsvp` valida el token del invitado y aplica una transacción. `GET /api/passes/:opaqueToken` expone solo lo imprescindible, con autorización del verificador para datos personales. `GET /api/host/weddings/:id/responses` exige sesión del propietario. El worker y los webhooks de correo no son endpoints públicos sin firma. El panel local existente no ofrece autenticación; no debe reutilizarse como autorización de producción.

## Textos finales

| Momento | Texto |
| --- | --- |
| Apertura | **Una carta para ti.** Desliza el sello hacia arriba o tócalo para abrir. |
| Portada | **El comienzo de todo.** Algunas historias merecen una noche que dure para siempre. |
| Historia | **No fue un instante. Fueron todos.** Las conversaciones sin reloj. Los viajes sin mapa. La certeza de habernos encontrado. Ahora queremos celebrar todo lo que nos trajo hasta aquí, rodeados de quienes hacen nuestra vida más bonita. |
| Ceremonia | **El sí.** El momento que lo cambia todo. Acompáñanos a celebrar el comienzo de nuestra vida juntos. |
| Cóctel | **El brindis.** La luz de la tarde, una copa en la mano y nuestras personas favoritas. El mejor preludio para una noche inolvidable. |
| Celebración | **La noche.** Una mesa para compartir, historias que se cruzan y una pista que nos espera. La cena comienza a las ocho; el resto, que lo escriba la música. |
| Vestimenta | **Black Tie. Tu propia firma.** Elegancia que se siente. Una noche para vestir de recuerdo. Reservamos el blanco y el marfil para la novia. |
| Transición | Y si la vida es un instante, **que nos encuentre celebrando.** |
| RSVP | **Hay un lugar con tu nombre.** Nos ilusiona imaginarte ahí. Confírmanos antes del 1 de mayo de 2027. |
| Respuestas | **Sí, celebraré con ustedes.** / **No podré acompañarlos.** |
| Éxito | **Nos vemos en el comienzo.** El mejor recuerdo empieza contigo. |
| No asistencia | **Gracias por hacérnoslo saber.** Te tendremos presente. |
| Correo afirmativo | Asunto: **Tu lugar en nuestra historia.** Preheader: Una noche, nuestras personas favoritas y un sí que lo cambia todo. Cuerpo: Nos hace muy felices celebrar contigo. Guarda tu pase y añade la fecha a tu calendario. Con amor, Elena y Nicolás. |
| Recordatorio 21 días | Asunto: **Cada vez más cerca.** En unas semanas, el mejor lugar será encontrarnos. Aquí están los detalles para llegar, vestir el momento y guardar tu pase. |
| Recordatorio 7 días | Asunto: **Ya casi es nuestra noche.** Falta una semana para compartir un recuerdo que llevaremos siempre. Nos vemos el sábado, a las cinco. |

Los avisos de demostración permanecen visibles en el producto hasta que exista una integración real.

## Verificación y límites

Pruebas automatizadas de validación, acompañantes, cierre, versión estable, revocación del pase, cancelación de trabajos, consentimiento, calendario, escape de HTML, transporte idempotente y reintentos. Navegador: sobre por teclado, cronograma y retorno del foco, moodboard por clic, RSVP sí/no, límite, edición y persistencia, QR y descarga ICS, vista previa del correo y adaptación móvil. La evidencia final está en `artifacts`.

Pendientes: datos reales de la pareja, backend, autenticación, almacenamiento remoto, proveedor de correo, verificador QR y despliegue. No se han enviado correos. No se ha probado una cuenta real de Apple/Google Calendar, la entrega en clientes de email, hardware móvil físico, un gesto táctil real ni una auditoría automatizada de accesibilidad o rendimiento.

## Referencias primarias

[Motion useSpring](https://motion.dev/docs/react-use-spring), [AnimatePresence](https://motion.dev/docs/react-animate-presence), [Layout animations](https://motion.dev/docs/react-layout-animations), [useScroll](https://motion.dev/docs/react-use-scroll). Inspiración de ecosistema: [21st.dev](https://21st.dev/) y [UI/UX Pro Max](https://uupm.cc/). Enlaces de ubicación: [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started), [Waze Deep Links](https://developers.google.com/waze/deeplinks). Formato calendario: [RFC 5545](https://www.rfc-editor.org/info/rfc5545/).

## Integración de catálogo, editor y componentes (17 de octubre de 2026)

El tema wedding comparte Invitation y Repository con cumpleaños. WeddingDetails contiene el segundo nombre, ciudad, historia, fin, momentos y galería; toWeddingConfig deriva los instantes de inicio/fin/RSVP a partir de la fecha y zona elegidas. El lugar principal gobierna la primera tarjeta del cronograma. WeddingData distribuye la configuración sin duplicar datos en cada escena. La ruta /boda?invite=ID consulta exclusivamente el registro local correspondiente; una invitación inexistente muestra una explicación, sin fingir publicación.

Invitation elige WeddingPoster en catálogo y WeddingExperience en la vista previa. Esta última utiliza preview=true: silencia sonido, no monta sobre ni accesos de RSVP, no escribe respuestas ni reejecuta escenas durante la edición. Container queries hacen que la composición responda al ancho de 390 o 1040 px simulado, independientemente de la ventana exterior. MusicDock queda fuera del contenedor de consulta para conservar su posición fija; el confeti se monta en un portal del body.

La galería usa el componente entregado por el usuario como base, en components/ui/polaroid-line-carousel.tsx. La cuerda es una parábola; los desplazamientos usan un resorte críticamente amortiguado k=70. El péndulo usa fuerza -38a, amortiguación -4.2v y velocidad de la línea. Las escrituras por frame afectan transform, visibilidad y z-index, sin render de React por fotograma. La corriente de aire está activa solo en pantalla; autoplay se detiene durante foco, hover, arrastre, pestaña oculta, pausa manual o reduced motion. Se añadieron Home/End, controles de 44 px, pausa y estados vacío/una foto. El ejemplo del usuario con seis URLs está en components/ui/demo.tsx.

ExpandableMap compone una tarjeta oscura con cuadrícula ilustrativa, edificios y pin salvia. motion.div usa layout y transition={type:'spring', stiffness:200, damping:27, mass:0.8}; el tamaño pasa de 260×155 a un máximo de 360×330 sin desbordar el drawer móvil. La misma acción sirve para toque y teclado; Escape la contrae antes de cerrar el drawer. Google Maps y Waze reciben las coordenadas introducidas o la dirección editada. No se solicita geolocalización ni se anuncia un estado LIVE.

Las respuestas de boda se guardan una sola vez en candela-responses con invitationId, UUID, revisión, pase y borradores de trabajos de correo. El panel proyecta ese mismo registro: una modificación no genera otra fila. candela-guest-ID identifica a la persona por navegador y por invitación, nunca por su nombre. El calendario usa nombres, inicio, fin y lugar personalizados. Los trabajos siguen siendo una demostración inactiva.

### Comprobación de esta integración

Pruebas de Node, tsc estricto y build de producción correctos. En navegador: catálogo Bodas e inicio, creación y edición de Lucía & Andrés (datos de prueba), fecha y tres lugares, selección/reproducción de música, carga de portada y reemplazo/reordenación de polaroids, guardado y recuperación por ID, apertura personalizada, mapa expansible con direcciones y Escape, carrusel con flechas/teclado/pausa, RSVP afirmativo con límite de un acompañante, cambio a negativo sin duplicado, panel 1+1=2 y posterior 0, búsqueda/filtro, cierre por fecha, correo con nombres/fecha y respuesta con movimiento pausado sin confeti. Revisiones a 390 y 320 px sin desbordamiento horizontal; revisión de escritorio y de Club Cereza tras integrar Tailwind. El enlace sin registro local muestra su explicación. El servidor de desarrollo se reinició tras la compilación para renovar su caché de rutas.

Capturas de esta entrega: artifacts/wedding-editor-integrated-desktop.png, wedding-integrated-mobile.png y wedding-map-integrated-mobile.png. La prueba de fotografías usa el arte botánico de demostración del propio proyecto; no son fotografías reales de una pareja. La adición múltiple de archivos y el gesto táctil en hardware físico no se verificaron en navegador. No se enviaron correos ni se publicó ningún enlace remoto.

## Música propia y Atelier vivo

CustomMusic es una referencia tipada a un Blob MP3 en IndexedDB, no una cadena base64 en Invitation. audioStore es la frontera de almacenamiento reemplazable por un proveedor remoto. El formulario valida hasta 20 MB, cabecera MPEG/ID3 y decodificación con metadata real. FileMusicEngine prepara un elemento audio oculto, inicia play()/resume() dentro del gesto del sello, comparte un único MediaElementAudioSourceNode por elemento y usa GainNode para volumen y AnalyserNode para el visualizador. El elemento cambia de key al cambiar de pista, evitando reutilizar una fuente ya conectada. Los listeners y URL temporales se liberan al salir. La vista previa de diseño no precarga el archivo.

El componente WeddingAtmosphere dibuja capas de gradiente estáticas y anima transform/opacity (24 y 19 segundos), con grano estático y una capa oscura para sostener el texto. El movimiento se pausa con visibilidad, pausa manual y preferencias del sistema. Los botones usan una única familia de cristal: borde curvo, tinte oscuro, brillo interior y blur estático. Los nombres pasan a #dec38e y la fotografía se integra con máscara lateral.

WeddingGarden añade dos tulipanes SVG originales. El estado abierto responde a clic, Enter y Espacio; los pétalos usan resorte duration .5/bounce .2 y el puntero usa stiffness 180/damping 22/mass .6. El viento es CSS, acotado por IntersectionObserver y visibilitychange. La composición móvil coloca las flores debajo de la lectura y usa overflow:clip para que enfocar la decoración no origine desplazamiento horizontal.

WeddingGifts recibe una configuración separada: activación, ideas, lista y transferencia opcional. La tapa conserva una transformación de reposo explícita scale(1) al terminar whileTap, evitando un retorno a escala cero observado en móvil. La apertura usa resorte .5/.2, las opciones aparecen con altura/opacity .25 y la tarjeta usa perspectiva, giro 180° y tilt por puntero. Pausa/reduced motion conservan los datos estáticos. Escape cierra y devuelve el foco a la caja. Cuenta y concepto se copian con estado de éxito/error; no existe llamada bancaria, monto ni procesamiento de pagos. Los enlaces se limitan a http/https.

Comprobaciones: pruebas de formato/tamaño MP3, configuración heredada, validación de lista y banco, arranque síncrono del motor, volumen y liberación de recursos. Navegador con MP3 sintético silencioso (5.004 s): carga y persistencia, pausado antes del sello y reproduciéndose después (currentTime > 0), pausa, volumen con teclado y cambio ambiente/MP3 sin error. Caja, giro, enlaces y confirmación de copia; Escape y pausa de movimiento; escenas a 390 y 320 px sin desbordamiento del documento. El archivo de prueba no queda seleccionado en la invitación entregada: la demo usa house. No se verificó un dispositivo iOS/Android físico ni restricciones personalizadas de autoplay. Compartir el archivo requiere almacenamiento remoto; no se enviaron correos ni se efectuaron transferencias.
