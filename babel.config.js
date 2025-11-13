// babel.config.js
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    // --- AÑADE ESTA LÍNEA ---
    ["module:react-native-dotenv", {
      "moduleName": "@env",
      "path": ".env",
    }],
    // -------------------------
    'react-native-reanimated/plugin', // Reanimated siempre debe ser el último
  ],
};