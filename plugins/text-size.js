// Text Size: scales Discord's text.
const round = (n) => Math.round(n * 10) / 10;

const plugin = {
  start(api) {
    const scale = Number(api.setting("scale")) || 1;
    api.ui.addTextTransform((props) => {
      const style = api.ui.flatStyle(props);
      const override = {};
      override.fontSize = round((typeof style.fontSize === "number" ? style.fontSize : 14) * scale);
      if (typeof style.lineHeight === "number")
        override.lineHeight = round(style.lineHeight * scale);
      return Object.assign({}, props, { style: [props.style, override] });
    });
  },
};
var __prismPlugin = { default: plugin };
