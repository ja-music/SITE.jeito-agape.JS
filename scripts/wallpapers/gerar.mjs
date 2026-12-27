#!/usr/bin/env node
/**
 * Gera os papéis de parede das canções (arte.html → assets/wallpapers/{smartphone,pc}/<canção>.jpg).
 * Usa o Playwright já instalado no LOPS (scripts/ui-screenshots); o site não ganha dependência.
 * Uso, da raiz do SITE:  node scripts/wallpapers/gerar.mjs
 */
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const RAIZ = process.cwd();
const require = createRequire(path.resolve(RAIZ, '../JAM.jeito-agape.LOPS/scripts/ui-screenshots/package.json'));
const { chromium } = require('playwright');

const ARTES = ['confiar', 'alianca', 'infinito-amor', 'lugares-altos'];
const FORMATOS = { smartphone: { width: 1080, height: 1920 }, pc: { width: 2560, height: 1440 } };
const TIPOS = { '.html': 'text/html', '.png': 'image/png', '.woff2': 'font/woff2' };

// http e não file://: a máscara do coração e a fonte são barradas em file://
const servidor = createServer(async (req, res) => {
  try {
    const arq = path.join(RAIZ, path.normalize(new URL(req.url, 'http://x').pathname));
    const corpo = await readFile(arq);
    res.writeHead(200, { 'content-type': TIPOS[path.extname(arq)] || 'application/octet-stream' }).end(corpo);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${servidor.address().port}/scripts/wallpapers/arte.html`;

const navegador = await chromium.launch();
await Promise.all(Object.entries(FORMATOS).flatMap(([formato, viewport]) => ARTES.map(async (arte) => {
  const pagina = await navegador.newPage({ viewport });
  await pagina.goto(`${base}?arte=${arte}&formato=${formato}`, { waitUntil: 'networkidle' });
  await pagina.evaluate(() => document.fonts.ready);
  const saida = `assets/wallpapers/${formato}/${arte}.jpg`;
  await pagina.screenshot({ path: saida, type: 'jpeg', quality: 90 });
  console.log(saida);
})));
await navegador.close();
servidor.close();
