#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '../..');
const run = (cmd) => {
  const r = spawnSync(process.execPath, [resolve(root, 'tools/aidlc.mjs'), cmd], { cwd: root, encoding: 'utf8' });
  return (r.stdout + r.stderr).trim();
};
console.log(`Você é o orquestrador do AI-DLC. Antes de agir, leia .claude/agents/orchestrator.md e siga-o.

Situação atual do projeto:
${run('status')}
${run('validate')}`);
