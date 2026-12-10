import globals from 'globals';

import style from './skills/typescript-style/assets/eslint.config.mjs';

export default [
  ...style,
  {
    files: ['**/*.mjs'],
    languageOptions: { globals: globals.node },
  },
];
