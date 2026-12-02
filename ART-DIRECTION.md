# Candela · arte y referencias vigentes

La revisión actual combina dos experiencias: tres universos de cumpleaños y una invitación de boda Black Tie elegida por el usuario. DESIGN.md describe el estudio y los cumpleaños. BODA-ARQUITECTURA.md contiene la especificación completa de la boda, las propiedades Motion, Mailer Kowalski y los textos finales.

## Referencias

Se observaron motion.dev, 21st.dev y uupm.cc: jerarquía tipográfica, demostraciones interactivas, contraste y transiciones que conectan estados. Son referencias de principios; no se copiaron marcas, código de pago ni imágenes. También se revisaron los sitios de invitaciones indicados previamente por el usuario. El artículo de Templett sobre tendencias de cumpleaños de 2026 aportó contexto editorial sobre nostalgia, color, textura y maximalismo; es una observación de un vendedor, no una medición de mercado. Referencia: https://templett.com/blog/2026-birthday-invitation-trends/.

## Recursos originales

Generados con la herramienta integrada image_gen. No se utilizó CLI, credencial externa ni imagen tomada de las referencias. Los originales generados se conservaron en su ubicación de origen y se copiaron al proyecto. Los WebP derivados tienen 900 px de ancho y calidad 88; scripts/prepare-art.mjs reproduce la preparación. Los recursos de iteraciones anteriores se conservan, aunque el diseño vigente usa los siguientes.

| Tema | Original del proyecto | Recurso usado | Peso |
| --- | --- | --- | --- |
| Afterparty | public/art/club-v3.png | public/art/club-v3.webp | 183 964 B |
| Club Cereza | public/art/cherry-v3.png | public/art/cherry-v3.webp | 119 042 B |
| Planeta Fiesta | public/art/orbit-v3.png | public/art/orbit-v3.webp | 63 784 B |
| Boda Atelier | public/art/wedding-atelier.png | public/art/wedding-atelier.webp | 101 068 B |

Carpeta absoluta de recursos: `C:/Users/David Pacheco/Documents/invitacionescumples/public/art`.

## Prompts de arte

Especificaciones finales normalizadas de los tres universos de cumpleaños:

**Afterparty:** Portrait 2:3 contemporary luxury birthday editorial. Sculptural liquid chrome disco sphere and long polished metallic ribbons, ultraviolet and pink light beams, deep ink violet stage and atmospheric haze, a tiny lime orb, physical material detail, theatrical composition. No people, alcohol, text, lettering or logos. An original website art asset, not a website mockup.

**Club Cereza:** Portrait 2:3 refined birthday fashion campaign still life. Two monumental glossy red cherries with sculptural polished chrome stems, a pink satin ribbon, deep merlot glossy stage, dramatic tactile lighting and rich natural material detail. No people, drinks, text, lettering or logos. An original website art asset, not a website mockup.

**Planeta Fiesta:** Portrait 2:3 contemporary children's design toy campaign. Pale lemon inflated balloon planet with a chrome ring, pearlescent retro rocket, peach pink orb, electric cobalt background. Playful sculptural composition, soft studio reflections, sophisticated color and material, no people, text, lettering or logos. An original website art asset, not a website mockup.

Prompt enviado para la boda:

Create an original ultra luxurious wedding editorial still life photographed like a contemporary art fashion campaign. Portrait 2:3. Three sculptural ivory calla lilies and a long flowing matte champagne satin ribbon intertwined with one liquid polished silver ribbon, a small dark ebony sculptural plinth, deep near black charcoal background, subtle pearl reflections, dramatic side spotlight, delicate atmospheric grain. Organic botanical shapes occupy the center and right lower two thirds. Sculptural and tactile, sparse and architectural, not a busy flower arrangement. Strong real material detail and a rich dark negative space toward the upper left for website typography. Black tie wedding, refined avant garde, timeless, no people, no text, no lettering, no logos, no website mockup.

## Evidencia y comprobaciones

Cumpleaños: se verificaron creación y edición local, fotografía, fechas y hora, vistas móvil/escritorio, sobre, música dembow y house, pausa rápida y volumen, silencio, acompañantes desactivados, sí con dos acompañantes (total 3), cambio a no (total 0), identidad conservada, búsqueda y filtros, cierre por fecha vencida y recarga. La interfaz deja claro el almacenamiento local y la ausencia de protección del panel.

Boda: escritorio y móvil, incluyendo 320 px. Apertura con Enter, cronograma, drawer y retorno de foco, tarjetas por clic y alternativa estática con pausa, validación del límite, RSVP sí/no, actualización y revisión del pase, QR real, descarga del calendario, vista previa del correo. Se corrigieron el foco de salida del sobre, el foco del resultado tras AnimatePresence y el ancho del email en móvil. Se comprobó que una negativa retira el pase y los acompañantes, y una nueva afirmativa genera revisión 3 con dos personas.

Pruebas de datos: Repository, zonas horarias, cierre, límites e identidades. Música: herencia del tema, selección explícita, silencio, validación y persistencia. Boda: validación, cancelación de jobs obsoletos, revocación de pase, consentimiento, fechas futuras de recordatorios, ICS con CRLF/UTF-8 plegado, escape HTML, clave idempotente y reintentos del contrato de worker. TypeScript y compilación de producción se ejecutan antes de entrega.

No se han enviado correos ni activado recordatorios. El calendario se descargó y se inspeccionó; no se importó en una cuenta real. Pendientes: datos reales, autenticación, backend, correo y despliegue. No se verificó el gesto en hardware táctil, la entrega en clientes de email ni una tasa de fotogramas o puntuación Lighthouse.
