import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const STATUSES = ['NOT_STARTED', 'IN_PROGRESS', 'BLOCKED', 'AWAITING_APPROVAL', 'IN_REVIEW', 'COMPLETED', 'FAILED'];
export const PHASES = ['INCEPTION', 'CONSTRUCTION', 'OPERATIONS'];
export const GATES = ['GATE-1', 'GATE-2', 'GATE-3'];

export const readJson = (root, file) => JSON.parse(readFileSync(join(root, file), 'utf8'));
export const writeJson = (root, file, data) => writeFileSync(join(root, file), JSON.stringify(data, null, 2) + '\n');

/** Glob simples: `**` atravessa pastas, `*` fica em um segmento. */
export function globToRegExp(glob) {
  const body = glob
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*\*\//g, '\u0001')
    .replace(/\*\*/g, '\u0002')
    .replace(/\*/g, '[^/]*')
    .replace(/\u0001/g, '(?:.*/)?')
    .replace(/\u0002/g, '.*');
  return new RegExp(`^${body}$`);
}
export const matchesAny = (path, globs) => globs.some((g) => globToRegExp(g).test(path));

/** A última decisão humana registrada para o gate é a que vale. */
export function latestDecision(root, gate, ref) {
  const decided = readJson(root, 'governance/approvals.json').requests
    .filter((r) => r.gate === gate && r.decision && (ref === undefined || r.ref === ref))
    .sort((a, b) => a.decided_at.localeCompare(b.decided_at));
  return decided.at(-1) ?? null;
}
export const gateOpen = (root, gate, ref) => latestDecision(root, gate, ref)?.decision === 'APPROVED';

const AUDIT = 'governance/audit-log.jsonl';
export const hashEntry = ({ hash, ...entry }) => createHash('sha256').update(JSON.stringify(entry)).digest('hex');

export function readAudit(root) {
  const file = join(root, AUDIT);
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8').split('\n').filter(Boolean).map((line) => JSON.parse(line));
}

/** Cada linha guarda o hash da anterior, então uma edição manual quebra a sequência. */
export function appendAudit(root, entry) {
  const log = readAudit(root);
  const full = { seq: log.length + 1, date: new Date().toISOString(), ...entry, prev: log.at(-1)?.hash ?? null };
  full.hash = hashEntry(full);
  writeFileSync(join(root, AUDIT), [...log, full].map((e) => JSON.stringify(e)).join('\n') + '\n');
  return full;
}

export function frontmatter(text) {
  const block = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1];
  if (!block) return null;
  return Object.fromEntries(
    block.split(/\r?\n/).map((l) => /^([\w-]+):\s*(.*)$/.exec(l)).filter(Boolean).map((m) => [m[1], m[2].trim()]),
  );
}
