// Run after npm run build with playwright-core and Chromium. Uses an isolated browser.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { chromium } = require('playwright-core');

(async () => {
  const { preview } = await import('vite');
  let revision = 1;
  const server = await preview({
    preview: { host: '127.0.0.1', port: 0 },
    plugins: [{
      name: 'test-worker-update',
      configurePreviewServer(server) {
        server.middlewares.use('/sw.js', (_, res) => {
          res.setHeader('Content-Type', 'application/javascript');
          res.setHeader('Cache-Control', 'no-store');
          res.end(readFileSync('dist/sw.js', 'utf8') + '\n// revision ' + revision);
        });
      },
    }],
  });
  const base = 'http://127.0.0.1:' + server.httpServer.address().port;
  let browser;
  try {
    browser = await chromium.launchPersistentContext('', { headless: !process.env.TEST_INSTALL, args: process.env.TEST_INSTALL ? ['--ozone-platform=headless'] : [], ignoreDefaultArgs: ['--disable-extensions', '--disable-default-apps'], executablePath: process.env.CHROMIUM_EXECUTABLE_PATH });
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    const cdp = await page.context().newCDPSession(page);
    await page.addInitScript(() => localStorage.setItem('patrimonio_tutorial_done', 'true'));
    await page.goto(base);
    await page.locator('main').waitFor();
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    assert.deepEqual((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors, []);
    const manifestId = base + "/";
    if (process.env.TEST_INSTALL) {
      await cdp.send("PWA.install", { manifestId, installUrlOrBundleUrl: manifestId });
      await cdp.send("PWA.uninstall", { manifestId });
      console.log("PASS PWA install and removal");
    }
    console.log('PASS Chromium installability and service worker activation');
    await page.getByText('Metas e desafios').click();
    await page.getByText('Jogar 2020').click();
    await page.getByText('Substituir e iniciar').click();
    await page.getByText(/Em andamento/).first().waitFor();
    await page.keyboard.press('f');
    const day = () => page.evaluate(() => JSON.parse(localStorage.patrimonio_save).dayIndex);
    await page.waitForFunction(() => JSON.parse(localStorage.patrimonio_save).dayIndex === 7);
    const settings = () => page.locator('aside').first().getByRole('button', {name:'Configurações'}).click();
    await settings();
    const downloading = page.waitForEvent('download');
    await page.getByText('Exportar partida').click();
    const file = await (await downloading).path();
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'detached' });
    await page.keyboard.press('n');
    assert.equal(await day(), 8);
    await settings();
    await page.locator('input[type=file]').setInputFiles(file);
    await page.getByText('Substituir partida', {exact:true}).click();
    assert.equal(await day(), 7);
    console.log('PASS challenge, download and confirmed restore');
    revision++;
    await page.evaluate(async () => {
      navigator.serviceWorker.addEventListener('controllerchange', () => { window.updated = true; });
      await (await navigator.serviceWorker.ready).update();
    });
    await page.waitForFunction(() => window.updated);
    await page.context().setOffline(true);
    for (const route of ['/market','/portfolio','/trade','/history','/achievements','/']) {
      const response = await page.goto(base + route);
      assert(response.fromServiceWorker());
      await page.locator('main').waitFor();
      assert.equal(await day(), 7);
    }
    await page.getByText(/Em andamento/).first().waitFor();
    await page.keyboard.press('n');
    await page.reload();
    await page.locator('main').waitFor();
    assert.equal(await day(), 8);
    assert.deepEqual(errors, []);
    console.log('PASS worker replacement, offline routes, offline play and reload');
  } finally {
    await browser?.close();
    server.httpServer.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
