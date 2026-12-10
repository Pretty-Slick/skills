import js from '@eslint/js';
import stylistic from '@stylistic/eslint-plugin';
import prettier from 'eslint-config-prettier/flat';
import tseslint from 'typescript-eslint';

const sourceFiles = ['**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}'];
const typescriptFiles = ['**/*.{ts,mts,cts,tsx}'];
const controlFlow = ['if', 'for', 'while', 'do', 'switch', 'try'];

export default [
  // Merge the project's existing generated-file ignores here; do not discard them.
  { ignores: ['**/node_modules/**', '**/dist/**', '**/coverage/**'] },
  { ...js.configs.recommended, files: sourceFiles },
  ...tseslint.configs.recommended.map((config) => ({ ...config, files: typescriptFiles })),
  {
    files: sourceFiles,
    languageOptions: {
      ecmaVersion: 'latest',
      parserOptions: { ecmaFeatures: { jsx: true } },
      // Add globals for the actual runtime (e.g. globals.node or globals.browser).
    },
  },
  // Disable competing layout rules, then enable deliberate statement padding below.
  prettier,
  {
    files: sourceFiles,
    plugins: { '@stylistic': stylistic },
    rules: {
      'prefer-const': 'error',
      'no-var': 'error',
      'prefer-arrow-callback': ['error', { allowNamedFunctions: false }],
      'no-else-return': ['error', { allowElseIf: false }],
      curly: ['error', 'multi-line'],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'FunctionDeclaration[generator=false]',
          message: 'Prefer an arrow and export const; scope exceptions for runtime contracts.',
        },
        {
          selector:
            'FunctionExpression[generator=false][parent.type!="MethodDefinition"][parent.method!=true][parent.kind!="get"][parent.kind!="set"]',
          message:
            'Prefer an arrow unless a traditional function is required for runtime semantics.',
        },
        {
          selector:
            ':matches(ForStatement, ForInStatement, ForOfStatement, WhileStatement, DoWhileStatement)[body.type!="BlockStatement"]',
          message: 'Always brace loop bodies.',
        },
        {
          selector:
            'IfStatement[consequent.type!="BlockStatement"][consequent.type!="ReturnStatement"][consequent.type!="ThrowStatement"]',
          message:
            'Brace conditionals; only short single-line return/throw guards may omit braces.',
        },
      ],
      '@stylistic/padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: '*', next: 'return' },
        { blankLine: 'always', prev: '*', next: controlFlow },
        { blankLine: 'always', prev: controlFlow, next: '*' },
        { blankLine: 'always', prev: ['const', 'let'], next: '*' },
        { blankLine: 'any', prev: ['const', 'let'], next: ['const', 'let'] },
        { blankLine: 'always', prev: 'multiline-expression', next: '*' },
      ],
      '@stylistic/no-multiple-empty-lines': ['error', { max: 1, maxBOF: 0, maxEOF: 0 }],
      '@stylistic/no-trailing-spaces': 'error',
    },
  },
  {
    files: typescriptFiles,
    rules: {
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      '@typescript-eslint/no-explicit-any': 'error',
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': 'error',
    },
  },
];
