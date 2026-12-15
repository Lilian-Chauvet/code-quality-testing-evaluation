import pluginJs from '@eslint/js';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import globals from 'globals';
import pluginReact from 'eslint-plugin-react';

export default [
  // Fichiers ignorés
  {
    ignores: ['**/node_modules/**', '**/coverage/**'],
  },

  // Règles JavaScript générales
  pluginJs.configs.recommended,

  // Backend : Node.js
  {
    files: ['packages/backend/**/*.{js,mjs,cjs}'],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },

  // Frontend : navigateur et JSX
  {
    files: ['packages/frontend/**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        ...globals.browser,
      },
    },
  },

  // Tests Jest : frontend et backend
  {
    files: ['packages/frontend/**/*.test.{js,jsx}', 'packages/backend/**/*.test.js'],
    languageOptions: {
      globals: {
        ...globals.jest,
      },
    },
  },

  // Règles React
  {
    ...pluginReact.configs.flat.recommended,
    files: ['packages/frontend/**/*.{js,jsx}'],
    settings: {
      react: {
        version: 'detect',
      },
    },
  },

  // Prettier
  eslintPluginPrettierRecommended,
];
