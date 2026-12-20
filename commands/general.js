const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = [
  new SlashCommandBuilder().setName("help").setDescription("Muestra la ayuda de Aether | Studio™."),
  new SlashCommandBuilder().setName("ping").setDescription("Muestra la latencia del bot."),
  new SlashCommandBuilder().setName("serverinfo").setDescription("Muestra información del servidor."),
  new SlashCommandBuilder()
    .setName("userinfo")
    .setDescription("Muestra información de un usuario.")
    .addUserOption(o => o.setName("usuario").setDescription("Usuario a consultar.").setRequired(false)),
  new SlashCommandBuilder()
    .setName("revive")
    .setDescription("Publica un mensaje para reactivar el chat.")
    .addStringOption(o => o
      .setName("mensaje")
      .setDescription("Texto que quieres publicar.")
      .setRequired(false)
      .setMaxLength(1800))
    .addStringOption(o => o
      .setName("mencion")
      .setDescription("A quién mencionar.")
      .setRequired(false)
      .addChoices(
        { name: "Sin mención", value: "none" },
        { name: "@everyone", value: "everyone" },
        { name: "@here", value: "here" }
      ))
].map(command => command.toJSON());

module.exports.handlers = {
  async help(interaction) {
    const embed = new EmbedBuilder()
      .setTitle("📚 Aether | Studio™ • Ayuda")
      .setDescription([
        "**General**",
        "`/help` • Ayuda",
        "`/ping` • Latencia",
        "`/serverinfo` • Información del servidor",
        "`/userinfo` • Información de usuario",
        "`/revive` • Reactivar el chat con un mensaje",
        "",
        "**Moderación**",
        "`/ban` • Baneo",
        "`/kick` • Expulsión",
        "`/timeout` • Timeout",
        "`/clear` • Limpiar mensajes",
        "",
        "**Soporte**",
        "`/ticket-panel` • Panel de tickets",
        "",
        "**Sorteos**",
        "`/sorteo` • Crear un sorteo con finalización automática"
      ].join("\n"))
      .setColor(0x168cff);
    return interaction.reply({ embeds: [embed] });
  },

  async ping(interaction, client) {
    return interaction.reply(`🏓 Pong! ${client.ws.ping}ms`);
  },

  async revive(interaction) {
    const canRevive = interaction.memberPermissions?.has(PermissionFlagsBits.ManageMessages) ||
      interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild);
    if (!canRevive) {
      return interaction.reply({ content: "❌ Necesitas Gestionar mensajes o Gestionar servidor para usar /revive.", ephemeral: true });
    }

    const message = interaction.options.getString("mensaje")?.trim() || "¡El chat está tranquilo! Pasen a saludar y conversar 👋";
    const mention = interaction.options.getString("mencion") || "none";
    const botPermissions = interaction.appPermissions;

    if (mention !== "none" && !botPermissions?.has(PermissionFlagsBits.MentionEveryone)) {
      return interaction.reply({ content: "❌ Para mencionar @everyone o @here, necesito el permiso **Mencionar a @everyone, @here y todos los roles** en este canal.", ephemeral: true });
    }

    const prefix = mention === "everyone" ? "@everyone " : mention === "here" ? "@here " : "";
    await interaction.reply({ content: "✅ Mensaje de revive publicado.", ephemeral: true });
    return interaction.channel.send({
      content: prefix + message,
      allowedMentions: { parse: mention === "none" ? [] : ["everyone"] }
    });
  },

  async serverinfo(interaction) {
    const guild = interaction.guild;
    const embed = new EmbedBuilder()
      .setTitle(`🛡️ ${guild.name}`)
      .addFields(
        { name: "👑 Dueño", value: `<@${guild.ownerId}>`, inline: true },
        { name: "👥 Miembros", value: String(guild.memberCount), inline: true },
        { name: "💬 Canales", value: String(guild.channels.cache.size), inline: true }
      )
      .setThumbnail(guild.iconURL({ extension: "png", size: 256 }) || null)
      .setColor(0x5865f2);
    return interaction.reply({ embeds: [embed] });
  },

  async userinfo(interaction) {
    const user = interaction.options.getUser("usuario") || interaction.user;
    const member = interaction.guild.members.cache.get(user.id);
    const embed = new EmbedBuilder()
      .setTitle(`👤 ${user.tag}`)
      .setThumbnail(user.displayAvatarURL({ extension: "png", size: 256 }))
      .addFields(
        { name: "ID", value: user.id, inline: true },
        { name: "Cuenta creada", value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`, inline: true },
        { name: "Entró al servidor", value: member?.joinedTimestamp ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>` : "No disponible", inline: true }
      )
      .setColor(0x5865f2);
    return interaction.reply({ embeds: [embed] });
  }
};
