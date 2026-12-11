const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  AttachmentBuilder,
  PermissionFlagsBits
} = require("discord.js");
const { sendLog } = require("../utils/logger");
const { getGuildConfig, setGuildConfig } = require("../utils/guildConfig");
const { createGiveaway, enterGiveaway } = require("../utils/giveaways");

const TICKET_TYPES = {
  soporte: {
    label: "Soporte",
    emoji: "🛠️",
    description: "Necesito ayuda o tengo una consulta.",
    questions: ["¿En qué necesitas ayuda?", "¿Qué intentaste hacer hasta ahora?"]
  },
  errores: {
    label: "Reportar errores",
    emoji: "🐛",
    description: "Informar de un error o problema.",
    questions: ["Describe el error y dónde ocurre.", "¿Cómo podemos reproducirlo?"]
  },
  eventos: {
    label: "Eventos",
    emoji: "🎉",
    description: "Consultas sobre eventos y actividades.",
    questions: ["¿Sobre qué evento es tu consulta?", "¿Qué necesitas saber o comunicar?"]
  },
  tienda: {
    label: "Tienda",
    emoji: "🛒",
    description: "Ayuda con compras o productos.",
    questions: ["¿Qué compra o producto está relacionado?", "Indica el problema (no compartas datos bancarios)."]
  },
  alianzas: {
    label: "Alianzas",
    emoji: "🤝",
    description: "Propuestas de colaboración.",
    questions: ["Nombre y enlace de tu comunidad/proyecto.", "Cuéntanos tu propuesta de alianza."]
  },
  promocion: {
    label: "Promoción",
    emoji: "📢",
    description: "Consultas sobre publicidad y promoción.",
    questions: ["¿Qué deseas promocionar?", "Comparte la información y condiciones de la promoción."]
  }
};

function getTicketTypes(guildConfig) {
  return { ...TICKET_TYPES, ...(guildConfig.ticketTypes || {}) };
}
function isValidImageUrl(value) {
  try { const url = new URL(value); return ["http:", "https:"].includes(url.protocol); }
  catch { return false; }
}
function isStaff(interaction, roleId) {
  const member = interaction.member;
  const hasManageChannels = interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels) ||
    member?.permissions?.has?.(PermissionFlagsBits.ManageChannels) || false;
  const roles = member?.roles;
  const hasSupportRole = roleId && (
    roles?.cache?.has?.(roleId) ||
    (Array.isArray(roles) && roles.includes(roleId))
  );
  return Boolean(hasManageChannels || hasSupportRole);
}

function getTicketOwner(channel) {
  const match = channel.topic?.match(/ticket-owner:(\d+)/);
  return match?.[1] || null;
}

async function makeTranscript(channel) {
  const messages = await channel.messages.fetch({ limit: 100 }).catch(() => null);
  if (!messages) return "No se pudo recuperar el historial del ticket.";
  const ordered = [...messages.values()].sort((a, b) => a.createdTimestamp - b.createdTimestamp);
  const lines = ordered.map(message => {
    const stamp = new Date(message.createdTimestamp).toISOString();
    const attachments = [...message.attachments.values()].map(file => file.url).join(" ");
    const body = message.content || "";
    return `[${stamp}] ${message.author?.tag || "Usuario"}: ${body}${attachments ? ` | Archivos: ${attachments}` : ""}`;
  });
  return lines.join("\n") || "El ticket no contiene mensajes.";
}

module.exports = async function handleInteraction(interaction, context) {
  const { client, config, handlers } = context;
  const guildConfig = interaction.guild ? getGuildConfig(interaction.guild.id, config) : config;

  if (interaction.isChatInputCommand()) {
    if (interaction.commandName === "configurar") {
      const patch = {};
      const welcome = interaction.options.getChannel("bienvenida");
      const logs = interaction.options.getChannel("logs");
      const category = interaction.options.getChannel("categoria_tickets");
      const support = interaction.options.getRole("rol_soporte");
      if (welcome) patch.welcomeChannelId = welcome.id;
      if (logs) patch.modLogChannelId = logs.id;
      if (category) patch.ticketCategoryId = category.id;
      if (support) patch.ticketSupportRoleId = support.id;
      if (!Object.keys(patch).length) {
        return interaction.reply({ content: "Selecciona al menos una opción para guardar. Las opciones omitidas no cambian.", ephemeral: true });
      }
      setGuildConfig(interaction.guildId, patch);
      return interaction.reply({ content: "✅ Configuración guardada para **" + interaction.guild.name + "**.", ephemeral: true });
    }


    if (interaction.commandName === "ticket-config") {
      const action = interaction.options.getString("accion", true);
      const key = interaction.options.getString("clave", true).toLowerCase();
      if (!/^[a-z0-9_-]{2,20}$/.test(key)) return interaction.reply({ content: "❌ La clave debe tener 2-20 caracteres: letras, números, guion o guion bajo.", ephemeral: true });
      const current = getGuildConfig(interaction.guildId, config);
      const types = getTicketTypes(current);
      if (action === "eliminar") {
        if (!types[key]) return interaction.reply({ content: "❌ No existe esa categoría.", ephemeral: true });
        if (Object.keys(types).length <= 1) return interaction.reply({ content: "❌ Debe quedar al menos una categoría.", ephemeral: true });
        const updated = { ...types }; delete updated[key];
        setGuildConfig(interaction.guildId, { ticketTypes: updated });
        return interaction.reply({ content: `✅ Categoría **${key}** eliminada. Publica un panel nuevo para aplicar los cambios.`, ephemeral: true });
      }
      const label=interaction.options.getString("nombre"), description=interaction.options.getString("descripcion");
      const q1=interaction.options.getString("pregunta1"), q2=interaction.options.getString("pregunta2"), emoji=interaction.options.getString("emoji");
      const exists=Boolean(types[key]);
      if (action==="agregar" && exists) return interaction.reply({content:"❌ Esa clave ya existe. Usa editar.",ephemeral:true});
      if (action==="editar" && !exists) return interaction.reply({content:"❌ No existe esa categoría. Usa agregar.",ephemeral:true});
      if (action==="agregar" && Object.keys(types).length>=25) return interaction.reply({content:"❌ Discord permite como máximo 25 categorías.",ephemeral:true});
      const old=types[key] || {label:key,emoji:"🎫",description:"Solicita ayuda al equipo.",questions:["¿En qué podemos ayudarte?","¿Hay algo más que debamos saber?"]};
      const next={label:(label??old.label).slice(0,100),emoji:emoji??old.emoji,description:(description??old.description).slice(0,100),questions:[(q1??old.questions[0]).slice(0,45),(q2??old.questions[1]).slice(0,45)]};
      if (!next.label.trim() || !next.description.trim() || !next.questions.every(q=>q.trim())) return interaction.reply({content:"❌ El nombre, descripción y preguntas no pueden quedar vacíos.",ephemeral:true});
      setGuildConfig(interaction.guildId,{ticketTypes:{...types,[key]:next}});
      return interaction.reply({content:`✅ Categoría **${next.label}** ${exists?"actualizada":"añadida"}. Publica un panel nuevo para aplicar los cambios.`,ephemeral:true});
    }

    if (interaction.commandName === "bienvenida-config") {
      const patch={};
      const channel=interaction.options.getChannel("canal"), title=interaction.options.getString("titulo"), message=interaction.options.getString("mensaje");
      const image=interaction.options.getString("imagen"), color=interaction.options.getString("color"), enabled=interaction.options.getBoolean("habilitada");
      if(channel) patch.welcomeChannelId=channel.id;
      if(title!==null) patch.welcomeTitle=title.slice(0,256);
      if(message!==null) patch.welcomeMessage=message.slice(0,1800);
      if(image!==null) {
        if(["ninguna","none","quitar"].includes(image.toLowerCase())) patch.welcomeImageUrl="";
        else if(!isValidImageUrl(image)) return interaction.reply({content:"❌ La imagen debe ser un enlace HTTP o HTTPS válido.",ephemeral:true});
        else patch.welcomeImageUrl=image;
      }
      if(color!==null) { const hex=color.replace(/^#/,""); if(!/^[0-9a-fA-F]{6}$/.test(hex)) return interaction.reply({content:"❌ Usa un color hexadecimal, por ejemplo #168CFF.",ephemeral:true}); patch.welcomeColor=parseInt(hex,16); }
      if(enabled!==null) patch.welcomeEnabled=enabled;
      if(!Object.keys(patch).length) return interaction.reply({content:"Indica al menos una opción para modificar.",ephemeral:true});
      setGuildConfig(interaction.guildId,patch);
      return interaction.reply({content:"✅ Bienvenida actualizada. Variables disponibles: {usuario}, {servidor} y {miembros}.",ephemeral:true});
    }

    if (interaction.commandName === "configuracion") {
      const c = getGuildConfig(interaction.guildId, config);
      return interaction.reply({ content: [
        "**⚙️ Configuración de ØRVYNT**",
        "Bienvenida: " + (c.welcomeChannelId ? "<#" + c.welcomeChannelId + ">" : "No configurado"),
        "Logs: " + (c.modLogChannelId ? "<#" + c.modLogChannelId + ">" : "No configurado"),
        "Categoría de tickets: " + (c.ticketCategoryId ? "<#" + c.ticketCategoryId + ">" : "No configurado"),
        "Rol de soporte: " + (c.ticketSupportRoleId ? "<@&" + c.ticketSupportRoleId + ">" : "No configurado"),
        "Mensajes de despedida: Desactivados"
      ].join("\n"), ephemeral: true });
    }

    if (interaction.commandName === "sorteo") {
      const prize = interaction.options.getString("premio", true).trim();
      const durationText = interaction.options.getString("duracion", true).trim().toLowerCase();
      const winnerCount = interaction.options.getInteger("ganadores") || 1;
      const match = durationText.match(/^(\d+)(m|h|d)$/);
      if (!match) {
        return interaction.reply({ content: "❌ Duración no válida. Usa, por ejemplo: `10m`, `2h` o `3d`.", ephemeral: true });
      }
      const amount = Number(match[1]);
      const unit = { m: 60_000, h: 3_600_000, d: 86_400_000 }[match[2]];
      const durationMs = amount * unit;
      if (!Number.isSafeInteger(durationMs) || durationMs < 60_000 || durationMs > 30 * 86_400_000) {
        return interaction.reply({ content: "❌ La duración debe ser de al menos 1 minuto y como máximo 30 días.", ephemeral: true });
      }
      await interaction.deferReply({ ephemeral: true });
      const giveaway = await createGiveaway(client, {
        guildId: interaction.guildId,
        channelId: interaction.channelId,
        hostId: interaction.user.id,
        prize,
        winnerCount,
        endsAt: Date.now() + durationMs
      });
      return interaction.editReply({ content: `✅ Sorteo creado correctamente en este canal. Premio: **${prize}**. Finaliza <t:${Math.floor(giveaway.endsAt / 1000)}:R>.` });
    }

    const handler = handlers[interaction.commandName];
    if (handler) return handler(interaction, client, config);

    if (interaction.commandName === "ban") {
      const user = interaction.options.getUser("usuario", true);
      const reason = interaction.options.getString("razon") || "Sin razón especificada";
      const member = await interaction.guild.members.fetch(user.id).catch(() => null);
      if (!member) return interaction.reply({ content: "❌ No encontré a ese miembro.", ephemeral: true });
      if (!member.bannable) return interaction.reply({ content: "❌ No puedo banear a ese usuario. Revisa la jerarquía.", ephemeral: true });
      await member.ban({ reason });
      await interaction.reply(`🔨 **${user.tag}** fue baneado. Razón: **${reason}**`);
      return sendLog(interaction.guild, guildConfig, "🔨 Usuario baneado", `**Usuario:** ${user.tag} (${user.id})\n**Moderador:** ${interaction.user.tag}\n**Razón:** ${reason}`, 0xed4245);
    }

    if (interaction.commandName === "kick") {
      const user = interaction.options.getUser("usuario", true);
      const reason = interaction.options.getString("razon") || "Sin razón especificada";
      const member = await interaction.guild.members.fetch(user.id).catch(() => null);
      if (!member) return interaction.reply({ content: "❌ No encontré a ese miembro.", ephemeral: true });
      if (!member.kickable) return interaction.reply({ content: "❌ No puedo expulsar a ese usuario. Revisa la jerarquía.", ephemeral: true });
      await member.kick(reason);
      await interaction.reply(`👢 **${user.tag}** fue expulsado. Razón: **${reason}**`);
      return sendLog(interaction.guild, guildConfig, "👢 Usuario expulsado", `**Usuario:** ${user.tag} (${user.id})\n**Moderador:** ${interaction.user.tag}\n**Razón:** ${reason}`, 0xed4245);
    }

    if (interaction.commandName === "timeout") {
      const user = interaction.options.getUser("usuario", true);
      const minutes = interaction.options.getInteger("minutos", true);
      const reason = interaction.options.getString("razon") || "Sin razón especificada";
      const member = await interaction.guild.members.fetch(user.id).catch(() => null);
      if (!member) return interaction.reply({ content: "❌ No encontré a ese miembro.", ephemeral: true });
      if (!member.moderatable) return interaction.reply({ content: "❌ No puedo aplicar timeout a ese usuario.", ephemeral: true });
      await member.timeout(minutes * 60 * 1000, reason);
      await interaction.reply(`⏳ **${user.tag}** recibió timeout durante **${minutes} minutos**.`);
      return sendLog(interaction.guild, guildConfig, "⏳ Timeout aplicado", `**Usuario:** ${user.tag}\n**Moderador:** ${interaction.user.tag}\n**Duración:** ${minutes} min\n**Razón:** ${reason}`, 0xfee75c);
    }

    if (interaction.commandName === "clear") {
      const amount = interaction.options.getInteger("cantidad", true);
      await interaction.deferReply({ ephemeral: true });
      const deleted = await interaction.channel.bulkDelete(amount, true);
      await interaction.editReply(`🧹 Eliminados **${deleted.size}** mensajes.`);
      return sendLog(interaction.guild, guildConfig, "🧹 Mensajes eliminados", `**Moderador:** ${interaction.user.tag}\n**Cantidad:** ${deleted.size}`, 0xfee75c);
    }

    if (interaction.commandName === "ticket-panel" || interaction.commandName === "ticket-setup") {
      const ticketTypes = getTicketTypes(guildConfig);
      const menu = new StringSelectMenuBuilder()
        .setCustomId("ticket:category")
        .setPlaceholder("Selecciona el motivo de tu ticket")
        .addOptions(Object.entries(ticketTypes).map(([value, type]) => ({
          label: type.label,
          value,
          description: type.description,
          emoji: type.emoji
        })));
      const embed = new EmbedBuilder()
        .setTitle("🎫 ØRVYNT • Centro de soporte")
        .setDescription("Selecciona una categoría para continuar. Antes de crear el ticket, completarás un breve formulario para que el equipo pueda ayudarte.")
        .addFields(Object.values(ticketTypes).map(type => ({
          name: `${type.emoji} ${type.label}`,
          value: type.description,
          inline: true
        })))
        .setColor(0x168cff)
        .setFooter({ text: "ØRVYNT • Soporte" });
      return interaction.reply({
        embeds: [embed],
        components: [new ActionRowBuilder().addComponents(menu)]
      });
    }
  }

  if (interaction.isStringSelectMenu() && interaction.customId === "ticket:category") {
    const key = interaction.values[0];
    const currentConfig = getGuildConfig(interaction.guildId, config);
    const type = getTicketTypes(currentConfig)[key];
    if (!type) return interaction.reply({ content: "Categoría no válida.", ephemeral: true });

    const modal = new ModalBuilder()
      .setCustomId(`ticket:form:${key}`)
      .setTitle(`Ticket • ${type.label}`);

    const first = new TextInputBuilder()
      .setCustomId("ticket_details")
      .setLabel(type.questions[0].slice(0, 45))
      .setStyle(TextInputStyle.Paragraph)
      .setPlaceholder("Escribe aquí los detalles...")
      .setRequired(true)
      .setMaxLength(1000);
    const second = new TextInputBuilder()
      .setCustomId("ticket_extra")
      .setLabel(type.questions[1].slice(0, 45))
      .setStyle(TextInputStyle.Paragraph)
      .setPlaceholder("Añade información adicional (opcional)...")
      .setRequired(false)
      .setMaxLength(1000);

    modal.addComponents(
      new ActionRowBuilder().addComponents(first),
      new ActionRowBuilder().addComponents(second)
    );
    return interaction.showModal(modal);
  }

  if (interaction.isModalSubmit() && interaction.customId.startsWith("ticket:form:")) {
    const key = interaction.customId.split(":")[2];
    const currentConfig = getGuildConfig(interaction.guildId, config);
    const type = getTicketTypes(currentConfig)[key];
    if (!type) return interaction.reply({ content: "Categoría no válida.", ephemeral: true });

    const guild = interaction.guild;
    const currentConfig = getGuildConfig(guild.id, config);
    const category = currentConfig.ticketCategoryId ? guild.channels.cache.get(currentConfig.ticketCategoryId) : null;
    const supportRole = currentConfig.ticketSupportRoleId || null;

    const existing = guild.channels.cache.find(channel =>
      channel.type === ChannelType.GuildText &&
      channel.topic?.match(/(?:^|;)ticket-owner:(\d+)(?:;|$)/)?.[1] === interaction.user.id
    );
    if (existing) {
      return interaction.reply({ content: `❌ Ya tienes un ticket abierto: ${existing}`, ephemeral: true });
    }

    await interaction.deferReply({ ephemeral: true });
    const safeName = interaction.user.username.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 45) || "usuario";
    const permissionOverwrites = [
      { id: guild.roles.everyone.id, deny: ["ViewChannel"] },
      { id: interaction.user.id, allow: ["ViewChannel", "SendMessages", "ReadMessageHistory", "AttachFiles"] }
    ];
    if (supportRole) {
      permissionOverwrites.push({
        id: supportRole,
        allow: ["ViewChannel", "SendMessages", "ReadMessageHistory", "AttachFiles"]
      });
    }

    const channel = await guild.channels.create({
      name: `ticket-${key}-${safeName}`.slice(0, 95),
      type: ChannelType.GuildText,
      parent: category?.type === ChannelType.GuildCategory ? category.id : undefined,
      topic: `ticket-owner:${interaction.user.id};ticket-category:${key};ticket-claimed:none`,
      permissionOverwrites,
      reason: `Ticket ${type.label} abierto por ${interaction.user.tag}`
    });

    const controls = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("ticket:claim").setLabel("Reclamar").setEmoji("🙋").setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId("ticket:close").setLabel("Cerrar").setEmoji("🔒").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("ticket:delete").setLabel("Eliminar").setEmoji("🗑️").setStyle(ButtonStyle.Danger)
    );
    const details = interaction.fields.getTextInputValue("ticket_details");
    const extra = interaction.fields.getTextInputValue("ticket_extra") || "No se añadió información adicional.";

    await channel.send({
      content: `<@${interaction.user.id}>${supportRole ? ` <@&${supportRole}>` : ""}`,
      embeds: [
        new EmbedBuilder()
          .setTitle(`${type.emoji} Ticket de ${type.label}`)
          .setDescription(`**Usuario:** <@${interaction.user.id}>\n**Categoría:** ${type.label}\n\n**${type.questions[0]}**\n${details}\n\n**${type.questions[1]}**\n${extra}`)
          .setColor(0x168cff)
          .setFooter({ text: "ØRVYNT • Centro de soporte" })
          .setTimestamp()
      ],
      components: [controls]
    });

    await interaction.editReply({ content: `✅ Tu ticket de **${type.label}** fue creado: ${channel}` });
    return sendLog(guild, currentConfig, "🎫 Ticket creado", `**Usuario:** ${interaction.user.tag}\n**Categoría:** ${type.label}\n**Canal:** ${channel}`, 0x168cff);
  }

  if (interaction.isButton() && interaction.customId.startsWith("giveaway:join:")) {
    const id = interaction.customId.split(":")[2];
    const result = enterGiveaway(id, interaction.user.id);
    if (result.status === "ended") {
      return interaction.reply({ content: "Este sorteo ya terminó. ¡Estate atento al próximo!", ephemeral: true });
    }
    if (result.status === "already") {
      return interaction.reply({ content: "Ya estás participando en este sorteo. ¡Mucha suerte!", ephemeral: true });
    }
    const updatedEmbed = EmbedBuilder.from(interaction.message.embeds[0])
      .setFields({ name: "👥 Participantes", value: String(result.count), inline: true });
    await interaction.message.edit({ embeds: [updatedEmbed] }).catch(() => {});
    return interaction.reply({ content: "🎉 ¡Ya estás participando! Mucha suerte.", ephemeral: true });
  }

  if (!interaction.isButton()) return;

  if (interaction.customId === "ticket:claim") {
    const currentConfig = getGuildConfig(interaction.guild.id, config);
    if (!isStaff(interaction, currentConfig.ticketSupportRoleId)) {
      return interaction.reply({ content: "❌ Solo el equipo de soporte puede reclamar este ticket.", ephemeral: true });
    }
    const claimed = interaction.channel.topic?.match(/ticket-claimed:(\d+)/)?.[1];
    if (claimed && claimed !== "none") {
      return interaction.reply({ content: `Este ticket ya fue reclamado por <@${claimed}>.`, ephemeral: true });
    }
    await interaction.channel.setTopic((interaction.channel.topic || "").replace("ticket-claimed:none", `ticket-claimed:${interaction.user.id}`));
    await interaction.reply({ content: `🙋 Ticket reclamado por <@${interaction.user.id}>.` });
    return sendLog(interaction.guild, currentConfig, "🙋 Ticket reclamado", `**Canal:** ${interaction.channel}\n**Responsable:** ${interaction.user.tag}`, 0x168cff);
  }

  if (interaction.customId === "ticket:close") {
    const channel = interaction.channel;
    const ownerId = getTicketOwner(channel);
    const currentConfig = getGuildConfig(interaction.guild.id, config);
    if (interaction.user.id !== ownerId && !isStaff(interaction, currentConfig.ticketSupportRoleId)) {
      return interaction.reply({ content: "❌ Solo quien abrió el ticket o el equipo de soporte puede cerrarlo.", ephemeral: true });
    }
    await interaction.deferReply();
    if (ownerId) {
      await channel.permissionOverwrites.edit(ownerId, { SendMessages: false }).catch(() => {});
    }
    await channel.setTopic((channel.topic || "") + ";ticket-status:closed").catch(() => {});
    const transcript = await makeTranscript(channel);
    const attachment = new AttachmentBuilder(Buffer.from(transcript, "utf8"), {
      name: `transcript-${channel.id}.txt`,
      description: "Transcripción del ticket"
    });
    const logChannel = currentConfig.modLogChannelId
      ? interaction.guild.channels.cache.get(currentConfig.modLogChannelId)
      : null;
    if (logChannel?.isTextBased()) {
      await logChannel.send({
        content: `🔒 Ticket cerrado: **${channel.name}**\nCerrado por: <@${interaction.user.id}>`,
        files: [attachment]
      }).catch(() => {});
    }
    const updatedRows = interaction.message.components.map(row =>
      new ActionRowBuilder().addComponents(
        row.components.map(component =>
          ButtonBuilder.from(component).setDisabled(component.customId !== "ticket:delete")
        )
      )
    );
    await interaction.message.edit({ components: updatedRows }).catch(() => {});
    await interaction.editReply("🔒 Ticket cerrado. El usuario ya no puede escribir. El equipo puede eliminarlo cuando corresponda.");
    return sendLog(interaction.guild, currentConfig, "🔒 Ticket cerrado", `**Canal:** ${channel.name}\n**Cerrado por:** ${interaction.user.tag}`, 0xfee75c);
  }

  if (interaction.customId === "ticket:delete") {
    const currentConfig = getGuildConfig(interaction.guild.id, config);
    if (!isStaff(interaction, currentConfig.ticketSupportRoleId)) {
      return interaction.reply({ content: "❌ Solo el equipo de soporte puede eliminar tickets.", ephemeral: true });
    }
    await interaction.reply({ content: "🗑️ Eliminando el canal del ticket..." });
    await sendLog(interaction.guild, currentConfig, "🗑️ Ticket eliminado", `**Canal:** ${interaction.channel.name}\n**Eliminado por:** ${interaction.user.tag}`, 0xed4245);
    return interaction.channel.delete("Ticket eliminado por el equipo de soporte");
  }
};
