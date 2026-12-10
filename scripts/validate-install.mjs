import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, readdir, realpath, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const cli = path.join(root, 'node_modules/skills/bin/cli.mjs');
const names = (await readdir(path.join(root, 'skills'))).sort();
const temporary = await mkdtemp(path.join(tmpdir(), 'ps-skills-install-'));
const project = path.join(temporary, 'project');

// Project installs only; isolate CLI preferences/state without changing HOME or CODEX_HOME.
const environment = {
  ...process.env,
  CLAUDE_CONFIG_DIR: path.join(temporary, 'claude'),
  XDG_CONFIG_HOME: path.join(temporary, 'config'),
  XDG_STATE_HOME: path.join(temporary, 'state'),
  DISABLE_TELEMETRY: '1',
  DO_NOT_TRACK: '1',
  CI: '1',
};
const run = (args) =>
  execFileSync(process.execPath, [cli, ...args], {
    cwd: project,
    env: environment,
    encoding: 'utf8',
    timeout: 60_000,
    stdio: 'pipe',
  });
const verifyCopy = async (source, destination) => {
  for (const entry of await readdir(source, { withFileTypes: true })) {
    const sourceFile = path.join(source, entry.name);
    const installedFile = path.join(destination, entry.name);

    if (entry.isDirectory()) {
      await verifyCopy(sourceFile, installedFile);
      continue;
    }

    assert.deepEqual(await readFile(installedFile), await readFile(sourceFile));
  }
};

try {
  await mkdir(project);

  const discovered = run(['add', root, '--list']);

  for (const name of names) {
    assert.ok(discovered.includes(name), `CLI did not discover ${name}`);
  }

  console.log('PASS: Skills CLI discovers all six skills from the local repository');
  run(['add', root, '--skill', '*', '--agent', 'codex', 'claude-code', '--copy', '--yes']);

  for (const name of names) {
    for (const agent of ['.agents', '.claude']) {
      await verifyCopy(path.join(root, 'skills', name), path.join(project, agent, 'skills', name));
    }
  }

  console.log('PASS: complete collection copied to temporary Codex and Claude Code project paths');
  run(['remove', ...names, '--yes']);

  for (const agent of ['.agents', '.claude']) {
    const remaining = await readdir(path.join(project, agent, 'skills')).catch((error) => {
      if (error.code === 'ENOENT') return [];

      throw error;
    });

    assert.deepEqual(remaining, []);
  }

  run(['add', root, '--skill', 'typescript-style', '--agent', 'codex', 'claude-code', '--yes']);
  await verifyCopy(
    path.join(root, 'skills/typescript-style'),
    path.join(project, '.agents/skills/typescript-style'),
  );

  assert.equal(
    await realpath(path.join(project, '.claude/skills/typescript-style')),
    await realpath(path.join(project, '.agents/skills/typescript-style')),
  );

  assert.deepEqual(await readdir(path.join(project, '.agents/skills')), ['typescript-style']);

  console.log(
    'PASS: removal and individual installation with canonical copy / Claude Code symlink',
  );
} catch (error) {
  console.error(error.stdout?.toString() ?? error.message);
  console.error(error.stderr?.toString() ?? '');
  throw error;
} finally {
  await rm(temporary, { recursive: true, force: true });
}
