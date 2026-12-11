const { EmbedBuilder } = require("discord.js");
const { getGuildConfig } = require("../utils/guildConfig");

module.exports = {
  async welcome(member, defaults) {
    const config = getGuildConfig(member.guild.id, defaults);
    if (config.welcomeEnabled === false || !config.welcomeChannelId) return;
    const channel = member.guild.channels.cache.get(config.welcomeChannelId);
    if (!channel?.isTextBased()) return;

    const guild=member.guild;
    const avatar=member.user.displayAvatarURL({extension:"png",size:256});
    const serverIcon=guild.iconURL({extension:"png",size:128});
    const replace=value=>String(value)
      .replaceAll("{usuario}",member.toString())
      .replaceAll("{servidor}",guild.name)
      .replaceAll("{miembros}",String(guild.memberCount));

    const embed=new EmbedBuilder()
      .setColor(Number.isInteger(config.welcomeColor)?config.welcomeColor:0x168cff)
      .setAuthor({name:"ØRVYNT",...(serverIcon?{iconURL:serverIcon}:{})})
      .setTitle(config.welcomeTitle||"¡Tenemos una nueva incorporación!")
      .setDescription(replace(config.welcomeMessage||"¡Bienvenido/a a {servidor}, {usuario}!"))
      .setThumbnail(avatar)
      .addFields(
        {name:"Nuevo miembro",value:`${member.user.username}\nMiembro **#${guild.memberCount}**`,inline:true},
        {name:"Para empezar",value:"Lee las reglas, revisa los canales importantes y abre un ticket si necesitas ayuda.",inline:true}
      )
      .setFooter({text:"ØRVYNT • Gracias por unirte"})
      .setTimestamp();
    if(config.welcomeImageUrl) embed.setImage(config.welcomeImageUrl);
    await channel.send({content:`${member}`,embeds:[embed],allowedMentions:{users:[member.id]}}).catch(error=>console.error("No se pudo enviar la bienvenida:",error));
  }
};
