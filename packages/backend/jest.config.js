export default {
  testEnvironment: "node",

  collectCoverage: true,

  coverageThreshold: {
    global: { 
      statements: 80,
      branches: 60,
      functions: 70,
      lines: 80,
    },
  },

  collectCoverageFrom: [
    "src/**/*.js",
    "!src/server.js",
    "!src/db/migrations/**",
  ],

  testMatch: [
    "**/tests/**/*.test.js",
    "**/tests/**/*.spec.js",
  ],
};