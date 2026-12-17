export default {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/src/**/*.test.js'],
  collectCoverageFrom: ['src/**/*.js', '!src/db/migrations/**']
};