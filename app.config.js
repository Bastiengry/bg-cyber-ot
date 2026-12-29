/**
 * Complète app.json : l'application Windows (npm run windows) embarque une
 * version web à page unique, sans serveur.
 */
module.exports = ({ config }) =>
  process.env.BG_DESKTOP === '1' ? { ...config, web: { ...config.web, output: 'single' } } : config;
