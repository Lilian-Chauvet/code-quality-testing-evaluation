export default {
  projects: ['<rootDir>/packages/backend', '<rootDir>/packages/frontend'],
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageThreshold: {
    global: { statements: 80, branches: 60, functions: 70, lines: 80 }
  }
};