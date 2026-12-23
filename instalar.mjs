#!/usr/bin/env node
// Configura o aidlc-workflows em um projeto e acrescenta as regras e confirmações do prompt mestre.
// Pode ser executado de novo: atualiza só o que é nosso.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const VERSION = '2.12.0';
const RELEASE = `https://github.com/awslabs/aidlc-workflows/releases/download/v${VERSION}`;
const START = '<!-- ai-dlc-factory:inicio -->';
const END = '<!-- ai-dlc-factory:fim -->';
const here = import.meta.dirname;
const project = resolve(process.argv[2] ?? '.');

const read = (path) => readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
const stop = (message) => { console.error(message); process.exit(1); };

function aidlc(...args) {
  const r = spawnSync('aidlc', args, { cwd: project, encoding: 'utf8' });
  if (r.error?.code === 'ENOENT') {
    stop(`O comando aidlc não foi encontrado. Instale a versão ${VERSION} e abra um novo terminal:
  Mac ou Linux:  curl -fsSL ${RELEASE}/install.sh | sh
  Windows:       irm ${RELEASE}/install.ps1 | iex`);
  }
  if (r.status !== 0) stop(`"aidlc ${args.join(' ')}" falhou:\n${r.stdout ?? ''}${r.stderr ?? r.error?.message ?? ''}`);
  return r.stdout;
}

/** Separa um Markdown em seções de nível 2: { título: conteúdo }. */
const sections = (text) => Object.fromEntries(
  text.split(/^## /m).slice(1).map((s) => [s.slice(0, s.indexOf('\n')).trim(), s.slice(s.indexOf('\n') + 1).trim()]),
);

function applyRules(org, rules) {
  const clean = org.replace(new RegExp(`\\n*${START}[\\s\\S]*?${END}\\n*`, 'g'), '\n\n');
  return Object.entries(sections(rules)).reduce((text, [title, body]) => {
    const block = `## ${title}\n\n${START}\n${body}\n${END}\n`;
    const heading = new RegExp(`^## ${title}[ \\t]*\\n+`, 'm');
    return heading.test(text) ? text.replace(heading, () => `${block}\n`) : `${text.trimEnd()}\n\n${block}`;
  }, clean);
}

if (!existsSync(project) || !statSync(project).isDirectory()) stop(`Pasta não encontrada: ${project}`);
if (project === resolve(here)) stop('Informe a pasta do seu projeto: node instalar.mjs ../meu-projeto');
if (!existsSync(join(project, '.git'))) stop(`${project} não é um repositório Git. Rode "git init" nele primeiro.`);

const installed = /aidlc (\d+\.\d+\.\d+\S*)/.exec(aidlc('--version'))?.[1];
if (installed !== VERSION) stop(`Este complemento foi testado com o aidlc ${VERSION}, e o instalado é ${installed}. Rode "aidlc use ${VERSION}".`);

aidlc('config', '--harness', 'claude', '--yes');

const orgPath = join(project, 'aidlc/spaces/default/memory/org.md');
writeFileSync(orgPath, applyRules(read(orgPath), read(join(here, 'complemento/regras.md'))));

const settingsPath = join(project, '.claude/settings.json');
const settings = JSON.parse(read(settingsPath));
const { env, confirmar } = JSON.parse(read(join(here, 'complemento/configuracao.json')));
const ask = confirmar.flatMap((command) => [`Bash(${command})`, `PowerShell(${command})`]);
settings.env = { ...settings.env, ...env };
settings.permissions = { ...settings.permissions, ask: [...new Set([...(settings.permissions?.ask ?? []), ...ask])] };
writeFileSync(settingsPath, `${JSON.stringify(settings, null, 2)}\n`);

console.log(`Pronto: aidlc ${VERSION} configurado em ${project}, com as regras do prompt mestre.
Próximos passos:
  1. Abra a pasta com o comando "claude" e aceite confiar nela.
  2. Escreva: /aidlc e descreva o que você quer construir.`);
