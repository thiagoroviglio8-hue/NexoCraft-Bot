# 🤖 Aether | Studio™

Bot de Discord para **Aether | Studio™**, desarrollado con **Node.js 20+** y **discord.js v14**.

## Funciones

- Comandos slash globales: `/help`, `/ping`, `/serverinfo`, `/userinfo` y `/revive` (con opción controlada de `@everyone` o `@here`).
- Moderación: `/ban`, `/kick`, `/timeout`, `/clear`.
- Configuración independiente por servidor: `/configurar` y `/configuracion`.
- Bienvenida configurable.
- Sistema de invitaciones: `/invites` y `/invites-top`, con registro de quién invitó a cada miembro y seguimiento de salidas.
- Sin mensajes de despedida.
- Sistema de tickets con seis categorías, formularios, canales privados, reclamación, cierre, eliminación y transcripciones.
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

La configuración por servidor se almacena en `data/guild-config.json`. Los datos de invitaciones se guardan en `data/invites.json` y los sorteos en `data/giveaways.json`. Si el hosting elimina archivos locales al reiniciar o desplegar, habilita almacenamiento persistente para conservar estos datos.

## Invitaciones

- `/invites`: muestra tus invitaciones.
- `/invites usuario:@miembro`: consulta las invitaciones de otro miembro.
- `/invites-top`: muestra el ranking de invitaciones activas.

Para atribuir invitaciones, el bot necesita el intent **Server Members Intent** activado en Discord Developer Portal y el permiso **Manage Server (Gestionar servidor)** en cada servidor. Discord no permite identificar siempre una invitación concreta (por ejemplo, si se usa una invitación vanity o si el bot no puede consultar los usos); en esos casos la entrada no se atribuye.

## Panel y categorías de tickets

Ejecuta `/ticket-panel` o `/ticket-setup` en el canal donde quieras publicar el panel. Las categorías disponibles son:

1. Soporte
2. Reportar errores
3. Eventos
4. Tienda
5. Alianzas
6. Promoción

Al elegir una categoría, el usuario completa un formulario. El bot crea un canal privado para el usuario y el equipo de soporte. El equipo puede reclamarlo, cerrarlo y eliminarlo. Al cerrar, se genera una transcripción de los últimos 100 mensajes y se envía al canal de logs configurado. Una vez cerrado, el usuario puede abrir un ticket nuevo.

## Sorteos

Los administradores pueden crear sorteos con `/sorteo` indicando `premio`, `duracion` y, opcionalmente, `ganadores`. Ejemplos de duración: `10m`, `2h`, `3d` (máximo 30 días). Los miembros participan con el botón del mensaje. Al finalizar, el bot elige los ganadores al azar, anuncia el resultado y les indica que abran un ticket para reclamar el premio. La entrega de rangos se coordina manualmente mediante el ticket; el bot no asigna rangos automáticamente.

## Permisos e intents del bot

Activa **Server Members Intent** en Discord Developer Portal para que funcione la bienvenida y el registro de invitaciones.

Permisos recomendados para el bot:
- View Channels
- Send Messages
- Mention Everyone (solo si quieres que el bot pueda ejecutar menciones `@everyone` y `@here` con `/revive`)
- Read Message History
- Embed Links
- Attach Files
- Manage Channels
- Manage Server (para consultar invitaciones)

El rol del bot debe estar por encima de los roles que necesite gestionar. Para crear canales privados y modificar permisos de canales, necesita **Manage Channels**.

## Nota sobre transcripciones

El historial de Discord se recupera hasta un máximo de 100 mensajes por ticket. Para que la transcripción llegue al equipo, configura un canal de logs y concede al bot permiso para adjuntar archivos y enviar mensajes allí.
