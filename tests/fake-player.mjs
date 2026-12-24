// Used only by the browser test bundle. Never included in dist/ or a Vega package.
class Player {
  static isBrowserSupported() { return true; }
  async attach(video) { this.video = video; }
  configure() {}
  addEventListener() {}
  async load(url) { window.__loadedStreams.push(url); }
  async destroy() {}
}
export default { Player, polyfill: { installAll() {} } };
