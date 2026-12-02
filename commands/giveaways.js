const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");

module.exports = [
  new SlashCommandBuilder()
    .setName("sorteo")
    .setDescription("Inicia un sorteo automático en este canal.")
    .addStringOption(option =>
      option.setName("premio")
        .setDescription("Premio del sorteo, por ejemplo: Rango VIP")
        .setRequired(true)
        .setMaxLength(100))
    .addStringOption(option =>
      option.setName("duracion")
        .setDescription("Duración: 10m, 2h, 3d (máximo 30d)")
        .setRequired(true)
        .setMaxLength(10))
    .addIntegerOption(option =>
      option.setName("ganadores")
        .setDescription("Cantidad de ganadores (por defecto 1)")
        .setMinValue(1)
        .setMaxValue(10)
        .setRequired(false))
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
].map(command => command.toJSON());
