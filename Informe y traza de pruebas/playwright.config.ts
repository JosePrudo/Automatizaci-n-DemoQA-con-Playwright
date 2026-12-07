import { defineConfig, devices } from '@playwright/test';

/** Pausa entre cada paso (acción del navegador) de las pruebas. Se puede sobrescribir con STEP_DELAY_MS. */
export const STEP_DELAY_MS = Number(process.env.STEP_DELAY_MS ?? 1200);

export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  timeout: 300_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 2,
  retries: 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reportes/html', open: 'never' }],
    ['json', { outputFile: 'reportes/resultados.json' }],
    ['junit', { outputFile: 'reportes/junit.xml' }],
  ],
  use: {
    baseURL: 'https://demoqa.com',
    viewport: { width: 1366, height: 900 },
    screenshot: 'on',
    video: { mode: 'on', size: { width: 1366, height: 900 } },
    trace: 'retain-on-failure',
    actionTimeout: 15_000,
    navigationTimeout: 60_000,
    locale: 'es-CO',
    launchOptions: { slowMo: STEP_DELAY_MS },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 900 } } }],
});
