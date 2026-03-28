module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // Use array form for plugin+options
    plugins: [['@babel/plugin-proposal-decorators', { legacy: true }]],
  };
};
