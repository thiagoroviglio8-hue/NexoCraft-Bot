const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");

const ticketConfig = new SlashCommandBuilder()
  .setName("ticket-config")
  .setDescription("Añade, edita o elimina categorías de tickets.")
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
  .addStringOption(o=>o.setName("accion").setDescription("Acción a realizar.").setRequired(true).addChoices(
    {name:"Agregar categoría",value:"agregar"},
    {name:"Editar categoría",value:"editar"},
    {name:"Eliminar categoría",value:"eliminar"}
  ))
  .addStringOption(o=>o.setName("clave").setDescription("Clave sin espacios, por ejemplo soporte.").setRequired(true).setMaxLength(20))
  .addStringOption(o=>o.setName("nombre").setDescription("Nombre visible.").setRequired(false).setMaxLength(100))
  .addStringOption(o=>o.setName("descripcion").setDescription("Descripción del panel.").setRequired(false).setMaxLength(100))
  .addStringOption(o=>o.setName("pregunta1").setDescription("Primera pregunta del formulario.").setRequired(false).setMaxLength(45))
  .addStringOption(o=>o.setName("pregunta2").setDescription("Segunda pregunta del formulario.").setRequired(false).setMaxLength(45))
  .addStringOption(o=>o.setName("emoji").setDescription("Emoji de la categoría.").setRequired(false).setMaxLength(50));

module.exports = [
  ticketConfig.toJSON(),
  new SlashCommandBuilder().setName("ticket-panel").setDescription("Publica el panel para abrir tickets.").setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).toJSON(),
  new SlashCommandBuilder().setName("ticket-setup").setDescription("Publica el panel para abrir tickets.").setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild).toJSON()
];
