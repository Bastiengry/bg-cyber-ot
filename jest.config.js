module.exports = {
  preset: 'jest-expo',
  // Premier lancement à cache froid : la transformation Babel de react-native
  // dépasse souvent les 5 s par défaut sur les tests de rendu.
  testTimeout: 30000,
  testMatch: ['**/__tests__/**/*.test.@(ts|tsx)'],
  setupFilesAfterEnv: ['<rootDir>/jest.afterenv.js'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@sentry/react-native|native-base|react-native-svg|react-native-worklets|react-native-reanimated)',
  ],
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/app/**/_layout.tsx', '!src/constants/**'],
};
