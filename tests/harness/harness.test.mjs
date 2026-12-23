import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';

const source = resolve(import.meta.dirname, '../..');
let root;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'aidlc-'));
  for (const p of ['.claude', 'tools', 'governance', 'docs', 'specs', 'reports']) {
    cpSync(join(source, p), join(root, p), { recursive: true });
  }
  // Estado limpo, para os testes não dependerem do andamento do projeto.
  const put = (f, data) => writeFileSync(join(root, 'governance', f), data);
  put('approvals.json', '{"requests":[]}');
  put('activities.json', '{"activities":[]}');
  put('project.json', '{"name":null,"depth":null,"classification":null}');
  put('audit-log.jsonl', '');
  for (const f of readdirSync(join(root, 'docs'))) setStatus(`docs/${f}`, 'NOT_STARTED');
  setStatus('reports/inception-report.md', 'NOT_STARTED');
  spawnSync('git', ['init', '-q'], { cwd: root });
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

function setStatus(path, status) {
  const file = join(root, path);
  writeFileSync(file, readFileSync(file, 'utf8').replace(/^status: .*$/m, `status: ${status}`));
}
function cli(...args) {
  const r = spawnSync(process.execPath, [join(root, 'tools/aidlc.mjs'), ...args], { cwd: root, encoding: 'utf8' });
  return { ok: r.status === 0, out: r.stdout + r.stderr };
}
function guard(tool_name, tool_input, agent_type) {
  const r = spawnSync(process.execPath, [join(root, '.claude/hooks/guard.mjs')], {
    cwd: root, encoding: 'utf8', input: JSON.stringify({ tool_name, tool_input, cwd: root, agent_type }),
  });
  if (r.status === 2) return 'deny';
  return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput.permissionDecision : 'none';
}
const write = (path, agent) => guard('Write', { file_path: join(root, path) }, agent);
const bash = (command) => guard('Bash', { command });
const LOW = ['functional', 'technical', 'financial', 'security', 'data', 'operational', 'reversibility'].flatMap((c) => [`--${c}`, '1']);

function finishInception() {
  assert.ok(cli('classify', ...LOW).ok);
  const { required_docs } = JSON.parse(readFileSync(join(root, 'governance/policies.json'), 'utf8'));
  for (const d of required_docs.LOW) setStatus(`docs/${d}.md`, 'IN_REVIEW');
  setStatus('reports/inception-report.md', 'IN_REVIEW');
}
function approve(gate, ref) {
  const r = cli('gate:request', gate, '--ref', ref, '--subject', 'teste', '--by', 'orchestrator');
  assert.ok(r.ok, r.out);
  const id = /APR-\d+/.exec(r.out)[0];
  assert.ok(cli('gate:approve', id, '--by', 'Pessoa', '--reason', 'ok').ok);
  return id;
}

test('antes do GATE-1, só o harness pode ser escrito', () => {
  assert.equal(write('docs/product-vision.md'), 'none');
  for (const p of ['src/app.ts', 'index.html', 'specs/../src/app.ts']) assert.equal(write(p), 'deny', p);
});

test('um link simbólico não contorna o GATE-1', () => {
  symlinkSync(root, join(root, 'docs/atalho'));
  assert.equal(write('docs/atalho/src/app.ts'), 'deny');
});

test('com o GATE-1 aprovado, o código é liberado e uma rejeição posterior volta a bloquear', () => {
  finishInception();
  approve('GATE-1', 'inception');
  assert.equal(write('src/app.ts'), 'none');
  cli('gate:request', 'GATE-1', '--ref', 'inception', '--subject', 'novo escopo', '--by', 'orchestrator');
  assert.ok(cli('gate:reject', 'APR-0002', '--by', 'Pessoa', '--reason', 'não').ok);
  assert.equal(write('src/app.ts'), 'deny');
});

test('o GATE-1 não pode ser pedido com documentos pendentes', () => {
  assert.match(cli('gate:request', 'GATE-1', '--ref', 'inception', '--subject', 'x', '--by', 'orchestrator').out, /classificação/);
  cli('classify', ...LOW);
  assert.match(cli('gate:request', 'GATE-1', '--ref', 'inception', '--subject', 'x', '--by', 'orchestrator').out, /product-vision/);
});

test('um agente não aprova gate, e aprovar pelo Claude sempre pergunta', () => {
  finishInception();
  cli('gate:request', 'GATE-1', '--ref', 'inception', '--subject', 'x', '--by', 'orchestrator');
  assert.ok(!cli('gate:approve', 'APR-0001', '--by', 'orchestrator', '--reason', 'x').ok);
  assert.equal(bash('npm run aidlc -- gate:approve APR-0001 --by Pessoa --reason ok'), 'ask');
});

test('aprovações e auditoria não são editadas à mão', () => {
  for (const f of ['approvals.json', 'audit-log.jsonl']) {
    assert.equal(write(`governance/${f}`), 'deny');
    assert.equal(bash(`echo x >> governance/${f}`), 'deny');
    assert.equal(bash(`cat governance/${f}`), 'none');
  }
});

test('produção é bloqueada sem o GATE-3 e pergunta depois dele', () => {
  assert.equal(bash('terraform apply -auto-approve'), 'deny');
  finishInception();
  approve('GATE-1', 'inception');
  approve('GATE-3', 'v1.0.0');
  assert.equal(bash('terraform apply'), 'ask');
  assert.equal(bash('git push --force origin main'), 'ask');
  assert.equal(bash('npm test'), 'none');
});

test('cada papel escreve só no seu escopo', () => {
  finishInception();
  approve('GATE-1', 'inception');
  assert.equal(write('src/app.ts', 'qa-engineer'), 'deny');
  assert.equal(write('src/app.test.ts', 'qa-engineer'), 'none');
  assert.equal(write('src/app.ts', 'product-manager'), 'deny');
  assert.equal(write('src/app.ts', 'backend-engineer'), 'none');
});

test('uma entrada inválida bloqueia a ação', () => {
  const r = spawnSync(process.execPath, [join(root, '.claude/hooks/guard.mjs')], { input: 'x', encoding: 'utf8' });
  assert.equal(r.status, 2);
});

test('uma atividade exige dependências concluídas e evidência', () => {
  const add = (...extra) => cli('activity:new', '--phase', 'INCEPTION', '--agent', 'architect', '--objective', 'o', '--criteria', 'c', ...extra);
  assert.ok(add().ok);
  assert.ok(add('--depends', 'ACT-0001').ok);
  assert.ok(!cli('activity:set', 'ACT-0002', 'IN_PROGRESS').ok);
  assert.ok(!cli('activity:set', 'ACT-0001', 'COMPLETED').ok);
  assert.ok(cli('activity:set', 'ACT-0001', 'COMPLETED', '--evidence', 'docs/x.md').ok);
  assert.ok(cli('activity:set', 'ACT-0002', 'IN_PROGRESS').ok);
});

test('uma Unit concluída exige a Definition of Done com evidências', () => {
  assert.ok(cli('unit:new', 'UNIT-001', '--name', 'Teste').ok);
  assert.ok(cli('validate').ok);
  setStatus('specs/units/UNIT-001/unit.md', 'COMPLETED');
  assert.match(cli('validate').out, /item sem conclusão/);
  const file = join(root, 'specs/units/UNIT-001/unit.md');
  writeFileSync(file, readFileSync(file, 'utf8').replace(/- \[ \]/g, '- [x]').replace(/Evidência:/g, 'Evidência: relatório'));
  assert.ok(cli('validate').ok, cli('validate').out);
});

test('validate encontra auditoria adulterada e código antes do GATE-1', () => {
  cli('log', '--type', 'DECISION', '--decision', 'a', '--by', 'Pessoa', '--reason', 'r');
  cli('log', '--type', 'DECISION', '--decision', 'b', '--by', 'Pessoa', '--reason', 'r');
  assert.ok(cli('validate').ok, cli('validate').out);
  const file = join(root, 'governance/audit-log.jsonl');
  writeFileSync(file, readFileSync(file, 'utf8').replace('"decision":"a"', '"decision":"z"'));
  assert.match(cli('validate').out, /registro 1 foi alterado/);
  writeFileSync(join(root, 'app.js'), '');
  assert.match(cli('validate').out, /app\.js: implementação antes/);
});
