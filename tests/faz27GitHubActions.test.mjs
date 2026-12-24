import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const PROJE_KOKU = process.cwd();

test('Faz 27 (1/2): GitHub Pages deploy workflow tetikleyici, izin ve is akisi adimlarini dogru icerir', () => {
  const workflowYolu = path.join(PROJE_KOKU, '.github/workflows/deploy.yml');
  assert.equal(fs.existsSync(workflowYolu), true);
  const yml = fs.readFileSync(workflowYolu, 'utf8');

  assert.ok(yml.includes('push:'));
  assert.ok(yml.includes('- main'));
  assert.ok(yml.includes('workflow_dispatch:'));
  assert.ok(yml.includes('contents: read'));
  assert.ok(yml.includes('pages: write'));
  assert.ok(yml.includes('id-token: write'));
  assert.ok(yml.includes("node-version: '24'"));
  assert.ok(yml.includes('npm ci'));
  assert.ok(yml.includes('npm test'));
  assert.ok(yml.includes('npm run build'));
  assert.ok(yml.includes('needs: build'));
  assert.ok(yml.includes('actions/configure-pages@v5'));
  assert.ok(yml.includes('actions/upload-pages-artifact@v4'));
  assert.ok(yml.includes('actions/deploy-pages@v4'));
  assert.ok(yml.includes('name: github-pages'));
});

test('Faz 27 (2/2): Workflow secret dogrulamasini degerleri yazdirmadan yapar ve dist/404.html ile taban yolunu kontrol eder', () => {
  const yml = fs.readFileSync(
    path.join(PROJE_KOKU, '.github/workflows/deploy.yml'),
    'utf8'
  );

  assert.ok(yml.includes('${{ secrets.VITE_SUPABASE_URL }}'));
  assert.ok(yml.includes('${{ secrets.VITE_SUPABASE_PUBLISHABLE_KEY }}'));
  assert.ok(yml.includes('Missing required GitHub Secret: VITE_SUPABASE_URL'));
  assert.ok(
    yml.includes('Missing required GitHub Secret: VITE_SUPABASE_PUBLISHABLE_KEY')
  );
  assert.ok(yml.includes('set +x'));
  assert.ok(yml.includes('test -f dist/index.html'));
  assert.ok(yml.includes('test -f dist/404.html'));
  assert.ok(yml.includes("'/dijital-hediye-platformu/'"));

  // Gizli degisken degerini terminale basabilecek echo/print kullanilmamali
  assert.equal(/echo\s+.*\$(\{?VITE_SUPABASE_)/.test(yml), false);
});
