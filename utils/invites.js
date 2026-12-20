const fs = require("node:fs");
const path = require("node:path");

const dataDir = path.join(__dirname, "..", "data");
const dataFile = path.join(dataDir, "invites.json");
const inviteCache = new Map();

function readData() {
  try {
    return JSON.parse(fs.readFileSync(dataFile, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") console.error("No se pudieron leer las invitaciones:", error);
    return { guilds: {} };
  }
}

function writeData(data) {
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2) + "\n", "utf8");
}

async function refreshGuildInvites(guild) {
  try {
    const invites = await guild.invites.fetch();
    inviteCache.set(guild.id, new Map(invites.map(invite => [invite.code, invite.uses ?? 0])));
    return true;
  } catch (error) {
    console.warn(`[INVITES] No se pudieron consultar invitaciones en ${guild.name}. Comprueba el permiso Gestionar servidor: ${error.message}`);
    return false;
  }
}

async function initializeInvites(client) {
  for (const guild of client.guilds.cache.values()) {
    await refreshGuildInvites(guild);
  }
}

async function recordJoin(member) {
  const guild = member.guild;
  let usedInvite = null;

  try {
    const currentInvites = await guild.invites.fetch();
    const previous = inviteCache.get(guild.id) || new Map();

    usedInvite = currentInvites.find(invite =>
      (invite.uses ?? 0) > (previous.get(invite.code) ?? 0)
    ) || null;

    inviteCache.set(guild.id, new Map(
      currentInvites.map(invite => [invite.code, invite.uses ?? 0])
    ));
  } catch (error) {
    console.warn(`[INVITES] No se pudo identificar la invitación usada en ${guild.name}: ${error.message}`);
    return null;
  }

  if (!usedInvite?.inviter || usedInvite.inviter.id === member.id) return null;

  const data = readData();
  data.guilds ||= {};
  const guildData = data.guilds[guild.id] ||= { users: {}, members: {} };
  guildData.users ||= {};
  guildData.members ||= {};

  const inviterId = usedInvite.inviter.id;
  const stats = guildData.users[inviterId] ||= { uses: 0, left: 0 };
  stats.uses += 1;
  guildData.members[member.id] = inviterId;
  writeData(data);

  return { inviter: usedInvite.inviter, invite: usedInvite };
}

function recordLeave(member) {
  const data = readData();
  const guildData = data.guilds?.[member.guild.id];
  const inviterId = guildData?.members?.[member.id];
  if (!inviterId) return false;

  const stats = guildData.users?.[inviterId];
  if (stats) stats.left = (stats.left || 0) + 1;
  delete guildData.members[member.id];
  writeData(data);
  return true;
}

function getInviteStats(guildId, userId) {
  const data = readData();
  const stats = data.guilds?.[guildId]?.users?.[userId] || { uses: 0, left: 0 };
  return {
    uses: stats.uses || 0,
    left: stats.left || 0,
    active: Math.max(0, (stats.uses || 0) - (stats.left || 0))
  };
}

function getInviteLeaderboard(guildId) {
  const data = readData();
  return Object.entries(data.guilds?.[guildId]?.users || {})
    .map(([userId, stats]) => ({
      userId,
      uses: stats.uses || 0,
      left: stats.left || 0,
      active: Math.max(0, (stats.uses || 0) - (stats.left || 0))
    }))
    .sort((a, b) => b.active - a.active || b.uses - a.uses)
    .slice(0, 10);
}

module.exports = {
  initializeInvites,
  refreshGuildInvites,
  recordJoin,
  recordLeave,
  getInviteStats,
  getInviteLeaderboard
};
