module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['module:@react-native/babel-preset'],
    plugins: [
      [
        'module:react-native-dotenv',
        {
          envName: 'APP_ENV',
          moduleName: '@env',
          path: '.env',
          allowlist: ['API_BASE_URL', 'API_VERSION'],
          allowUndefined: false,
        },
      ],
    ],
  };
};
