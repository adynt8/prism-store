// Text Tint: gives text with no colour of its own an accent colour.

const plugin = {
  start(api) {
    const color = String(api.setting("color"));
    // Ours goes first, so any colour the app sets explicitly still wins.
    api.ui.addTextTransform((props) => Object.assign({}, props, { style: [{ color }, props.style] }));
  },
};
var __prismPlugin = { default: plugin };
