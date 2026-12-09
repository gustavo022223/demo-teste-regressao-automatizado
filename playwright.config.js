const { defineConfig } = require('@playwright/test');

// Roda os testes contra o backend CORRETO (server.js, porta 3000)
module.exports = defineConfig({
  testDir: './tests',
  workers: process.env.CI ? 2 : undefined, // runner do GitHub tem 2 núcleos
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:3000',
    video: 'retain-on-failure',      // use `npm run test:entrega` para gravar tudo
    screenshot: 'only-on-failure',
    headless: true                   // mude para false para ver o navegador abrindo
  },
  webServer: {
    command: 'node server.js',
    url: 'http://localhost:3000',
    reuseExistingServer: false
  }
});
