// Member Count: appends a server's counts to its name wherever the name is
// drawn as text, and switches on Discord's own count in the chat header.
// Display only: reads what Discord's stores already hold.
function group(n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

const plugin = {
  start(api) {
    const { metro, filters } = api;
    const show = String(api.setting("show"));
    const store = (name) => metro.find(filters.byStoreName(name));
    if (api.setting("chatHeader")) {
      api.ui.show("chat-header-member-count");
    }
    if (show === "off")
      return;
    // The selected server's name and suffix, refreshed at most twice a second
    // (this is consulted for every piece of text Discord draws).
    let name = "";
    let suffix = "";
    let checked = 0;
    const refresh = () => {
      const now = Date.now();
      if (now - checked < 500)
        return;
      checked = now;
      name = "";
      suffix = "";
      try {
        const selected = store("SelectedGuildStore");
        const guilds = store("GuildStore");
        const counts = store("GuildMemberCountStore");
        const id = selected && selected.getGuildId();
        const guild = id && guilds && guilds.getGuild(id);
        if (!guild || !counts || typeof guild.name !== "string")
          return;
        const members = counts.getMemberCount(id);
        const online = counts.getOnlineCount(id);
        const parts = [];
        if (show !== "members" && typeof online === "number" && online > 0)
          parts.push(group(online) + " online");
        if (show !== "online" && typeof members === "number" && members > 0)
          parts.push(group(members));
        if (!parts.length)
          return;
        name = guild.name;
        suffix = "  ·  " + parts.join(" / ");
      }
      catch (e) {
        api.logger.warn("Could not read counts:", e);
      }
    };
    api.ui.addTextTransform((props) => {
      if (typeof props.children !== "string")
        return props;
      refresh();
      if (!name || props.children !== name)
        return props;
      return Object.assign({}, props, { children: name + suffix });
    });
  },
};
var __prismPlugin = { default: plugin };
