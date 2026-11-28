// Read All: marks every unread channel as read when its button is tapped.
// It uses Discord's own bulk-acknowledge action (the one behind "Mark as
// read"), never runs on its own, and sends nothing else.
function unreadChannels(readStates) {
  const all = readStates.getReadStatesByChannel();
  const ids = all && typeof all.keys === "function" && typeof all.get === "function" ? Array.from(all.keys()) : Object.keys(all || {});
  const out = [];
  for (let i = 0; i < ids.length; i++) {
    const id = ids[i];
    try {
      if (!readStates.hasUnread(id))
        continue;
      const messageId = readStates.lastMessageId(id);
      if (messageId)
        out.push({ channelId: id, messageId: String(messageId), readStateType: 0 });
    }
    catch (_a) {
      // Skip channels the store can't describe.
    }
  }
  return out;
}
function markAll(api) {
  const { metro, filters } = api;
  const readStates = metro.find(filters.byStoreName("ReadStateStore"));
  const dispatcher = metro.find((e) => {
    try {
      return (!!e &&
        typeof e.dispatch === "function" &&
        typeof e.subscribe === "function" &&
        (typeof e.isDispatching === "function" || "_actionHandlers" in e || "_interceptors" in e) &&
        e.__prism_no_such_export__ === undefined);
    }
    catch (_a) {
      return false;
    }
  });
  if (!readStates || !dispatcher) {
    api.logger.error("Missing pieces: read states", !!readStates, "dispatcher", !!dispatcher);
    return api.ui.alert("Read All", "This Discord version doesn't expose what Read All needs. Nothing was changed.");
  }
  const channels = unreadChannels(readStates);
  if (!channels.length) return api.ui.alert("Read All", "Nothing is unread.");

  return Promise.resolve(dispatcher.dispatch({ type: "BULK_ACK", context: "APP", channels }))
    // Give Discord a moment, then report what actually happened.
    .then(() => new Promise((resolve) => setTimeout(resolve, 1500)))
    .then(() => {
      const left = unreadChannels(readStates).length;
      api.logger.info("Marked", channels.length - left, "of", channels.length, "channels as read");
      if (left === 0) {
        api.ui.alert("Read All", "Marked " + channels.length + " channels as read.");
      } else if (left < channels.length) {
        api.ui.alert("Read All", "Marked " + (channels.length - left) + " channels as read; " + left + " are still unread.");
      } else {
        api.ui.alert("Read All", "Discord didn't accept the request, so nothing changed. Send prism.log if you'd like it looked at.");
      }
    });
}

const plugin = {
  actions: { markAll },
};
var __prismPlugin = { default: plugin };
