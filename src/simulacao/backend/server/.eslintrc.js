module.exports = {
  env: {
    browser: false,
    commonjs: true,
    es2021: true,
    node: true,
    jest: true
  },
  extends: [
    'eslint:recommended'
  ],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module'
  },
  rules: {
    // Code Quality
    'no-console': 'off', // Allow console logs in Node.js
    'no-unused-vars': 'warn',
    'no-var': 'error',
    'prefer-const': 'error',
    
    // Style
    'indent': ['error', 2],
    'linebreak-style': ['error', 'unix'],
    'quotes': ['error', 'single'],
    'semi': ['error', 'always'],
    
    // Best Practices
    'curly': 'error',
    'eqeqeq': 'error',
    'no-throw-literal': 'error',
    'prefer-promise-reject-errors': 'error',
    
    // ES6
    'arrow-spacing': 'error',
    'no-duplicate-imports': 'error',
    'object-shorthand': 'error',
    'prefer-arrow-callback': 'error',
    'prefer-template': 'error',
    
    // Naming conventions (following memory bank standards)
    'camelcase': ['error', { properties: 'always' }]
  },
  globals: {
    process: 'readonly',
    global: 'writable'
  }
};