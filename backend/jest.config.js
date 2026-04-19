module.exports = {
  testEnvironment: 'node',
  testRegex: 'tests/.*\\.test\\.js$',
  collectCoverageFrom: ['src/**/*.js', '!src/config/passport.js', '!src/server.js'],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  setupFiles: ['./tests/setup.js'],
  testTimeout: 15000,
  clearMocks: true,
  restoreMocks: true,
};
