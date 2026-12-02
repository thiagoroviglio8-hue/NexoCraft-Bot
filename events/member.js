const { EmbedBuilder } = require("discord.js");
const { getGuildConfig } = require("../utils/guildConfig");

module.exports = {
  async welcome(member, defaults) {
    const config = getGuildConfig(member.guild.id, defaults);
    if (!config.welcomeChannelId) return;
    const channel = member.guild.channels.cache.get(config.welcomeChannelId);
    if (!channel?.isTextBased()) return;

    const embed = new EmbedBuilder()
      .setTitle("👋 ¡Bienvenido/a!")
      .setDescription(`¡Hola ${member}! Bienvenido/a a **${member.guild.name}**.\n\nLee las reglas y disfruta de la comunidad.`)
      .setThumbnail(member.user.displayAvatarURL({ extension: "png", size: 256 }))
      .setColor(0x168cff)
      .setFooter({ text: "Aether | Studio™" })
      .setTimestamp();

    await channel.send({ embeds: [embed] }).catch(() => {});
  }
};
