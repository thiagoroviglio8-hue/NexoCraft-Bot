# ✦ DRAVIX CORE — Bot oficial

Bot oficial de Discord de **DRAVIX CORE**, una comunidad y tienda creativa especializada en diseños gráficos, banners, logos y plugins para servidores de Minecraft. Desarrollado con **Node.js 20+** y **discord.js v14**.

## ✦ Funciones

- Comandos slash globales: `/help`, `/ping`, `/serverinfo`, `/userinfo`.
- Moderación: `/ban`, `/kick`, `/timeout`, `/clear`.
- Configuración independiente por servidor: `/configurar` y `/configuracion`.
- Bienvenida configurable para nuevos miembros.
- Sin mensajes de despedida.
- Sistema de tickets privados para soporte, plugins, diseños, pedidos personalizados, eventos y alianzas.
- Formularios de pedidos, reclamación de tickets, cierre, eliminación y transcripciones.
- Registros de moderación y tickets.
- Sorteos con botón para participar, varios ganadores, duración de minutos/horas/días y anuncio automático. Los sorteos activos se restauran tras reiniciar si el hosting conserva el almacenamiento.

## ✦ Variables de entorno

Copia `.env.example` como `.env` en local o configura estas variables en tu hosting:

- `DISCORD_TOKEN`: token privado del bot.
- `CLIENT_ID`: ID de aplicación del bot.
- `WELCOME_CHANNEL_ID`: canal de bienvenida (opcional; también se puede configurar con `/configurar`).
- `MOD_LOG_CHANNEL_ID` o `LOG_CHANNEL_ID`: canal de registros y transcripciones.
- `TICKET_CATEGORY_ID`: categoría donde se crearán los tickets.
- `TICKET_SUPPORT_ROLE_ID`: rol del equipo de soporte.

No configures ni publiques un token en GitHub. Si alguna vez se expone, restablécelo en Discord Developer Portal.

## ✦ Instalación y despliegue

1. Clona este repositorio.
2. Instala dependencias con `npm install`.
3. Configura `DISCORD_TOKEN` y `CLIENT_ID` en las variables de entorno.
4. Usa Node.js 20 o superior.
5. Inicia el bot con `npm start`.

Los comandos se registran globalmente y Discord puede tardar un tiempo en propagarlos.

## ✦ Configuración en Discord

Un administrador debe ejecutar `/configurar` y seleccionar, según corresponda:

- `bienvenida`: canal donde se publican las entradas.
- `logs`: canal para registros y transcripciones.
- `categoria_tickets`: categoría para crear los canales privados.
- `rol_soporte`: equipo que puede ver, reclamar y gestionar tickets.

Después ejecuta `/configuracion` para comprobar los valores guardados.

La configuración por servidor se almacena en `data/guild-config.json`. Si el hosting elimina archivos locales al reiniciar o desplegar, habilita almacenamiento persistente.

## ✦ Centro de pedidos

Ejecuta `/ticket-panel` o `/ticket-setup` en el canal donde quieras publicar el panel. Las categorías disponibles son:

1. Soporte general
2. Plugins
3. Diseños gráficos
4. Pedidos personalizados
5. Eventos
6. Alianzas

Al elegir una categoría, el usuario completa un formulario. El bot crea un canal privado para el cliente y el equipo de soporte. El equipo puede reclamarlo, cerrarlo y eliminarlo. Al cerrar, se genera una transcripción de los últimos 100 mensajes y se envía al canal de logs configurado.

## ✦ Sorteos

Los administradores pueden crear sorteos con `/sorteo` indicando `premio`, `duracion` y, opcionalmente, `ganadores`. Ejemplos: `10m`, `2h`, `3d` (máximo 30 días). Al finalizar, el bot elige ganadores al azar y les indica que abran un ticket para coordinar la entrega del premio.

Los sorteos se guardan en `data/giveaways.json`. Configura almacenamiento persistente en el hosting para conservarlos tras reinicios.

## ✦ Permisos e intents

Activa **Server Members Intent** en Discord Developer Portal para que funcione la bienvenida.

Permisos recomendados:
- View Channels
- Send Messages
- Read Message History
- Embed Links
- Attach Files
- Manage Channels
- Manage Roles (solo si tu configuración lo requiere)

El rol del bot debe estar por encima de los roles que necesite gestionar. Para crear canales privados y modificar permisos necesita **Manage Channels**.

## ✦ Identidad

**DRAVIX CORE** — Design • Plugins • Creative.

Bot comunitario para gestionar la atención, los pedidos y las actividades de DRAVIX CORE.
