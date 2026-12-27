// Used only by the browser test bundle. Never included in dist/ or a Vega package.
class Player {
  static isBrowserSupported() { return true; }
  async attach(video) { this.video = video; }
  configure(config) { window.__playerConfig = config; }
  addEventListener() {}
  async load(url) { window.__loadedStreams.push(url); }
  async destroy() { window.__destroyedPlayers = (window.__destroyedPlayers || 0) + 1; }
}
export default { Player, polyfill: { installAll() {} } };
