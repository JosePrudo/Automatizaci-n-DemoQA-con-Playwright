# Automatización DemoQA – Practice Form (Playwright + POM)

Suite E2E de [Student Registration Form](https://demoqa.com/automation-practice-form) con Playwright Test (TypeScript) y patrón Page Object Model.

## Estructura

| Ruta | Contenido |
|---|---|
| `pages/` | Page Objects: `BasePage` (navegación, bloqueo de anuncios, evidencias, resaltado), `PracticeFormPage`, `ConfirmationModal` |
| `utils/fixtures.ts` | Fixture `formPage` que inyecta el Page Object ya abierto en cada test |
| `data/` | Datos de prueba (`students.ts`) e imagen para la carga de archivo |
| `tests/practice-form.spec.ts` | 14 escenarios (17 ejecuciones; TC09 es parametrizado por estado) |
| `scripts/` | Generador del informe ejecutivo PDF (`ResultsRepository`, `ExecutivePdfReport`, `catalog`) |
| `Informe-Ejecutivo-Pruebas-DemoQA.pdf` | Informe ejecutivo de la última ejecución |
| `evidencias/<caso>/` | Capturas por paso |
| `videos/` | Video de cada caso (`<ID>-<ESTADO>.webm`) |
| `reportes/` | Reporte HTML de Playwright, `resultados.json`, `junit.xml` |
| `test-results/` | Artefactos crudos de Playwright (videos, capturas finales, `trace.zip` de fallos) |

## Uso

```powershell
npm install
npx playwright install chromium   # tras proxy corporativo: $env:NODE_OPTIONS="--use-system-ca"
npm run test:all                  # limpia, ejecuta y genera el PDF
npm run report:html               # abre el reporte HTML
```

Las pruebas esperan **1,2 s entre cada paso** (`launchOptions.slowMo` en `playwright.config.ts`). Para cambiar la pausa: `$env:STEP_DELAY_MS=500; npm run test:all` (`0` la desactiva).

## Defectos encontrados en la última ejecución

- **DEF-01 (TC12)** – Las etiquetas *Subjects*, *Hobbies* y *Picture* comparten `id="subjects-label"`.
- **DEF-02 (TC13)** – El botón **Close** del modal de confirmación no lo cierra (solo funciona con Escape).
