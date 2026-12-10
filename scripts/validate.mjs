import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ESLint } from 'eslint';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import react from 'eslint-plugin-react';
import hooks from 'eslint-plugin-react-hooks';
import * as prettier from 'prettier';
import { parse } from 'yaml';

import style from '../skills/typescript-style/assets/eslint.config.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const skillRoot = path.join(root, 'skills');
const skillNames = (await readdir(skillRoot)).sort();
const expectedNames = [
  'clean-code',
  'laravel-style',
  'php-style',
  'react-style',
  'typescript-style',
  'wordpress-style',
];
const allowedFields = new Set([
  'name',
  'description',
  'license',
  'compatibility',
  'metadata',
  'allowed-tools',
]);
const documents = new Map();
const markdownDocuments = new Map();

assert.deepEqual(skillNames, expectedNames);

const walk = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const target = path.join(directory, entry.name);

      return entry.isDirectory() ? walk(target) : [target];
    }),
  );

  return files.flat();
};

const referenceTargets = async (file, content, boundary) => {
  const targets = [];

  for (const match of content.matchAll(/\]\(([^)]+)\)/gu)) {
    const href = match[1];

    if (/^(?:https?:|#)/u.test(href)) {
      continue;
    }

    const target = path.resolve(path.dirname(file), href.split('#')[0]);

    assert.ok(
      target.startsWith(`${path.resolve(boundary)}${path.sep}`),
      `${path.relative(root, file)}: non-portable link ${href}`,
    );

    await readFile(target);
    targets.push(target);
  }

  return targets;
};

for (const name of skillNames) {
  const directory = path.join(skillRoot, name);
  const source = await readFile(path.join(directory, 'SKILL.md'), 'utf8');
  const frontmatter = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]+)$/u);

  assert.ok(frontmatter, `${name}: missing frontmatter or body`);

  const metadata = parse(frontmatter[1], { uniqueKeys: true });

  assert.ok(metadata && typeof metadata === 'object' && !Array.isArray(metadata));
  assert.ok(Object.keys(metadata).every((field) => allowedFields.has(field)));
  assert.equal(metadata.name, name, `${name}: directory and name must match`);
  assert.match(metadata.name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/u);
  assert.ok(metadata.name.length <= 64);
  assert.equal(typeof metadata.description, 'string');
  assert.ok(metadata.description.trim().length > 0 && metadata.description.length <= 1024);
  assert.ok(frontmatter[2].trim().length > 0);
  assert.ok(source.split('\n').length < 500, `${name}: keep the entrypoint concise`);

  for (const field of ['license', 'allowed-tools', 'compatibility']) {
    if (field in metadata) {
      assert.equal(typeof metadata[field], 'string');
    }
  }

  if ('compatibility' in metadata) {
    assert.ok(metadata.compatibility.length <= 500);
  }

  if ('metadata' in metadata) {
    assert.ok(metadata.metadata && typeof metadata.metadata === 'object');
    assert.ok(!Array.isArray(metadata.metadata));
    assert.ok(Object.values(metadata.metadata).every((value) => typeof value === 'string'));
  }

  const files = await walk(directory);
  const linkedFiles = new Set([path.join(directory, 'SKILL.md')]);

  for (const file of files.filter((item) => item.endsWith('.md'))) {
    const content = await readFile(file, 'utf8');

    markdownDocuments.set(path.relative(skillRoot, file), content);

    for (const target of await referenceTargets(file, content, directory)) {
      linkedFiles.add(target);
    }
  }

  for (const file of files) {
    assert.ok(linkedFiles.has(file), `${name}: supporting file is not linked: ${file}`);
  }

  documents.set(name, source);
}

console.log('PASS: six skill frontmatters, names, specification fields, and portable references');

const readmePath = path.join(root, 'README.md');

await referenceTargets(readmePath, await readFile(readmePath, 'utf8'), root);
console.log('PASS: README local skill, reference, template, and license links');

const reactFiles = ['**/*.{jsx,tsx}'];
const eslint = new ESLint({
  cwd: root,
  overrideConfigFile: true,
  overrideConfig: [
    ...style,
    { ...react.configs.flat.recommended, files: reactFiles },
    { ...react.configs.flat['jsx-runtime'], files: reactFiles },
    { ...hooks.configs.flat.recommended, files: ['**/*.{js,jsx,ts,tsx}'] },
    { ...jsxA11y.flatConfigs.recommended, files: reactFiles },
    {
      files: reactFiles,
      settings: { react: { version: '19.0' } },
      rules: {
        'react/function-component-definition': [
          'error',
          { namedComponents: 'arrow-function', unnamedComponents: 'arrow-function' },
        ],
      },
    },
    { files: ['**/*.tsx'], rules: { 'react/prop-types': 'off' } },
  ],
});
const lint = async (source, extension = 'ts') => {
  const [result] = await eslint.lintText(source, {
    filePath: path.join(root, `validation-example.${extension}`),
  });

  assert.equal(result.fatalErrorCount, 0, JSON.stringify(result.messages));

  return result;
};
const assertPasses = async (source, extension = 'ts') => {
  const result = await lint(source, extension);

  assert.equal(result.messages.length, 0, JSON.stringify(result.messages, null, 2));
};
const assertDetects = async (source, ruleId, extension = 'ts') => {
  const result = await lint(source, extension);

  assert.ok(
    result.messages.some((message) => message.ruleId === ruleId),
    `${ruleId}: ${source}`,
  );
};
const snippets = new Map();

for (const name of ['clean-code', 'typescript-style', 'react-style']) {
  const blocks = [...documents.get(name).matchAll(/```(?:typescript|tsx)\n([\s\S]*?)\n```/gu)];
  const extension = name === 'react-style' ? 'tsx' : 'ts';
  const wrap = (code) =>
    name === 'clean-code' ? `export const example = async () => {\n${code}\n};\n` : `${code}\n`;
  const preferred = wrap(blocks[0][1]);
  const discouraged = wrap(blocks[1][1]);

  await assertPasses(preferred, extension);

  const result = await lint(discouraged, extension);

  assert.ok(result.errorCount > 0, `${name}: discouraged example was not detected`);
  snippets.set(name, blocks[0][1]);
}

console.log('PASS: preferred JS/TS/React skill examples; discouraged examples produce lint errors');

const violations = [
  ['export function value() { return 1; }', 'no-restricted-syntax'],
  ['export const value = function () { return 1; };', 'no-restricted-syntax'],
  ['export interface User { id: string; }', '@typescript-eslint/consistent-type-definitions'],
  [
    "import { ReactNode } from 'react';\nexport type Child = { node: ReactNode };",
    '@typescript-eslint/consistent-type-imports',
  ],
  ['export const value: any = 1;', '@typescript-eslint/no-explicit-any'],
  ['var value = 1;\nexport { value };', 'no-var'],
  ['let value = 1;\nexport { value };', 'prefer-const'],
  ['const unused = 1;', '@typescript-eslint/no-unused-vars'],
  [
    'export const value = () => { const n = 1; return n; };',
    '@stylistic/padding-line-between-statements',
  ],
  ['export const value = 1;\n\n\nexport const other = 2;', '@stylistic/no-multiple-empty-lines'],
  ['export const value = 1; \n', '@stylistic/no-trailing-spaces'],
  ['export const value = 1;\n \n', '@stylistic/no-trailing-spaces'],
  ['export const value = (ok: boolean) => { if (!ok)\nreturn 0;\n\nreturn 1; };', 'curly'],
  ['export const value = (ok: boolean) => { if (ok) if (ok) return 1; };', 'no-restricted-syntax'],
];

for (const [source, rule] of violations) {
  await assertDetects(source, rule);
}

for (const loop of [
  'for (const item of [1]) void item;',
  'for (const key in { a: 1 }) void key;',
  'for (let i = 0; i < 1; i++) void i;',
  'while (false) break;',
]) {
  await assertDetects(`export const iterate = () => { ${loop} };`, 'no-restricted-syntax');
}

await assertPasses(
  'export const iterate = (active: boolean) => { do { break; } while (active); };',
);

await assertDetects(
  'export const iterate = () => { do void 0; while (false); };',
  'no-restricted-syntax',
);

await assertPasses(
  'export const guard = (value: string | null) => { if (!value) return null;\n\nreturn value; };',
);

await assertPasses(
  'export class Reader { read() { return 1; } }\nexport const reader = { read() { return 1; } };',
);

await assertPasses('export function* values() { yield 1; }');
await assertPasses(
  'export const reader = { get value() { return 1; }, set value(next: number) { void next; } };',
);

await assertPasses(`// eslint-disable-next-line no-restricted-syntax -- Callback requires dynamic this.
export const read = function (this: { value: number }) { return this.value; };`);

await assertPasses(`// eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- Declaration merging contract.
export interface Contract { value: string; }`);

await assertDetects(
  'export const Counter = ({ active }: { active: boolean }) => { if (active) { useState(0); }\n\nreturn null; };',
  'react-hooks/rules-of-hooks',
  'tsx',
);

await assertDetects(
  'export const Button = () => <div onClick={() => undefined}>Save</div>;',
  'jsx-a11y/click-events-have-key-events',
  'tsx',
);

await assertDetects('var value = 1;\nexport { value };', 'no-var', 'js');
await assertDetects('const unused = 1;', 'no-unused-vars', 'js');

console.log(
  'PASS: language, padding, loop, runtime-exception, React Hooks, and accessibility rules',
);

const prettierOptions = JSON.parse(
  await readFile(path.join(skillRoot, 'typescript-style/assets/prettier.config.json'), 'utf8'),
);
const tailwindOptions = JSON.parse(
  await readFile(
    path.join(skillRoot, 'typescript-style/assets/prettier.tailwind.config.json'),
    'utf8',
  ),
);
const repositoryOptions = JSON.parse(await readFile(path.join(root, '.prettierrc.json'), 'utf8'));
const { plugins, ...tailwindDefaults } = tailwindOptions;
const { proseWrap, embeddedLanguageFormatting, ...repositoryDefaults } = repositoryOptions;

assert.deepEqual(
  tailwindDefaults,
  prettierOptions,
  'Prettier templates must share formatting defaults',
);

assert.deepEqual(
  repositoryDefaults,
  prettierOptions,
  'Repository formatting must match template defaults',
);

assert.deepEqual(plugins, ['prettier-plugin-tailwindcss']);
assert.equal(proseWrap, 'preserve');
assert.equal(embeddedLanguageFormatting, 'off');
console.log('PASS: generic, Tailwind, and repository Prettier defaults agree');

const unformatted = 'export const value=x=>({name:"example",items:[x,2,3]})';
const formatted = await prettier.format(unformatted, { ...prettierOptions, parser: 'typescript' });

assert.equal(formatted, "export const value = (x) => ({ name: 'example', items: [x, 2, 3] });\n");
assert.equal(
  await prettier.check(unformatted, { ...prettierOptions, parser: 'typescript' }),
  false,
);

assert.equal(await prettier.check(formatted, { ...prettierOptions, parser: 'typescript' }), true);

for (const [name, code] of snippets) {
  assert.equal(
    await prettier.check(`${code}\n`, { ...prettierOptions, parser: 'typescript' }),
    true,
    name,
  );
}

const fixer = new ESLint({ cwd: root, overrideConfigFile: true, overrideConfig: style, fix: true });
const specimen = `export const prepare=(name:string)=>{
const result={
name,
values:[1,2,3],
};
if(!name) throw new Error("Required");
return result;
};`;
const prettyFirst = await prettier.format(specimen, { ...prettierOptions, parser: 'typescript' });
const [fixed] = await fixer.lintText(prettyFirst, { filePath: path.join(root, 'convergence.ts') });
const prettyLast = await prettier.format(fixed.output ?? prettyFirst, {
  ...prettierOptions,
  parser: 'typescript',
});

await assertPasses(prettyLast);

const [fixedAgain] = await fixer.lintText(prettyLast, {
  filePath: path.join(root, 'convergence.ts'),
});

assert.equal(fixedAgain.output ?? prettyLast, prettyLast);
assert.equal(
  await prettier.format(prettyLast, { ...prettierOptions, parser: 'typescript' }),
  prettyLast,
);

console.log('PASS: Prettier options and ESLint/Prettier fix convergence');

const temporary = await mkdtemp(path.join(tmpdir(), 'ps-skills-types-'));

try {
  await writeFile(
    path.join(temporary, 'typescript-example.ts'),
    `${snippets.get('typescript-style')}\n`,
  );

  await writeFile(path.join(temporary, 'react-example.tsx'), `${snippets.get('react-style')}\n`);
  await writeFile(
    path.join(temporary, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        strict: true,
        noEmit: true,
        target: 'ES2022',
        module: 'ESNext',
        moduleResolution: 'bundler',
        jsx: 'react-jsx',
        types: ['react'],
        typeRoots: [path.join(root, 'node_modules/@types')],
      },
      include: ['*.ts', '*.tsx'],
    }),
  );

  execFileSync(
    process.execPath,
    [path.join(root, 'node_modules/typescript/bin/tsc'), '-p', temporary],
    {
      stdio: 'pipe',
    },
  );
} catch (error) {
  console.error(error.stdout?.toString() ?? error.message);
  throw error;
} finally {
  await rm(temporary, { recursive: true, force: true });
}

console.log('PASS: preferred TypeScript and React examples type-check with strict mode');

let phpAvailable = true;

try {
  execFileSync('php', ['--version'], { stdio: 'pipe' });
} catch (error) {
  if (error.code !== 'ENOENT') throw error;

  phpAvailable = false;
}

if (phpAvailable) {
  const phpDirectory = await mkdtemp(path.join(tmpdir(), 'ps-skills-php-'));

  try {
    let exampleCount = 0;

    for (const [file, content] of markdownDocuments) {
      for (const [, example] of content.matchAll(/```php\n([\s\S]*?)\n```/gu)) {
        const fragment = /^public function /u.test(example)
          ? `class Example {\n${example}\n}\n`
          : example;
        const source = fragment.startsWith('<?php') ? fragment : `<?php\n${fragment}\n`;
        const target = path.join(phpDirectory, `example-${exampleCount}.php`);

        await writeFile(target, source);

        try {
          execFileSync('php', ['-l', target], { stdio: 'pipe' });
        } catch (error) {
          throw new Error(`${file}: PHP example ${exampleCount} failed syntax checking`, {
            cause: error,
          });
        }

        exampleCount += 1;
      }
    }

    assert.ok(exampleCount > 0, 'No PHP examples found to validate');
    console.log(
      `PASS: all ${exampleCount} PHP examples in skills and references pass syntax checks`,
    );
  } finally {
    await rm(phpDirectory, { recursive: true, force: true });
  }
} else {
  console.log('SKIP: PHP syntax checks (php is not installed)');
}
