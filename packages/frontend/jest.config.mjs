import { fileURLToPath } from 'node:url';

const babelConfig = fileURLToPath(new URL('./babel.config.cjs', import.meta.url));

export default {
  testEnvironment: 'jsdom',
  transform: { '^.+\\.[jt]sx?$': ['babel-jest', { configFile: babelConfig }] },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: { '\\.(css|less|scss|sass)$': 'identity-obj-proxy' },
  testMatch: ['<rootDir>/src/**/*.test.js'],
  collectCoverageFrom: ['src/**/*.js', '!src/index.js']
};
