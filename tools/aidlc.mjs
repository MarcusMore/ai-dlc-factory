#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import {
  GATES, PHASES, STATUSES, appendAudit, frontmatter, gateOpen, hashEntry, latestDecision, matchesAny,
  readAudit, readJson, writeJson,
} from './lib.mjs';

const root = resolve(process.env.AIDLC_ROOT ?? join(import.meta.dirname, '..'));
const ACTIVITIES = 'governance/activities.json';
const APPROVALS = 'governance/approvals.json';
const PROJECT = 'governance/project.json';
const CRITERIA = ['functional', 'technical', 'financial', 'security', 'data', 'operational', 'reversibility'];

const HELP = `Uso: npm run aidlc -- <comando> [opções]

  status                               Situação do projeto, gates, Units e atividades
  validate                             Confere a governança; sai com erro se algo não fecha
  classify --functional 1..3 --technical 1..3 --financial 1..3 --security 1..3
           --data 1..3 --operational 1..3 --reversibility 1..3 [--name "Produto"]
  activity:new --phase FASE --agent papel --objective "..." --criteria "a;b"
           [--unit UNIT-001] [--depends ACT-0001,ACT-0002] [--inputs "a;b"] [--outputs "a;b"] [--approval]
  activity:set ACT-0001 STATUS [--evidence "relatório ou comando e resultado"]
  unit:new UNIT-001 --name "Nome da Unit"
  gate:request GATE-1|GATE-2|GATE-3 --ref inception|UNIT-001|v1.0.0 --subject "..." --by papel
  gate:approve APR-0001 --by "Pessoa" --reason "..."      (somente uma pessoa decide)
  gate:reject  APR-0001 --by "Pessoa" --reason "..."      (somente uma pessoa decide)
  log --type DECISION|SCOPE_CHANGE --decision "..." --by "..." --reason "..." [--evidence "..."]
  metrics                              Tempo de ciclo, lead time e entregas concluídas`;

const fail = (msg) => { throw new Error(msg); };
const list = (v, sep = ';') => (v ? v.split(sep).map((s) => s.trim()).filter(Boolean) : []);
const need = (opts, ...keys) => keys.forEach((k) => opts[k] || fail(`Falta --${k}.`));
const nextId = (prefix, items) =>
  `${prefix}-${String(Math.max(0, ...items.map((i) => Number(i.id.split('-')[1]))) + 1).padStart(4, '0')}`;
const agents = () => readdirSync(join(root, '.claude/agents')).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3));
const doc = (path) => frontmatter(readFileSync(join(root, path), 'utf8'));
const units = () => readdirSync(join(root, 'specs/units'), { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name.startsWith('UNIT-')).map((d) => d.name).sort();

function requiredDocsMissing() {
  const { depth } = readJson(root, PROJECT);
  if (!depth) return ['classificação do projeto (rode `classify`)'];
  const paths = readJson(root, 'governance/policies.json').required_docs[depth].map((d) => `docs/${d}.md`);
  return [...paths, 'reports/inception-report.md']
    .filter((p) => !existsSync(join(root, p)) || !['IN_REVIEW', 'COMPLETED'].includes(doc(p)?.status));
}

/** Confere a Definition of Done: tudo marcado, com evidência em cada item. */
function unitGaps(id) {
  const text = readFileSync(join(root, 'specs/units', id, 'unit.md'), 'utf8');
  const dod = /## Definition of Done\r?\n([\s\S]*?)(?=\r?\n## |$)/.exec(text)?.[1] ?? '';
  const items = dod.split(/\r?\n/).filter((l) => /^- \[[ xX]\]/.test(l));
  if (items.length < 10) return ['a Definition of Done não tem os 10 itens'];
  return items
    .filter((l) => !/^- \[[xX]\]/.test(l) || !/Evidência:\s*\S/.test(l))
    .map((l) => `item sem conclusão ou evidência: ${l.replace(/^- \[.\]\s*/, '').split('. Evidência')[0]}`);
}

const commands = {
  help: () => console.log(HELP),

  classify(_, o) {
    const scores = Object.fromEntries(CRITERIA.map((c) => {
      const n = Number(o[c]);
      return [c, [1, 2, 3].includes(n) ? n : fail(`--${c} precisa ser 1 (baixo), 2 (médio) ou 3 (alto).`)];
    }));
    const depth = { 1: 'LOW', 2: 'MEDIUM', 3: 'HIGH' }[Math.max(...Object.values(scores))];
    const project = readJson(root, PROJECT);
    writeJson(root, PROJECT, { name: o.name ?? project.name, depth, classification: scores });
    appendAudit(root, { type: 'CLASSIFICATION', decision: `Profundidade ${depth}`, by: o.by ?? 'orchestrator', reason: JSON.stringify(scores) });
    console.log(`Profundidade ${depth}: vale a nota mais alta entre os critérios.`);
  },

  'activity:new'(_, o) {
    need(o, 'phase', 'agent', 'objective', 'criteria');
    PHASES.includes(o.phase) || fail(`Fase inválida. Use ${PHASES.join(', ')}.`);
    agents().includes(o.agent) || fail(`Agente desconhecido: ${o.agent}.`);
    const data = readJson(root, ACTIVITIES);
    const depends = list(o.depends, ',');
    depends.forEach((d) => data.activities.some((a) => a.id === d) || fail(`Dependência inexistente: ${d}.`));
    if (o.unit && !units().includes(o.unit)) fail(`Unit inexistente: ${o.unit}.`);
    const activity = {
      id: nextId('ACT', data.activities), phase: o.phase, unit: o.unit ?? null, agent: o.agent, objective: o.objective,
      depends_on: depends, inputs: list(o.inputs), outputs: list(o.outputs), completion_criteria: list(o.criteria),
      evidence: [], status: 'NOT_STARTED', requires_human_approval: Boolean(o.approval),
      created_at: new Date().toISOString(), started_at: null, completed_at: null,
    };
    data.activities.push(activity);
    writeJson(root, ACTIVITIES, data);
    console.log(activity.id);
  },

  'activity:set'([id, status], o) {
    STATUSES.includes(status) || fail(`Status inválido. Use ${STATUSES.join(', ')}.`);
    const data = readJson(root, ACTIVITIES);
    const a = data.activities.find((x) => x.id === id) ?? fail(`Atividade inexistente: ${id}.`);
    if (o.evidence) a.evidence.push(o.evidence);
    if (['IN_PROGRESS', 'IN_REVIEW', 'COMPLETED'].includes(status)) {
      const open = a.depends_on.filter((d) => data.activities.find((x) => x.id === d)?.status !== 'COMPLETED');
      if (open.length) fail(`${id} depende de atividades não concluídas: ${open.join(', ')}.`);
      if (a.phase === 'CONSTRUCTION' && !gateOpen(root, 'GATE-1')) fail('A Construction só começa com o GATE-1 aprovado.');
    }
    if (status === 'COMPLETED') {
      if (!a.evidence.length) fail('Uma atividade só é concluída com evidência (--evidence).');
      if (a.requires_human_approval && !gateOpen(root, 'GATE-2', a.unit ?? a.id)) {
        fail(`${id} exige aprovação humana: peça GATE-2 com --ref ${a.unit ?? a.id}.`);
      }
      a.completed_at = new Date().toISOString();
    }
    if (status === 'IN_PROGRESS') a.started_at ??= new Date().toISOString();
    a.status = status;
    writeJson(root, ACTIVITIES, data);
    appendAudit(root, { type: 'ACTIVITY', decision: `${id} ${status}`, by: a.agent, reason: a.objective, evidence: o.evidence ?? null });
    console.log(`${id}: ${status}`);
  },

  'unit:new'([id], o) {
    need(o, 'name');
    /^UNIT-\d{3}$/.test(id ?? '') || fail('Use um identificador no formato UNIT-001.');
    const dir = join(root, 'specs/units', id);
    if (existsSync(dir)) fail(`${id} já existe.`);
    cpSync(join(root, 'specs/units/_template'), dir, { recursive: true });
    const file = join(dir, 'unit.md');
    writeFileSync(file, readFileSync(file, 'utf8').replaceAll('UNIT-000', id).replaceAll('Nome da Unit', o.name));
    console.log(`specs/units/${id}/unit.md`);
  },

  'gate:request'([gate], o) {
    GATES.includes(gate) || fail(`Gate inválido. Use ${GATES.join(', ')}.`);
    need(o, 'ref', 'subject', 'by');
    if (gate === 'GATE-1') {
      const missing = requiredDocsMissing();
      if (missing.length) fail(`A Inception não está pronta para aprovação. Falta:\n- ${missing.join('\n- ')}`);
    }
    if (gate === 'GATE-3' && !gateOpen(root, 'GATE-1')) fail('O GATE-3 exige o GATE-1 aprovado.');
    const data = readJson(root, APPROVALS);
    const request = {
      id: nextId('APR', data.requests), gate, ref: o.ref, subject: o.subject, requested_by: o.by,
      requested_at: new Date().toISOString(), decision: null, decided_by: null, decided_at: null, reason: null,
    };
    data.requests.push(request);
    writeJson(root, APPROVALS, data);
    appendAudit(root, { type: 'APPROVAL_REQUEST', decision: `${request.id} ${gate} ${o.ref}`, by: o.by, reason: o.subject });
    console.log(`${request.id}: aguardando decisão humana.`);
  },

  'gate:approve': (args, o) => decide(args, o, 'APPROVED'),
  'gate:reject': (args, o) => decide(args, o, 'REJECTED'),

  log(_, o) {
    need(o, 'type', 'decision', 'by', 'reason');
    ['DECISION', 'SCOPE_CHANGE'].includes(o.type) || fail('Use --type DECISION ou SCOPE_CHANGE.');
    const e = appendAudit(root, { type: o.type, decision: o.decision, by: o.by, reason: o.reason, evidence: o.evidence ?? null });
    console.log(`Registro ${e.seq} gravado.`);
  },

  status() {
    const project = readJson(root, PROJECT);
    console.log(`Projeto: ${project.name ?? 'ainda não definido'} | Profundidade: ${project.depth ?? 'não classificada'}`);
    for (const gate of GATES) {
      const d = latestDecision(root, gate);
      console.log(`${gate}: ${d ? `${d.decision} em ${d.decided_at.slice(0, 10)} por ${d.decided_by} (${d.ref})` : 'sem decisão'}`);
    }
    for (const r of readJson(root, APPROVALS).requests.filter((x) => !x.decision)) {
      console.log(`AGUARDANDO VOCÊ: ${r.id} ${r.gate} ${r.ref}: ${r.subject}`);
    }
    for (const u of units()) console.log(`${u}: ${doc(`specs/units/${u}/unit.md`)?.status}`);
    const all = readJson(root, ACTIVITIES).activities;
    const open = all.filter((a) => a.status !== 'COMPLETED');
    console.log(`Atividades: ${all.length - open.length} concluídas, ${open.length} abertas`);
    for (const a of open) console.log(`  ${a.id} [${a.status}] ${a.agent}: ${a.objective}`);
  },

  metrics() {
    const done = readJson(root, ACTIVITIES).activities.filter((a) => a.completed_at);
    if (!done.length) return console.log('Ainda não há atividades concluídas para medir.');
    const hours = (from) => {
      const v = done.filter((a) => a[from]).map((a) => (new Date(a.completed_at) - new Date(a[from])) / 36e5);
      return v.length ? `${(v.reduce((s, x) => s + x, 0) / v.length).toFixed(1)} h` : 'não medido';
    };
    console.log(`Concluídas: ${done.length}\nTempo de ciclo médio: ${hours('started_at')}\nLead time médio: ${hours('created_at')}`);
  },

  validate() {
    const errors = [];
    const audit = readAudit(root);
    audit.forEach((e, i) => {
      if (e.prev !== (audit[i - 1]?.hash ?? null) || e.hash !== hashEntry(e)) errors.push(`Auditoria: o registro ${e.seq} foi alterado fora da ferramenta.`);
    });
    for (const r of readJson(root, APPROVALS).requests.filter((x) => x.decision)) {
      if (!audit.some((e) => e.type === 'APPROVAL' && e.decision === `${r.id} ${r.decision}` && e.by === r.decided_by)) {
        errors.push(`${r.id}: decisão sem registro correspondente na auditoria.`);
      }
    }
    const { activities } = readJson(root, ACTIVITIES);
    for (const a of activities) {
      if (!STATUSES.includes(a.status)) errors.push(`${a.id}: status inválido (${a.status}).`);
      if (a.status === 'COMPLETED' && !a.evidence.length) errors.push(`${a.id}: concluída sem evidência.`);
      if (!agents().includes(a.agent)) errors.push(`${a.id}: agente desconhecido (${a.agent}).`);
    }
    const docs = [
      ...readdirSync(join(root, 'docs')).filter((f) => f.endsWith('.md')).map((f) => `docs/${f}`),
      ...units().map((u) => `specs/units/${u}/unit.md`),
    ];
    for (const d of docs) if (!STATUSES.includes(doc(d)?.status)) errors.push(`${d}: status ausente ou inválido.`);
    for (const u of units()) {
      if (doc(`specs/units/${u}/unit.md`)?.status === 'COMPLETED') errors.push(...unitGaps(u).map((g) => `${u}: ${g}`));
    }
    if (!gateOpen(root, 'GATE-1')) {
      const { harness_paths } = readJson(root, 'governance/policies.json');
      let files = [];
      try {
        files = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
          .split('\n').filter(Boolean);
      } catch { console.warn('Aviso: sem git, não conferi se há implementação antes do GATE-1.'); }
      for (const f of files.filter((x) => !matchesAny(x, harness_paths))) errors.push(`${f}: implementação antes da aprovação do GATE-1.`);
    }
    if (errors.length) fail(`Governança com ${errors.length} problema(s):\n- ${errors.join('\n- ')}`);
    console.log('Governança válida.');
  },
};

function decide([id], o, decision) {
  need(o, 'by', 'reason');
  if (agents().includes(o.by)) fail('A decisão de um gate é de uma pessoa, não de um agente.');
  const data = readJson(root, APPROVALS);
  const r = data.requests.find((x) => x.id === id) ?? fail(`Pedido inexistente: ${id}.`);
  if (r.decision) fail(`${id} já foi decidido (${r.decision}).`);
  Object.assign(r, { decision, decided_by: o.by, decided_at: new Date().toISOString(), reason: o.reason });
  writeJson(root, APPROVALS, data);
  appendAudit(root, { type: 'APPROVAL', decision: `${id} ${decision}`, by: o.by, reason: o.reason, evidence: `${r.gate} ${r.ref}: ${r.subject}` });
  console.log(`${id}: ${decision} por ${o.by}.`);
}

try {
  const text = ['name', 'phase', 'agent', 'objective', 'criteria', 'unit', 'depends', 'inputs', 'outputs', 'evidence', 'ref', 'subject', 'by', 'reason', 'type', 'decision', ...CRITERIA];
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { ...Object.fromEntries(text.map((k) => [k, { type: 'string' }])), approval: { type: 'boolean' } },
  });
  const [name = 'help', ...args] = positionals;
  (Object.hasOwn(commands, name) ? commands[name] : () => fail(`Comando desconhecido: ${name}.\n\n${HELP}`))(args, values);
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
