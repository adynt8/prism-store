// Custom Font: swaps Discord's font for one built into iOS.
/** Discord's own font families encode weight in the name (e.g. "ggsans-Semibold"). */
function weightFromFamily(family) {
  const f = family.toLowerCase();
  if (/black|heavy/.test(f))
    return "900";
  if (/extrabold|extra-bold/.test(f))
    return "800";
  if (/semibold|semi-bold|demibold/.test(f))
    return "600";
  if (/bold/.test(f))
    return "700";
  if (/medium/.test(f))
    return "500";
  if (/light/.test(f))
    return "300";
  return undefined;
}
const MONO = /mono|code|menlo|courier|consolas/i;

const plugin = {
  start(api) {
    const font = String(api.setting("font"));
    api.ui.addTextTransform((props) => {
      const style = api.ui.flatStyle(props);
      const family = typeof style.fontFamily === "string" ? style.fontFamily : "";
      if (MONO.test(family))
        return props;
      const override = { fontFamily: font === "System" ? undefined : font };
      const weight = weightFromFamily(family);
      if (weight && !style.fontWeight)
        override.fontWeight = weight;
      return Object.assign({}, props, { style: [props.style, override] });
    });
  },
};
var __prismPlugin = { default: plugin };
