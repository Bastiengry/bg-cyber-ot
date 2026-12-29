module.exports = {
  preset: 'jest-expo',
  // Premier lancement à cache froid : la transformation Babel de react-native
  // dépasse souvent les 5 s par défaut sur les tests de rendu.
  testTimeout: 30000,
  testMatch: ['**/__tests__/**/*.test.@(ts|tsx)'],
  setupFilesAfterEnv: ['<rootDir>/jest.afterenv.js'],
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/constants/**'],
};
