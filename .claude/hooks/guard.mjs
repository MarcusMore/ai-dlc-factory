#!/usr/bin/env node
// Aplica os gates antes de cada escrita ou comando. Falha fechada: um erro aqui bloqueia a ação.
import { realpathSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { gateOpen, matchesAny, readJson } from '../../tools/lib.mjs';

const root = realpathSync(resolve(import.meta.dirname, '../..'));

function answer(permissionDecision, permissionDecisionReason) {
  console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision, permissionDecisionReason } }));
  process.exit(0);
}

/** Resolve links simbólicos mesmo quando o arquivo ainda não existe. */
function real(path) {
  try { return realpathSync(path); } catch {
    const parent = dirname(path);
    return parent === path ? path : join(real(parent), basename(path));
  }
}

try {
  let raw = '';
  for await (const chunk of process.stdin) raw += chunk;
  const { tool_name: tool, tool_input: input, cwd, agent_type: agent } = JSON.parse(raw);
  const policies = readJson(root, 'governance/policies.json');

  if (tool === 'Bash' || tool === 'PowerShell') {
    const command = input.command ?? '';
    const hits = (patterns) => patterns.some((p) => new RegExp(p, 'i').test(command));

    if (/gate:(approve|reject)/.test(command)) answer('ask', 'Decisão de gate: confirme somente se a decisão é sua.');
    if (/approvals\.json|audit-log\.jsonl/.test(command) && /(>|\btee\b|\bsed\b.*-i|\b(mv|cp|rm|truncate|node|python3?|perl|ruby)\b|git\s+(checkout|restore))/.test(command)) {
      answer('deny', 'Aprovações e auditoria só mudam pelos comandos de tools/aidlc.mjs.');
    }
    if (hits(policies.production_commands)) {
      if (!gateOpen(root, 'GATE-3')) answer('deny', 'Produção exige o GATE-3 aprovado. Peça com `gate:request GATE-3 --ref <versão>`.');
      answer('ask', 'Ação em produção: confirme a versão e o plano de rollback.');
    }
    if (hits(policies.destructive_commands)) answer('ask', 'Ação destrutiva ou irreversível: exige autorização humana.');
    process.exit(0);
  }

  const target = input.file_path ?? input.notebook_path;
  if (!target) process.exit(0);
  const path = relative(root, real(resolve(cwd ?? root, target))).split(sep).join('/');
  if (path.startsWith('../')) process.exit(0); // fora do repositório valem as permissões normais

  if (policies.cli_only_files.includes(path)) answer('deny', 'Aprovações e auditoria só mudam pelos comandos de tools/aidlc.mjs.');
  if (!matchesAny(path, policies.harness_paths) && !gateOpen(root, 'GATE-1')) {
    answer('deny', `GATE-1 ainda não foi aprovado, então "${path}" não pode ser escrito. Conclua a Inception e peça a aprovação.`);
  }
  const scope = policies.write_scopes[agent];
  if (scope && !matchesAny(path, scope)) answer('deny', `O papel ${agent} não escreve em "${path}". Devolva a mudança ao orquestrador.`);
} catch (e) {
  console.error(`Verificação de gates falhou, ação bloqueada: ${e.message}`);
  process.exit(2);
}
