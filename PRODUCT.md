# Candela

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Anfitriones que crean invitaciones de cumpleaños e invitados que las abren desde el teléfono, normalmente mediante un enlace de WhatsApp.

## Product Purpose

Elegir un tema, personalizar una invitación, previsualizarla, guardarla y consultar las confirmaciones. El invitado encuentra fecha, hora y ubicación y responde sí o no con su nombre, mensaje opcional y acompañantes permitidos.

## Capabilities and Constraints

Next.js y TypeScript estricto. Tres temas iniciales: infantiles, adolescentes y adultos. Persistencia local mediante Repository; no existen backend, autenticación ni despliegue. No presentar enlaces como publicados, respuestas como enviadas a otro dispositivo ni el panel como protegido. Identificar respuestas mediante UUID, respetar límites de acompañantes y cierre en la zona horaria del evento. No añadir pagos. El encargo posterior de boda incorpora una arquitectura de correo transaccional, todavía sin proveedor ni envíos activos.

## Brand Commitments

Festivo, cálido, memorable y cuidado. El usuario pide experiencias expresivas con apertura de sobre, fotografía con bordes en movimiento, secciones que se construyen al avanzar y celebración al aceptar. Ha pedido eliminar el símbolo radial junto al nombre y toda la cabecera de plataforma en la invitación. Una sola indicación visible para abrir el sobre.

## Evidence on Hand

Contenido de demostración en español y arte original en public/art. La imagen aportada el 16 de octubre de 2026 señala las barras superiores que deben desaparecer. No existen datos reales de clientes, testimonios ni métricas de rendimiento.

## Accessibility & Inclusion

Teclado, foco visible, contraste, preferencia de movimiento reducido y lectura sin animaciones. Las animaciones no bloquean detalles ni confirmación.

## Música y dirección vigente

El rediseño combina tipografía de cartel, cursiva editorial, arte original y energía de club. Los temas vigentes son Afterparty, Club Cereza y Planeta Fiesta. Cuatro ambientes instrumentales originales (dembow, house, disco y pop espacial) se sintetizan localmente con Web Audio; son opt-in, tienen pausa y volumen, y el anfitrión puede elegir silencio. No se ofrecen grabaciones comerciales ni publicación musical externa. Las decisiones visuales completas viven en DESIGN.md.

## Extensión de boda autorizada

El usuario pidió una boda Black Tie en ébano y champaña, Motion con físicas, cronograma con drawers, moodboard 3D y arquitectura de correo con pase QR y calendario. La demostración se encuentra en /boda; BODA-ARQUITECTURA.md conserva alcance, textos, propiedades exactas y límites. Los datos de Elena y Nicolás son ficticios. No se ha desplegado ni conectado un servicio de correo.
El diseño de boda ahora está integrado en el filtro Bodas del catálogo, en el editor y en el panel local. Se personalizan nombres, fecha y zona, tres lugares, portada, foto de historia, galería de ocho polaroids y ambiente musical. El mapa expansible usa las direcciones del editor. Las respuestas utilizan el mismo repositorio del panel y un token por invitación, sin duplicar personas al editar. Tailwind y la configuración manual de shadcn están preparados en components.json, app/tailwind.css y components/ui; no se añadió un segundo proyecto.

El usuario autorizó MP3 propio, arranque al abrir el sobre, volumen/pausa, fondo degradado animado, controles de cristal, nombres dorados, flores interactivas y regalos. El editor incluye ideas, enlace de lista y datos de transferencia. La tarjeta no inicia pagos; solo muestra/copia información configurada. El MP3 usa IndexedDB local y metadatos tipados; la reproducción depende del gesto y de la política del navegador. No se conectó almacenamiento remoto, banco ni servicio de correo.
