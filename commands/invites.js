const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const { getInviteStats, getInviteLeaderboard } = require("../utils/invites");

const commands = [
  new SlashCommandBuilder()
    .setName("invites")
    .setDescription("Consulta las invitaciones de un miembro.")
    .addUserOption(option =>
      option.setName("usuario")
        .setDescription("Miembro que quieres consultar.")
        .setRequired(false)
    ),
  new SlashCommandBuilder()
    .setName("invites-top")
    .setDescription("Muestra el ranking de invitaciones del servidor.")
];

commands.handlers = {
  async invites(interaction) {
    const user = interaction.options.getUser("usuario") || interaction.user;
    const stats = getInviteStats(interaction.guildId, user.id);
    const embed = new EmbedBuilder()
      .setColor(0x168cff)
      .setTitle("📨 Invitaciones de " + user.username)
      .setThumbnail(user.displayAvatarURL({ extension: "png", size: 256 }))
      .addFields(
        { name: "Invitaciones totales", value: String(stats.uses), inline: true },
        { name: "Miembros que siguen", value: String(stats.active), inline: true },
        { name: "Miembros que salieron", value: String(stats.left), inline: true }
      )
      .setFooter({ text: interaction.guild.name });
    return interaction.reply({ embeds: [embed], ephemeral: true });
  },

  async "invites-top"(interaction) {
    const ranking = getInviteLeaderboard(interaction.guildId);
    if (!ranking.length) {
      return interaction.reply({ content: "Todavía no hay invitaciones registradas.", ephemeral: true });
    }

    const lines = await Promise.all(ranking.map(async (entry, index) => {
      const user = await interaction.client.users.fetch(entry.userId).catch(() => null);
      return `**${index + 1}.** ${user ? user.tag : `<@${entry.userId}>`} — **${entry.active}** activas (${entry.uses} totales)`;
    }));

    const embed = new EmbedBuilder()
      .setColor(0x168cff)
      .setTitle("🏆 Top de invitaciones")
      .setDescription(lines.join("\n"))
      .setFooter({ text: interaction.guild.name });
    return interaction.reply({ embeds: [embed] });
  }
};

module.exports = commands;
