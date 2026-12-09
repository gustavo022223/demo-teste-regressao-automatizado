const base = require('./playwright.config.js');

// Mesma configuracao de `playwright.config.js`, mas grava VIDEO e SCREENSHOT de todos os testes
// (para os prints e videos da entrega do trabalho).
module.exports = {
  ...base,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report-entrega' }]],
  outputDir: 'test-results-entrega',
  use: { ...base.use, video: 'on', screenshot: 'on' }
};
