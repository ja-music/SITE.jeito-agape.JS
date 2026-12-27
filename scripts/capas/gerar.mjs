#!/usr/bin/env node
/**
 * Gera as capas ilustradas do blog (arte.html → assets/blog/capa-<arte>.jpg 1920×1080 e -og.jpg 1200×630).
 * Usa o Playwright já instalado no LOPS (scripts/ui-screenshots); o site não ganha dependência.
 * Uso, da raiz do SITE:  node scripts/capas/gerar.mjs   (depois: npm run images)
 */
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const RAIZ = process.cwd();
const require = createRequire(path.resolve(RAIZ, '../JAM.jeito-agape.LOPS/scripts/ui-screenshots/package.json'));
const { chromium } = require('playwright');

const ARTES = ['eac', 'programacao-da-festa', 'cantos-da-quaresma', 'pastoral-da-musica', 'semana-santa'];
const FORMATOS = { '': { width: 1920, height: 1080 }, '-og': { width: 1200, height: 630 } };
const base = pathToFileURL(path.join(RAIZ, 'scripts/capas/arte.html')).href;

const navegador = await chromium.launch();
await Promise.all(Object.entries(FORMATOS).flatMap(([sufixo, viewport]) => ARTES.map(async (arte) => {
  const pagina = await navegador.newPage({ viewport });
  await pagina.goto(`${base}?arte=${arte}`);
  const saida = `assets/blog/capa-${arte}${sufixo}.jpg`;
  await pagina.screenshot({ path: saida, type: 'jpeg', quality: 86 });
  console.log(saida);
})));
await navegador.close();
