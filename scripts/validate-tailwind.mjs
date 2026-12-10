import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ESLint } from 'eslint';
import * as prettier from 'prettier';

import style from '../skills/typescript-style/assets/eslint.config.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const template = JSON.parse(
  await readFile(
    path.join(root, 'skills/typescript-style/assets/prettier.tailwind.config.json'),
    'utf8',
  ),
);
const temporary = await mkdtemp(path.join(tmpdir(), 'ps-skills-tailwind-'));
const eslint = new ESLint({ cwd: root, overrideConfigFile: true, overrideConfig: style });
const readPackage = async (name) =>
  JSON.parse(await readFile(path.join(root, 'node_modules', name, 'package.json'), 'utf8'));
const sorter = await readPackage('prettier-plugin-tailwindcss');

console.log(
  `Testing Prettier ${prettier.version} with prettier-plugin-tailwindcss ${sorter.version}`,
);

try {
  for (const [label, packageName] of [
    ['v3', 'tailwindcss-v3'],
    ['v4', 'tailwindcss'],
  ]) {
    const project = path.join(temporary, label);
    const sourceDirectory = path.join(project, 'src/widgets');

    await mkdir(sourceDirectory, { recursive: true });
    await mkdir(path.join(project, 'node_modules'));

    for (const dependency of [
      'prettier',
      'prettier-plugin-tailwindcss',
      'prettier-plugin-organize-imports',
    ]) {
      await symlink(
        path.join(root, 'node_modules', dependency),
        path.join(project, 'node_modules', dependency),
        'dir',
      );
    }

    await symlink(
      path.join(root, 'node_modules', packageName),
      path.join(project, 'node_modules/tailwindcss'),
      'dir',
    );

    const config = {
      ...template,
      plugins: ['prettier-plugin-organize-imports', ...template.plugins],
      tailwindFunctions: ['clsx', 'cn', 'cva', 'twMerge'],
      organizeImportsSkipDestructiveCodeActions: true,
    };

    if (label === 'v3') {
      await mkdir(path.join(project, 'config'));
      await writeFile(
        path.join(project, 'config/tailwind.cjs'),
        `const plugin = require('tailwindcss/plugin');
module.exports = {
  content: [],
  theme: { extend: { colors: { brand: '#123456' } } },
  plugins: [plugin(({ addUtilities }) => addUtilities({ '.brand-surface': { backgroundColor: '#123456' } }))],
};\n`,
      );

      config.tailwindConfig = './config/tailwind.cjs';
    } else {
      await mkdir(path.join(project, 'theme'));
      await writeFile(
        path.join(project, 'theme/entry.css'),
        '@import "tailwindcss";\n@theme { --color-brand: #123456; }\n@utility brand-surface { background-color: var(--color-brand); }\n',
      );

      config.tailwindStylesheet = './theme/entry.css';
    }

    await writeFile(path.join(project, '.prettierrc.json'), JSON.stringify(config));

    const optionsFor = async (filename) => {
      const filepath = path.join(sourceDirectory, filename);
      const resolved = await prettier.resolveConfig(filepath);

      assert.ok(resolved, `${label}: failed to load Prettier configuration`);

      return { ...resolved, filepath };
    };
    const format = async (source, filename = 'Button.tsx') =>
      prettier.format(source, await optionsFor(filename));
    const html = '<div class="sm:p-4 p-2 hover:bg-blue-700 flex"></div>';
    const expectedHtml = '<div class="flex p-2 hover:bg-blue-700 sm:p-4"></div>\n';

    assert.equal(await format(html, 'card.html'), expectedHtml);
    assert.equal(
      await format('<div class="p-4 bg-brand flex"></div>', 'custom.html'),
      '<div class="flex bg-brand p-4"></div>\n',
    );

    const customUtility = await format(
      '<div class="brand-surface p-4 flex"></div>',
      'utility.html',
    );

    assert.match(customUtility, /class="flex [^"]*brand-surface/u);
    assert.equal(await format(customUtility, 'utility.html'), customUtility);
    assert.equal(
      await format('.card { @apply p-4 flex; }', 'card.css'),
      '.card {\n  @apply flex p-4;\n}\n',
    );

    for (const helper of config.tailwindFunctions) {
      const source = `export const classes = ${helper}('p-4 flex');`;

      assert.equal(
        await format(source, 'classes.ts'),
        `export const classes = ${helper}('flex p-4');\n`,
      );
    }

    assert.equal(
      await format("export const classes = otherHelper('p-4 flex');", 'other.ts'),
      "export const classes = otherHelper('p-4 flex');\n",
    );

    const component =
      'import { z, a } from \'./values\';\nexport const Button = () => <div className="p-4 flex">{z}{a}</div>;';
    const sortedComponent = await format(component);

    assert.match(sortedComponent, /import \{ a, z \} from '\.\/values';/u);
    assert.match(sortedComponent, /className="flex p-4"/u);
    assert.equal(await format(sortedComponent), sortedComponent);

    const [lintResult] = await eslint.lintText(sortedComponent, {
      filePath: path.join(root, 'validation-tailwind.tsx'),
    });

    assert.equal(lintResult.messages.length, 0, JSON.stringify(lintResult.messages));

    const affected = path.join(sourceDirectory, 'affected.html');
    const unrelated = path.join(sourceDirectory, 'unrelated.html');

    await writeFile(affected, html);
    await writeFile(unrelated, html);
    execFileSync(
      process.execPath,
      [path.join(root, 'node_modules/prettier/bin/prettier.cjs'), '--write', affected],
      {
        cwd: project,
        stdio: 'pipe',
      },
    );

    execFileSync(
      process.execPath,
      [path.join(root, 'node_modules/prettier/bin/prettier.cjs'), '--check', affected],
      {
        cwd: project,
        stdio: 'pipe',
      },
    );

    assert.equal(await readFile(affected, 'utf8'), expectedHtml);
    assert.equal(await readFile(unrelated, 'utf8'), html);

    const tailwind = await readPackage(packageName);

    console.log(
      `PASS: Tailwind ${tailwind.version}: HTML/TSX/CSS, theme/custom utilities, helpers, import plugin, lint/format stability, scoped CLI formatting`,
    );
  }
} finally {
  await rm(temporary, { recursive: true, force: true });
}
