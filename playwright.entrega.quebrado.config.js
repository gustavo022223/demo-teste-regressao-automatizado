const base = require('./playwright.quebrado.config.js');

// Mesma configuracao de `playwright.quebrado.config.js`, mas grava VIDEO e SCREENSHOT de todos os testes
// (para os prints e videos da entrega do trabalho).
module.exports = {
  ...base,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report-entrega-quebrado' }]],
  outputDir: 'test-results-entrega-quebrado',
  use: { ...base.use, video: 'on', screenshot: 'on' }
};
