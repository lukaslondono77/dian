module.exports = {
  root: true,
  env: { browser: true, es2021: true },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
  ],
  settings: { react: { version: '18.0' } },
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  rules: { 'react/react-in-jsx-scope': 'off' },
}


