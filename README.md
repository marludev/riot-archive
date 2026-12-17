# Riot Archive

Visor local en español para una exportación personal de Riot Games. La portada, las fuentes y los iconos se sirven desde este equipo. No hace falta una API de Riot ni una API de IA.

## Abrir la app

Con Node.js 22 o 24 y npm, ejecuta `npm ci` y después `npm run dev`. Abre [la aplicación local](http://127.0.0.1:3000). Para usar la compilación de producción, ejecuta `npm run build` y luego `npm start`.

- La aplicación muestra únicamente el importador hasta que selecciones un reporte válido. Arrastra el ZIP de Riot o abre su carpeta descomprimida. Para cambiar de cuenta durante la sesión usa [Importar reporte](http://127.0.0.1:3000/importar).
- Si el ZIP está protegido, introduce la contraseña del archivo en la página. El ZIP y su contraseña se procesan en el navegador. El reporte se sustituye solo cuando la importación termina correctamente. Al recargar o cerrar la pestaña se descarta el reporte y tienes que volver a importarlo.
- Importa una sola cuenta por vez. Se admiten ZIP de hasta 128 MB y 10.000 entradas, con hasta 128 MB de JSON y CSV descomprimidos. El reporte debe contener `riotAccount/account_info.json` en la raíz o dentro de una carpeta.
- **⌘ K** o **Ctrl K** abre la búsqueda global. Selecciona un registro para consultar sus campos o el original. El explorador muestra también los archivos vacíos, el texto de Riot y los productos sin actividad.

## Navegación

Cada sección es una página de App Router. El resumen está en `/`. El resto de las páginas usan `/cuenta`, `/accesos`, `/compras`, `/chats`, `/reportes`, `/soporte`, `/juegos/league-of-legends`, `/juegos/valorant`, `/explorador` e `/importar`. El layout comparte la navegación y el proveedor del reporte. Al cambiar de página se reutiliza la copia que está en memoria.

Puedes guardar un enlace a [los accesos de 2026](http://127.0.0.1:3000/accesos?anio=2026) o a [la tienda de LoL](http://127.0.0.1:3000/compras?vista=store). Las pestañas y los filtros usan los parámetros `vista`, `anio`, `tipo`, `producto`, `orden`, `pagina` y `q`. Al abrir un enlace directo, primero se pide el reporte. Tras importarlo se abre la sección solicitada con sus filtros.

## Privacidad

El texto del filtro de cada lista aparece en la URL como `q` y puede quedar en el historial del navegador. Elimina ese parámetro antes de compartir un enlace si contiene información privada. Para buscar datos sensibles, usa **⌘ K** o **Ctrl K**. La búsqueda global se mantiene en memoria y no modifica la URL.

Usa la app en un equipo de confianza sin publicar el servidor ni compartir el puerto. Solo escucha en la interfaz local. El modo privado oculta varios campos sensibles en pantalla. La app trabaja con el reporte en la memoria de la pestaña y el servidor no lee la carpeta de Descargas. Para detener el servidor, pulsa Ctrl+C en la terminal que lo ejecuta.

No guardes el reporte en `public`. La configuración local queda fuera del control de versiones. No hay analítica de la app, persistencia del reporte en el navegador ni llamadas a servicios de IA.

## Cómo interpretar los datos

- El primer registro es la primera fecha de actividad disponible. La fecha de apertura de la cuenta podría ser distinta.
- El gráfico cuenta todos los eventos de acceso. La tarjeta de inicios de sesión cuenta solo los eventos Login. League / TFT agrupa League/TFT PC, lol y TFT. Otros agrupa los servicios restantes.
- Las partidas son los registros de VALORANT, incluidos entrenamiento y partidas personalizadas. Los chats de LoL cubren las partidas que Riot incluyó en la exportación.
- Los pagos suman recargas de RP y VP por moneda. El importe de VALORANT viene en centésimas. Los movimientos de la tienda de LoL incluyen canjes, regalos y otros eventos que no equivalen a gastos de dinero real.
- Los horarios se muestran tal como los entrega Riot, sin conversión a la zona horaria local. Las fechas indicadas como UTC conservan esa referencia.

## Verificación

Ejecuta `npm test` y `npm run typecheck`. Las pruebas usan datos sintéticos. Con la versión de producción en marcha y Chrome instalado, ejecuta `npm run test:navigation` para comprobar la recarga, el historial, las pestañas, los filtros y la reutilización del reporte. Usa `npm run test:import` para verificar la carga de ZIP en el navegador. Para otro puerto configura `BASE_URL`.

Proyecto personal independiente. Riot Games es titular de las marcas y del arte de Yone, Yasuo y Jinx, obtenido de [Data Dragon](https://developer.riotgames.com/docs/lol#data-dragon). Iconos de marcas de [Simple Icons](https://simpleicons.org/) e iconografía de [Lucide](https://lucide.dev/).
