// Usa o comando aidlc de verdade. Instale antes a versão indicada em instalar.mjs.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { after, before, test } from 'node:test';

const root = resolve(import.meta.dirname, '..');
const ORG = 'aidlc/spaces/default/memory/org.md';
const SETTINGS = '.claude/settings.json';
let project;

const install = (path) => spawnSync(process.execPath, [join(root, 'instalar.mjs'), path], { encoding: 'utf8' });
const file = (name) => readFileSync(join(project, name), 'utf8');
const aidlc = (...args) => spawnSync('aidlc', args, { cwd: project, encoding: 'utf8' });

before(() => {
  project = mkdtempSync(join(tmpdir(), 'piloto-'));
  spawnSync('git', ['init', '-q'], { cwd: project });
  const r = install(project);
  assert.equal(r.status, 0, r.stdout + r.stderr);
});
after(() => rmSync(project, { recursive: true, force: true }));

test('o aidlc doctor não encontra problemas', () => {
  const r = aidlc('doctor');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /0 problems/);
});

test('as regras entram uma vez, cada uma na sua seção', () => {
  const org = file(ORG);
  assert.equal(org.match(/ai-dlc-factory:inicio/g).length, 4);
  assert.match(org, /## Guard Policy\n\n<!-- ai-dlc-factory:inicio -->\nMode: strict/);
  for (const title of ['Mandated', 'Forbidden', 'Deployment', 'Guard Policy']) {
    assert.equal(org.match(new RegExp(`^## ${title}$`, 'gm')).length, 1, title);
  }
});

test('a aprovação do plano de código vale até no perfil express', () => {
  const created = aidlc('engine', 'intent', 'create', '--scope', 'express', '--arguments', 'Somar dois números', '--label', 'soma');
  assert.equal(created.status, 0, created.stdout + created.stderr);
  assert.match(aidlc('engine', 'status').stdout, /Plan Approval: on \(guard policy strict/);
});

test('comandos de produção pedem confirmação e as permissões do aidlc continuam', () => {
  const { permissions, env, hooks } = JSON.parse(file(SETTINGS));
  for (const rule of ['Bash(terraform apply*)', 'PowerShell(terraform apply*)', 'Bash(git push*--force*)']) {
    assert.ok(permissions.ask.includes(rule), rule);
  }
  assert.ok(permissions.allow.length > 0);
  assert.ok(hooks.PreToolUse.length > 0);
  assert.equal(env.CLAUDE_CODE_USE_POWERSHELL_TOOL, '0');
  assert.ok(env.AWS_AIDLC_DEFAULT_SCOPE);
});

test('repetir a instalação ou o aidlc config preserva tudo, inclusive edições da pessoa', () => {
  writeFileSync(join(project, ORG), file(ORG).replace('## Code Style', '## Code Style\n\nRegra minha.'));
  const expected = [file(ORG), file(SETTINGS)];
  assert.equal(aidlc('config', '--harness', 'claude', '--yes').status, 0);
  assert.deepEqual([file(ORG), file(SETTINGS)], expected);
  assert.equal(install(project).status, 0);
  assert.deepEqual([file(ORG), file(SETTINGS)], expected);
});

test('uma pasta sem Git ou inexistente é recusada', () => {
  const empty = mkdtempSync(join(tmpdir(), 'sem-git-'));
  assert.match(install(empty).stderr, /não é um repositório Git/);
  rmSync(empty, { recursive: true });
  assert.match(install(empty).stderr, /Pasta não encontrada/);
});
