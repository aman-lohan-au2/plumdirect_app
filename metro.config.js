const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  resolver: {
    // Native build output must not be watched; broken CMake dirs crash Metro's watcher.
    blockList: [/android[\\/].*[\\/]\.cxx[\\/].*/, /android[\\/].*[\\/]build[\\/].*/],
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
