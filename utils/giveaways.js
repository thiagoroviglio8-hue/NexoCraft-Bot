const fs = require("node:fs");
const path = require("node:path");
const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require("discord.js");

const FILE = path.join(__dirname, "..", "data", "giveaways.json");
const timers = new Map();

function readGiveaways() {
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch {
    return [];
  }
}

function saveGiveaways(items) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(items, null, 2));
}

function buildEmbed(giveaway, ended = false, winners = []) {
  const embed = new EmbedBuilder()
    .setColor(ended ? 0x2ecc71 : 0x168cff)
    .setAuthor({ name: "AETHER | STUDIO™ • SORTEOS" })
    .setTitle(ended ? "🏆 ¡Sorteo finalizado!" : "🎉 ¡SORTEO ACTIVO!")
    .setDescription(
      ended
        ? `**Premio:** ${giveaway.prize}\n\n${winners.length ? `**Ganador(es):** ${winners.map(id => `<@${id}>`).join(", ")}` : "No hubo participantes, así que no se pudo elegir un ganador."}\n\n🎫 ${winners.length ? "¡Abre un ticket para reclamar tu premio!" : "¡Estate atento al próximo sorteo!"}`
        : `**Premio:** ${giveaway.prize}\n**Organizado por:** <@${giveaway.hostId}>\n**Ganadores:** ${giveaway.winnerCount}\n**Finaliza:** <t:${Math.floor(giveaway.endsAt / 1000)}:R>\n\nPulsa el botón de abajo para participar. ¡Mucha suerte!`
    )
    .setFooter({ text: "AETHER | STUDIO™ • ¡Participa y gana!" })
    .setTimestamp(new Date(giveaway.endsAt));

  if (!ended) embed.addFields({ name: "👥 Participantes", value: String(giveaway.entries.length), inline: true });
  return embed;
}

function giveawayRow(id, disabled = false) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`giveaway:join:${id}`)
      .setLabel(disabled ? "Sorteo finalizado" : "Participar")
      .setEmoji(disabled ? "🏁" : "🎉")
      .setStyle(ButtonStyle.Primary)
      .setDisabled(disabled)
  );
}

async function finishGiveaway(client, id) {
  const items = readGiveaways();
  const giveaway = items.find(item => item.id === id);
  if (!giveaway || giveaway.ended) return;

  giveaway.ended = true;
  const pool = [...new Set(giveaway.entries)];
  const winners = [];
  while (pool.length && winners.length < giveaway.winnerCount) {
    winners.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  giveaway.winners = winners;
  saveGiveaways(items);
  timers.delete(id);

  const channel = await client.channels.fetch(giveaway.channelId).catch(() => null);
  if (!channel?.isTextBased()) return;
  const message = await channel.messages.fetch(giveaway.messageId).catch(() => null);
  if (message) {
    await message.edit({
      embeds: [buildEmbed(giveaway, true, winners)],
      components: [giveawayRow(id, true)]
    }).catch(() => {});
  }

  const announcement = winners.length
    ? `🏆 ¡Felicidades ${winners.map(userId => `<@${userId}>`).join(", ")}! Ganaste **${giveaway.prize}**. Abre un ticket en el servidor para reclamar tu premio.`
    : `🎉 El sorteo de **${giveaway.prize}** terminó, pero no hubo participantes.`;
  await channel.send({ content: announcement, allowedMentions: { users: winners } }).catch(() => {});
}

function scheduleGiveaway(client, giveaway) {
  if (giveaway.ended) return;
  const delay = Math.max(0, giveaway.endsAt - Date.now());
  const timer = setTimeout(() => {
    if (giveaway.endsAt > Date.now()) {
      scheduleGiveaway(client, giveaway);
    } else {
      finishGiveaway(client, giveaway.id).catch(console.error);
    }
  }, Math.min(delay, 2147483647));
  timers.set(giveaway.id, timer);
}

async function restoreGiveaways(client) {
  for (const giveaway of readGiveaways()) {
    if (!giveaway.ended) scheduleGiveaway(client, giveaway);
  }
}

async function createGiveaway(client, data) {
  const items = readGiveaways();
  const giveaway = {
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
    ...data,
    entries: [],
    ended: false,
    createdAt: Date.now()
  };
  items.push(giveaway);
  saveGiveaways(items);

  const channel = await client.channels.fetch(giveaway.channelId);
  const message = await channel.send({
    embeds: [buildEmbed(giveaway)],
    components: [giveawayRow(giveaway.id)]
  });
  giveaway.messageId = message.id;
  saveGiveaways(items);
  scheduleGiveaway(client, giveaway);
  return giveaway;
}

function enterGiveaway(id, userId) {
  const items = readGiveaways();
  const giveaway = items.find(item => item.id === id);
  if (!giveaway || giveaway.ended || giveaway.endsAt <= Date.now()) return { status: "ended" };
  if (giveaway.entries.includes(userId)) return { status: "already" };
  giveaway.entries.push(userId);
  saveGiveaways(items);
  return { status: "joined", count: giveaway.entries.length };
}

module.exports = { createGiveaway, enterGiveaway, finishGiveaway, restoreGiveaways };
