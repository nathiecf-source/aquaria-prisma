// Guard pós-build: garante que dist/assets tem um entry JS real (>100 kB).
// Protege contra o bundle sair incompleto (ex.: entry tree-shaken por erro
// de edição) — o app nativo abriria em tela branca sem nenhum erro visível.
// Uso: node scripts/verify-bundle.mjs  (ou npm run verify:bundle)
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const assetsDir = 'dist/assets';
const MIN_ENTRY_BYTES = 100 * 1024;

let entries;
try {
  entries = readdirSync(assetsDir).filter((f) => /^index-.*\.js$/.test(f));
} catch {
  console.error(`[verify-bundle] Pasta não encontrada: ${assetsDir}. Rode npm run build antes.`);
  process.exit(1);
}

const big = entries.filter((f) => statSync(join(assetsDir, f)).size > MIN_ENTRY_BYTES);
if (big.length === 0) {
  console.error(
    `[verify-bundle] FALHA: nenhum entry JS >100kB em ${assetsDir} ` +
    `(encontrados: ${entries.join(', ') || 'nenhum'}). Bundle provavelmente incompleto — NÃO sincronizar.`
  );
  process.exit(1);
}
console.log(`[verify-bundle] OK: entry real presente (${big.join(', ')})`);
