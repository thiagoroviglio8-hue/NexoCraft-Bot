const { EmbedBuilder } = require("discord.js");
const { getGuildConfig } = require("../utils/guildConfig");

module.exports = {
  async welcome(member, defaults) {
    const config = getGuildConfig(member.guild.id, defaults);
    if (!config.welcomeChannelId) return;

    const channel = member.guild.channels.cache.get(config.welcomeChannelId);
    if (!channel?.isTextBased()) return;

    const guild = member.guild;
    const avatar = member.user.displayAvatarURL({ extension: "png", size: 256 });
    const serverIcon = guild.iconURL({ extension: "png", size: 128 });

    const embed = new EmbedBuilder()
      .setColor(0x168cff)
      .setAuthor({
        name: "AETHER | STUDIO™",
        ...(serverIcon ? { iconURL: serverIcon } : {})
      })
      .setTitle("✨ ¡Tenemos una nueva incorporación!")
      .setDescription(
        [
          `¡Qué bueno tenerte por aquí, ${member}!`,
          "",
          `Te damos la bienvenida a **${guild.name}**.`,
          "Esta comunidad también es tuya: participa, conoce a los demás y disfruta de todo lo que tenemos preparado."
        ].join("\n")
      )
      .setThumbnail(avatar)
      .addFields(
        {
          name: "👤 Nuevo miembro",
          value: `${member.user.username}\nMiembro **#${guild.memberCount}**`,
          inline: true
        },
        {
          name: "🚀 Para empezar",
          value: "Lee las reglas, revisa los canales importantes y no dudes en abrir un ticket si necesitas ayuda.",
          inline: true
        }
      )
      .setFooter({ text: "AETHER | STUDIO™ • ¡Gracias por unirte!" })
      .setTimestamp();

    await channel.send({
      content: `${member}`,
      embeds: [embed],
      allowedMentions: { users: [member.id] }
    }).catch(() => {});
  }
};
