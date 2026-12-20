require("dotenv").config();

const { Client, GatewayIntentBits } = require("discord.js");
const config = require("./config/config");
const general = require("./commands/general");
const moderation = require("./commands/moderation");
const tickets = require("./commands/tickets");
const settings = require("./commands/settings");
const giveaways = require("./commands/giveaways");
const invites = require("./commands/invites");
const ready = require("./events/ready");
const memberEvents = require("./events/member");
const handleInteraction = require("./events/interactions");
const { restoreGiveaways } = require("./utils/giveaways");
const { initializeInvites, refreshGuildInvites, recordJoin, recordLeave } = require("./utils/invites");

if (!config.token || !config.clientId) {
  console.error("❌ Faltan DISCORD_TOKEN o CLIENT_ID en las variables de entorno.");
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildInvites
  ]
});

const commandData = [...general, ...moderation, ...tickets, ...settings, ...giveaways, ...invites];
const handlers = { ...general.handlers, ...invites.handlers };

client.once("ready", async () => {
  try {
    await ready(client, config, commandData);
    await restoreGiveaways(client);
    await initializeInvites(client);
    console.log("🎉 Sorteos pendientes restaurados.");
    console.log("📨 Sistema de invitaciones inicializado.");
  } catch (error) {
    console.error("❌ Error durante el inicio:", error);
  }
});

client.on("guildMemberAdd", async member => {
  await recordJoin(member);
  await memberEvents.welcome(member, config);
});

client.on("guildMemberRemove", member => recordLeave(member));
client.on("inviteCreate", invite => refreshGuildInvites(invite.guild));
client.on("inviteDelete", invite => refreshGuildInvites(invite.guild));

client.on("interactionCreate", interaction =>
  handleInteraction(interaction, { client, config, handlers }).catch(async error => {
    console.error("❌ Error en interacción:", error);
    if (interaction.isRepliable() && !interaction.replied && !interaction.deferred) {
      await interaction.reply({
        content: "❌ Ocurrió un error al ejecutar esta acción.",
        ephemeral: true
      }).catch(() => {});
    }
  })
);

client.login(config.token).catch(error => {
  console.error("❌ No se pudo iniciar sesión en Discord:", error);
  process.exit(1);
});
