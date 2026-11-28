// Read All: marks every unread channel as read when its button is tapped.
// Pillar does the marking, with Discord's own "Mark as read" action; this
// plugin only asks for it, and can only ask right after you press the button.
function markAll(api) {
  if (!api.discord || !api.discord.markAllRead) {
    return api.ui.alert("Read All", "This needs a newer Pillar. Close Discord fully, open it again, and try once more.");
  }
  return api.discord.markAllRead().then(
    (result) => {
      const done = result.total - result.left;
      api.logger.info("Marked", done, "of", result.total, "channels as read");
      if (result.total === 0) {
        api.ui.alert("Read All", "Nothing is unread.");
      } else if (result.left === 0) {
        api.ui.alert("Read All", "Marked " + result.total + " channels as read.");
      } else if (done > 0) {
        api.ui.alert("Read All", "Marked " + done + " channels as read; " + result.left + " are still unread.");
      } else {
        api.ui.alert("Read All", "Discord didn't accept the request, so nothing changed. Send prism.log if you'd like it looked at.");
      }
    },
    (e) => {
      api.logger.error("Could not mark as read:", e && e.message ? e.message : e);
      api.ui.alert("Read All", "This Discord version doesn't expose what Read All needs. Nothing was changed.");
    },
  );
}

const plugin = {
  actions: { markAll },
};
var __prismPlugin = { default: plugin };
