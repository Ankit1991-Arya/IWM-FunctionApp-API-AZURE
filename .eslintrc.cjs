module.exports = {
  env: {
    node: true,
    es2021: true,
    mocha: true,
  },
  extends: [
    'eslint:recommended',
    'prettier',
    'plugin:mocha/recommended'
  ],
  plugins: ['sonarjs', 'prettier', 'mocha'],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
  rules: {
    'sonarjs/cognitive-complexity': ['warn', 25],
    'no-console': 'error',
    'sonarjs/no-extra-arguments': 'error',
    'sonarjs/no-duplicated-branches': 'error',
    'sonarjs/prefer-single-boolean-return': 'error',
    'sonarjs/no-duplicate-string': 'warn',
    'sonarjs/no-small-switch': 'error',
    'camelcase': 'error',
    'no-unused-vars': 'warn',
    'prettier/prettier': 'error',
    'max-depth': 'warn',
  },
};
