/** eslint.config.js - code-style rules for mrking.dk; run with `npx eslint@9 .` (no install, no build) */
export default [
  {
    files: ['**/*.js'],
    ignores: ['eslint.config.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module'
    },
    rules: {
      quotes: ['error', 'single', { avoidEscape: true, allowTemplateLiterals: false }],
      semi: ['error', 'always'],
      eqeqeq: ['error', 'always'],
      'no-var': 'error',
      'prefer-const': 'error',
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-tabs': 'error',
      'no-unused-vars': ['error', { args: 'none' }],
      'no-restricted-syntax': ['error',
        { selector: 'ExportDefaultDeclaration', message: 'Named exports only.' },
        { selector: 'Literal[value=/#[0-9a-fA-F]*[A-F][0-9a-fA-F]*\\b/]', message: 'Lowercase hex colours.' },
        { selector: 'MemberExpression[object.name="window"][property.name=/^__/]', message: 'No debug globals.' }
      ]
    }
  },
  {
    // Classic (non-module) scripts: they must run before the page shows.
    files: ['rinato/**/*.js', 'games/common/browser-gate.js'],
    languageOptions: { sourceType: 'script' }
  }
];
