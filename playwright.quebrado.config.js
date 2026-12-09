const { defineConfig } = require('@playwright/test');

// Roda os MESMOS testes contra o backend com regressao (server.quebrado.js, porta 3001)
module.exports = defineConfig({
  testDir: './tests',
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report-quebrado' }]],
  outputDir: 'test-results-quebrado',
  expect: { timeout: 2000 }, // falhas esperadas: nao precisa esperar 5 s em cada uma
  use: {
    baseURL: 'http://localhost:3001',
    video: 'retain-on-failure',
    screenshot: 'only-on-failure',
    headless: true
  },
  webServer: {
    command: 'node server.quebrado.js',
    url: 'http://localhost:3001',
    reuseExistingServer: false
  }
});
