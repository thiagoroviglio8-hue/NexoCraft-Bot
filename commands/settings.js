const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require("discord.js");

const configure = new SlashCommandBuilder()
  .setName("configurar")
  .setDescription("Configura bienvenida, logs y tickets para este servidor.")
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
  .addChannelOption(o => o.setName("bienvenida").setDescription("Canal de bienvenida (opcional).").addChannelTypes(ChannelType.GuildText).setRequired(false))
  .addChannelOption(o => o.setName("logs").setDescription("Canal para logs de moderación y tickets (opcional).").addChannelTypes(ChannelType.GuildText).setRequired(false))
  .addChannelOption(o => o.setName("categoria_tickets").setDescription("Categoría donde se crearán los tickets (opcional).").addChannelTypes(ChannelType.GuildCategory).setRequired(false))
  .addRoleOption(o => o.setName("rol_soporte").setDescription("Rol que podrá ver y gestionar los tickets (opcional).").setRequired(false));

const show = new SlashCommandBuilder()
  .setName("configuracion")
  .setDescription("Muestra la configuración de este servidor.")
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild);

const welcomeConfig = new SlashCommandBuilder()
  .setName("bienvenida-config")
  .setDescription("Personaliza el mensaje de bienvenida.")
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
  .addChannelOption(o=>o.setName("canal").setDescription("Canal de bienvenida.").addChannelTypes(ChannelType.GuildText).setRequired(false))
  .addStringOption(o=>o.setName("titulo").setDescription("Título del embed.").setMaxLength(256).setRequired(false))
  .addStringOption(o=>o.setName("mensaje").setDescription("Admite {usuario}, {servidor} y {miembros}.").setMaxLength(1800).setRequired(false))
  .addStringOption(o=>o.setName("imagen").setDescription("URL de imagen; escribe quitar para eliminarla.").setMaxLength(500).setRequired(false))
  .addStringOption(o=>o.setName("color").setDescription("Color hexadecimal, por ejemplo #168CFF.").setMaxLength(7).setRequired(false))
  .addBooleanOption(o=>o.setName("habilitada").setDescription("Activa o desactiva las bienvenidas.").setRequired(false));

module.exports = [configure.toJSON(), show.toJSON(), welcomeConfig.toJSON()];
