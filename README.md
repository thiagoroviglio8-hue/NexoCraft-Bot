# 🤖 ØRVYNT

Bot de Discord para **ØRVYNT**, desarrollado con **Node.js 20+** y **discord.js v14**.

## Funciones

- Comandos slash globales: `/help`, `/ping`, `/serverinfo`, `/userinfo`.
- Moderación: `/ban`, `/kick`, `/timeout`, `/clear`.
- Configuración independiente por servidor: `/configurar`, `/configuracion` y `/bienvenida-config`.
- Bienvenida configurable desde Discord: canal, título, mensaje, color e imagen.
- Sin mensajes de despedida.
- Sistema de tickets con categorías configurables desde Discord, formularios, canales privados, reclamación, cierre, eliminación y transcripciones.
- Logs de moderación y tickets.
- Sorteos con botón para participar, varios ganadores, duración de minutos/horas/días y anuncio automático del resultado. Los sorteos activos se restauran tras reiniciar el bot si el hosting conserva el almacenamiento.

## Variables de entorno

Copia `.env.example` como `.env` en local o configura estas variables en tu hosting:

- `DISCORD_TOKEN`: token privado del bot.
- `CLIENT_ID`: ID de aplicación del bot.
- `WELCOME_CHANNEL_ID`: canal de bienvenida (opcional; también se puede configurar con `/configurar`).
- `MOD_LOG_CHANNEL_ID` o `LOG_CHANNEL_ID`: canal de registros y transcripciones.
- `TICKET_CATEGORY_ID`: categoría donde se crearán los tickets.
- `TICKET_SUPPORT_ROLE_ID`: rol del equipo de soporte.
- `MINECRAFT_HOST` y `MINECRAFT_PORT`: opcionales.

No configures ni publiques un token en GitHub. Si alguna vez se expone, restablécelo en Discord Developer Portal.

## Despliegue en hosting

1. Conecta este repositorio: `thiagoroviglio8-hue/NexoCraft-Bot`.
2. Instala dependencias con `npm install`.
3. Comando de inicio: `npm start`.
4. Usa Node.js 20 o superior.
5. Configura `DISCORD_TOKEN` y `CLIENT_ID` en las variables de entorno del hosting.
6. Inicia o despliega el bot.

No necesitas `GUILD_ID`: los comandos se registran globalmente y Discord puede tardar un tiempo en propagarlos.

## Configuración en Discord

Un administrador debe ejecutar `/configurar` y seleccionar, según corresponda:

- `bienvenida`: canal donde se publican las entradas.
- `logs`: canal para registros y transcripciones.
- `categoria_tickets`: categoría para crear los canales privados.
- `rol_soporte`: equipo que puede ver, reclamar y gestionar tickets.

Después ejecuta `/configuracion` para comprobar los valores guardados.

La configuración por servidor se almacena en `data/guild-config.json`. Si el hosting elimina archivos locales al reiniciar o desplegar, habilita almacenamiento persistente. De lo contrario, los ajustes por servidor podrían perderse.

## Panel y categorías de tickets

Usa `/ticket-config` para agregar, editar o eliminar categorías, sus nombres, descripciones, emojis y las dos preguntas del formulario. Se admiten hasta 25 categorías.

Configura primero las categorías con `/ticket-config` y luego ejecuta `/ticket-panel` o `/ticket-setup` para publicar el menú actualizado. Las categorías disponibles son:

1. Soporte
2. Reportar errores
3. Eventos
4. Tienda
5. Alianzas
6. Promoción

Al elegir una categoría, el usuario completa un formulario. El bot crea un canal privado para el usuario y el equipo de soporte. El equipo puede reclamarlo, cerrarlo y eliminarlo. Al cerrar, se genera una transcripción de los últimos 100 mensajes y se envía al canal de logs configurado.

## Bienvenidas

Usa `/bienvenida-config` para cambiar el canal, título, mensaje, imagen (URL HTTP/HTTPS), color hexadecimal y activar o desactivar las bienvenidas. Variables disponibles: `{usuario}`, `{servidor}` y `{miembros}`. Para quitar la imagen, escribe `quitar`.

## Sorteos

Los administradores pueden crear sorteos con `/sorteo` indicando `premio`, `duracion` y, opcionalmente, `ganadores`. Ejemplos de duración: `10m`, `2h`, `3d` (máximo 30 días). Los miembros participan con el botón del mensaje. Al finalizar, el bot elige los ganadores al azar, anuncia el resultado y les indica que abran un ticket para reclamar el premio. La entrega de rangos se coordina manualmente mediante el ticket; el bot no asigna rangos automáticamente.

Los sorteos se guardan en `data/giveaways.json`. Configura almacenamiento persistente en el hosting para conservarlos y reanudar sus temporizadores después de un reinicio.

## Permisos e intents del bot

Activa **Server Members Intent** en Discord Developer Portal para que funcione la bienvenida.

Permisos recomendados para el bot:
- View Channels
- Send Messages
- Read Message History
- Embed Links
- Attach Files
- Manage Channels
- Manage Roles (solo si tu configuración de permisos lo requiere)

El rol del bot debe estar por encima de los roles que necesite gestionar. Para crear canales privados y modificar permisos de canales, necesita **Manage Channels**.

## Nota sobre transcripciones

El historial de Discord se recupera hasta un máximo de 100 mensajes por ticket. Para que la transcripción llegue al equipo, configura un canal de logs y concede al bot permiso para adjuntar archivos y enviar mensajes allí.
