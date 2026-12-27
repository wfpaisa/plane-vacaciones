# Vacaciones · Revisión del 27 de diciembre de 2026

## Resultado de la implementación

Se implementaron las 13 mejoras. La auditoría original se conserva debajo para comparar los hallazgos con el resultado.

- En móvil se ven las seis secciones en dos filas. Detalles despliega ciudades, viajeros y acciones. Viajeros muestra el saldo por persona y permite editar cada fila. El resumen admite indicadores en varias líneas. Sin gastos, el primer registro se ofrece junto al presupuesto y el anillo aparece después de guardar.
- Los diálogos nativos aíslan el foco y lo devuelven al cerrar. Si falla el mapa, la lista ocupa el espacio disponible y permite reintentar. Los mapas decorativos del viaje muestran solo la ruta. Los marcadores de lugares siguen en el mapa interactivo.
- Cada sección carga sus datos al necesitarlos y conserva los ya obtenidos. Los errores ofrecen reintentos locales. Los documentos se cargan aparte en Viajeros. Se cancela la suscripción aunque termine de conectarse después de salir. Un índice por día evita recorrer todos los lugares para cada día.
- La demo limita el ritmo y reintenta rechazos por cuota. La sustitución se hace al completar los registros. Si el proceso se interrumpe puede quedar una copia marcada «en preparación». Se verificaron dos ejecuciones completas (6 paradas, 96 lugares y 49 gastos cada una) y un fallo simulado 429 seguido de 500 que conservó la demo anterior.
- Vite se ejecuta directamente desde el proyecto. La compilación separa los proveedores de mapas. La caché inicial excluye sus módulos y reutiliza los recursos con hash sin cambios. Guardar exige datos completos, incluido el checklist.

### Comparación local

| Indicador | Antes | Después |
|---|---:|---:|
| JS de entrada, gzip | 399,50 KB | 106,95 KB |
| CSS de entrada, gzip | 29,25 KB | 17,96 KB |
| Precarga sin conexión, sin comprimir | 3,52 MB | 1,86 MB |
| Resumen con 20 lugares, frío / caliente | 130 / 57 ms | 85 / 51 ms |
| Resumen con 1.000 lugares, frío / caliente | 189 / 109 ms | 149 / 97 ms |
| De Resumen a Gastos, 20 lugares, frío / caliente | 47 / 29 ms | 32 / 32 ms |
| De Resumen a Gastos, 1.000 lugares, frío / caliente | 48 / 41 ms | 36 / 42 ms |
| Primeros marcadores en Ruta con OpenFreeMap, frío / caliente | 826 / 352 ms | 764 / 358 ms |

Medianas de cinco muestras por escenario y versión en Chromium a 390 × 844 px. Cada par usó un perfil nuevo y una segunda navegación con caché HTTP, sin service worker. Se compararon compilaciones de producción de HEAD y del árbol modificado, con respuestas locales simuladas a partir de la demo. Para Resumen se midió hasta el siguiente fotograma tras aparecer el itinerario, sin red externa. Para Gastos se midió desde el clic hasta el siguiente fotograma con las cifras. Ruta usó el proveedor público con 20 lugares. Son mediciones de laboratorio. Las pequeñas diferencias en caliente pueden deberse a variabilidad. El módulo opcional de MapLibre sigue pesando 1,06 MB sin comprimir y Vite advierte sobre su tamaño.

### Verificación

Pasaron las 66 pruebas de Bun (647 aserciones), Svelte Check, TypeScript de scripts y la compilación. Se comprobó en Chromium la navegación, el foco, el primer gasto, el reintento de documentos, la recuperación de OpenFreeMap, la pantalla completa, la salida con suscripciones pendientes y la lectura sin conexión. También se actualizó la caché desde la compilación anterior y se abrió la aplicación sin red. Se revisaron anchos de 320, 390, 430 y 1.440 px. No se probó Google Maps con una clave real, la instalación en dispositivos físicos ni el rendimiento de producción.

---

## Auditoría previa a la implementación

### Qué corregir primero

| Prioridad | Hallazgo y efecto | Cambio propuesto y prueba de aceptación |
|---|---|---|
| Alta | Al bloquear los servicios externos, Inicio, Ruta y Lugares reservan gran parte de la pantalla para un mapa gris. En Lugares apenas aparece el buscador al pie de la primera pantalla. | En ProviderMap y las vistas, detectar errores de carga o espera excesiva, mostrar «Mapa no disponible» y Reintentar. Contraer el mapa para que se pueda consultar el itinerario sin desplazarse por un espacio vacío. Probar con solicitudes externas bloqueadas y al recuperar la red. |
| Alta | En Inicio → Nuevo viaje, el foco permanece en el botón de apertura. El primer Tab llega a un enlace de fondo. | En Modal.svelte, usar dialog con showModal o gestionar foco e inactividad del fondo. Verificar entrada al formulario, Tab y Mayús+Tab dentro del diálogo, Escape y devolución del foco al botón original. |
| Alta | En una base nueva, bun run demo recibió HTTP 429 al crear lugares. Quedaron 20 lugares y cero gastos. El script borra la demo anterior antes de completar la nueva. | En scripts/demo.ts, limitar el ritmo, aplicar reintentos acotados ante 429 y preparar la copia antes de sustituir la anterior. Ejecutar dos veces con los límites predeterminados y comparar los conteos con el guion. Simular una interrupción y verificar que la versión completa sigue disponible. |
| Alta | TripStore.load espera siete consultas en Promise.all. Por código, si falla solo documentos, tampoco se asignan los datos del viaje que sí llegaron. | Separar los errores por sección, mantener el resumen disponible y ofrecer reintento local. Simular un 500 de documentos y comprobar que se puede seguir consultando Ruta. Evitar mostrar cero cuando falta información. |

### UX y diseño móvil

Prueba en Chromium a 390 × 844. El documento mantuvo los 390 px de ancho en Inicio y las seis secciones. Hay problemas dentro de los componentes.

1. **Navegación.** En TripPage.svelte, el desplazamiento horizontal deja Gastos parcialmente visible y oculta Checklist y Viajeros al inicio. Al seleccionar Gastos puede quedar recortado. Centrar la opción activa y añadir una pista de desplazamiento o un menú de secciones. Comprobar las seis opciones a 320, 390 y 430 px.
2. **Cabecera.** El título, las ciudades, las fechas, las pestañas y las acciones ocupan unos 330 px antes del contenido. Mostrar título y fechas en una cabecera compacta, con ciudades y acciones secundarias desplegables. En Ruta debe verse al menos la primera parada sin desplazar con el mapa contraído.
3. **Resumen.** El indicador «20 con día · 0 visitados» sobresale de la tarjeta Lugares. Permitir dos líneas o apilar los datos. Probar con tres cifras y texto ampliado.
4. **Viajeros.** A 390 px el primer retrato ocupa casi todo el espacio restante. Usar filas con avatar pequeño, nombre y saldo, con edición desplegable. Mantener la cuadrícula de escritorio. Verificar que se distinguen varios miembros y se encuentra la acción de añadir.
5. **Gastos.** Con cero registros, el gráfico vacío y el presupuesto dominan la primera pantalla. Mostrar «Registrar primer gasto» junto al saldo y reducir el anillo hasta tener movimientos. Comprobar que el primer registro actualiza total y disponible.

### Rendimiento

Compilación local de producción con Vite 7.3.7 en 2,52 s. El comando bun run build quedó esperando en bunx durante la revisión. Se usó node_modules/.bin/vite build --config web/vite.config.ts. El tiempo de compilación no mide la velocidad de la interfaz.

| Recurso | Tamaño sin comprimir | Gzip reportado por Vite |
|---|---:|---:|
| JavaScript principal | 1.386 kB | 399,5 kB |
| Worker de MapLibre | 508 kB | sin dato |
| CSS | 197 kB | 29,3 kB |

1. **Separar el mapa del inicio de sesión.** ProviderMap importa ambos proveedores y TripMap importa MapLibre de forma estática. Cargar el proveedor elegido bajo demanda. Comprobar en red que entrar al formulario de acceso no requiere ejecutar MapLibre y comparar el tamaño del JS inicial.
2. **Revisar la descarga sin conexión junto con el cambio anterior.** web/vite.config.ts y web/sw.js incluyen 14 recursos que suman 3,52 MB en disco, con cache: reload al instalar. Esa cifra incluye los recursos de la tabla y no representa bytes transferidos. Separar lo esencial de lo opcional y reutilizar archivos con hash sin cambios. Verificar apertura sin red después de instalar y actualizar.
3. **Medir viajes grandes.** TripStore descarga seis colecciones completas además del viaje. Medir apertura con 20 y 1.000 lugares, posponer datos secundarios y conservar totales exactos en el resumen. Revisar también la salida rápida del viaje mientras se crean suscripciones. destroy solo libera las que ya se resolvieron. Comprobar que al volver a Inicio no quedan suscripciones del viaje.
4. **Medir antes y después.** Repetir cinco cargas en frío y en caliente con el mismo dispositivo, red y proveedor real. Registrar bytes transferidos, aparición del contenido principal, tiempo hasta poder usar el mapa y respuesta al cambiar de pestaña. No hay medición de producción ni de Core Web Vitals en esta revisión.

### Cobertura y límites

- 63 pruebas de Bun aprobadas en 10 archivos, 638 aserciones. Incluyen cuentas, documentos, calendario, mapas, integración MCP y enlaces compartidos. Svelte Check informó cero errores y advertencias.
- Se probó el acceso, el diálogo de creación y la navegación por las seis secciones con datos temporales. En escritorio a 1440 × 900 se revisaron Viajeros y Checklist. La demo quedó incompleta por el 429. No se verificaron de extremo a extremo todas las operaciones de edición, sincronización entre dispositivos ni instalación sin conexión.
- Se bloquearon solicitudes externas en Chromium. La prueba de mapa evalúa el estado de fallo. Quedan pendientes la calidad cartográfica, los tiempos reales de proveedores, la búsqueda externa y la tasa de cambio en vivo.
