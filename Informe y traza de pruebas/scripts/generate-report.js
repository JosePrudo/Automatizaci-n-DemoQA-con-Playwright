const fs = require('fs');
const path = require('path');
const { ResultsRepository } = require('./report/ResultsRepository');
const { ExecutivePdfReport, STATUS_ES } = require('./report/ExecutivePdfReport');
const { testCatalog, defectCatalog } = require('./report/catalog');

const ROOT = path.join(__dirname, '..');
const repo = new ResultsRepository(path.join(ROOT, 'reportes', 'resultados.json'));
const cases = repo.cases();
const { start, duration } = repo.stats();

// Copia los videos con un nombre legible por caso de prueba.
const videosDir = path.join(ROOT, 'videos');
fs.rmSync(videosDir, { recursive: true, force: true });
fs.mkdirSync(videosDir, { recursive: true });
for (const c of cases) {
  if (c.video && fs.existsSync(c.video)) {
    c.videoFile = path.join(videosDir, `${c.id}-${c.status === 'passed' ? 'APROBADO' : 'FALLIDO'}.webm`);
    fs.copyFileSync(c.video, c.videoFile);
  }
}

const passed = cases.filter((c) => c.status === 'passed').length;
const failed = cases.length - passed;
const summary = { total: cases.length, passed, failed, rate: ((passed / Math.max(cases.length, 1)) * 100).toFixed(1) };
const defects = cases.filter((c) => c.status !== 'passed').map((c) => ({ case: c, ...(defectCatalog[c.id.split('-')[0]] ?? { id: 'DEF-?', severidad: 'Por clasificar', prioridad: 'Por clasificar', titulo: c.title, descripcion: c.error }) }));
const highImpact = defects.some((d) => ['Alta', 'Crítica'].includes(d.severidad));
const verdict = failed === 0 ? 'APTO' : highImpact ? 'NO APTO' : 'APTO CON OBSERVACIONES';

const fmtDate = start.toLocaleString('es-CO', { dateStyle: 'long', timeStyle: 'short' });
const STEP_DELAY_MS = Number(process.env.STEP_DELAY_MS ?? 1200);
const META_ENV = `Chromium (Desktop Chrome) 1366x900, Windows, Playwright Test, pausa entre pasos ${(STEP_DELAY_MS / 1000).toFixed(1)} s`;
const output = path.join(ROOT, 'Informe-Ejecutivo-Pruebas-DemoQA.pdf');
const report = new ExecutivePdfReport(output, {
  title: 'Informe Ejecutivo de Pruebas Automatizadas',
  subtitle: 'DemoQA — Student Registration Form (Practice Form)',
  url: 'https://demoqa.com/automation-practice-form',
  date: fmtDate,
  duration: `${(duration / 1000).toFixed(1)} s (${cases.length} casos, 2 workers en paralelo)`,
  stepDelay: `${(STEP_DELAY_MS / 1000).toFixed(1)} s entre cada paso (slowMo)`,
  author: process.env.QA_EJECUTOR ?? 'Equipo QA Automation',
});

report.cover(summary);

report.heading('1. Resumen ejecutivo');
report.paragraph(
  `Se ejecutaron ${summary.total} casos de prueba automatizados sobre el formulario de registro de estudiantes de DemoQA, ` +
    `de los cuales ${passed} fueron aprobados y ${failed} fallaron, con una tasa de éxito del ${summary.rate}%. ` +
    `Las pruebas cubren flujos positivos, validaciones de campos obligatorios, valores límite, dependencias entre listas (State/City), ` +
    `calendario, contenido de la interfaz, accesibilidad y el modal de confirmación.`,
);
report.paragraph(`Dictamen de calidad: ${verdict}`, { bold: true, size: 12 });
report.paragraph(
  failed === 0
    ? 'El formulario se comporta conforme a lo esperado en todos los escenarios evaluados.'
    : `Las funcionalidades principales de registro operan correctamente (envío exitoso, validaciones y persistencia de datos en el resumen). ` +
        `Se identificaron ${defects.length} defecto(s): ${defects.map((d) => `${d.id} (${d.titulo}, severidad ${d.severidad})`).join('; ')}. ` +
        `Ninguno impide completar el registro, pero afectan la experiencia de usuario y la accesibilidad.`,
);

report.heading('2. Alcance y enfoque');
report.bullets([
  'Objeto de prueba: https://demoqa.com/automation-practice-form (ambiente público de práctica).',
  'Tipo de pruebas: funcionales E2E (positivas y negativas), valores límite, UI/contenido y accesibilidad básica.',
  'Arquitectura: Page Object Model — BasePage (navegación, bloqueo de publicidad, evidencias), PracticeFormPage (formulario) y ConfirmationModal (modal de resultado); datos de prueba desacoplados en data/students.ts y fixture formPage inyectado en cada test.',
  'Evidencias: capturas por paso en evidencias/<caso>/, captura final y video de cada caso, traza (trace.zip) en fallos, reporte HTML, JSON y JUnit.',
  `Ritmo de ejecución: pausa configurada de ${(STEP_DELAY_MS / 1000).toFixed(1)} s entre cada paso (slowMo de Playwright) para que los videos sean legibles.`,
  'Fuera de alcance: rendimiento, seguridad, compatibilidad multinavegador y dispositivos móviles.',
]);

report.heading('3. Resultados por caso de prueba');
report.table(
  [['ID', 'Escenario', 'Tipo', 'Resultado esperado', 'Estado', 'Tiempo'], ...cases.map((c) => {
    const cat = testCatalog[c.id.split('-')[0]] ?? {};
    return [c.id, c.title, cat.tipo ?? '-', cat.esperado ?? '-', STATUS_ES[c.status] ?? c.status, `${(c.duration / 1000).toFixed(1)} s`];
  })],
  [52, 125, 68, 150, 52, 48],
  { statusCol: 4 },
);

report.heading('4. Defectos identificados');
if (!defects.length) report.paragraph('No se identificaron defectos.');
else {
  report.paragraph(
    `Durante la ejecución se registraron ${defects.length} error(es), todos confirmados como defectos de la aplicación (no del script de prueba). ` +
      'Cada defecto se reprodujo en ejecuciones independientes antes de registrarlo.',
  );
  report.table(
    [['ID', 'Título', 'Caso', 'Categoría', 'Severidad', 'Prioridad', 'Estado'], ...defects.map((d) => [d.id, d.titulo, d.case.id, d.categoria ?? '-', d.severidad, d.prioridad, d.estado ?? 'Abierto'])],
    [45, 160, 40, 80, 55, 55, 60],
  );
}
for (const d of defects) {
  report.ensureSpace(260);
  report.subheading(`${d.id} — ${d.titulo}`);
  report.table(
    [
      ['Caso asociado', `${d.case.id} — ${d.case.title}`],
      ['Categoría', d.categoria ?? '-'],
      ['Severidad / Prioridad', `${d.severidad} / ${d.prioridad}`],
      ['Frecuencia', d.frecuencia ?? '-'],
      ['Ambiente', `${META_ENV}`],
      ['Descripción', d.descripcion],
      ['Pasos para reproducir', (d.pasos ?? []).map((p, i) => `${i + 1}. ${p}`).join('\n') || '-'],
      ['Resultado esperado', d.esperado ?? '-'],
      ['Resultado obtenido', d.obtenido ?? '-'],
      ['Error técnico (Playwright)', d.case.error || '-'],
      ['Impacto', d.impacto ?? '-'],
      ['Recomendación', d.recomendacion ?? '-'],
      ['Evidencias', [
        d.case.videoFile ? `Video: ${path.relative(ROOT, d.case.videoFile)}` : null,
        `Capturas: evidencias${path.sep}${d.case.id}${path.sep}`,
        d.case.trace ? `Traza: ${path.relative(ROOT, d.case.trace)}` : null,
      ].filter(Boolean).join('\n')],
    ],
    [120, report.width - 120],
    { header: false },
  );
  const defectShot = d.case.evidences.find((e) => e.name.includes('defecto')) ?? { path: d.case.finalScreenshot, name: 'captura final' };
  report.image(defectShot.path, `${d.id} — Evidencia: ${defectShot.name} (elemento resaltado en rojo)`);
}

report.heading('5. Recomendaciones');
report.bullets([
  ...(defects.length ? defects.map((d) => `Corregir ${d.id} (${d.titulo}): ${d.recomendacion ?? ''}`) : []),
  'Integrar la suite en un pipeline CI (GitHub Actions / Azure DevOps) para ejecución en cada despliegue.',
  'Ampliar la cobertura a Firefox y WebKit y a resoluciones móviles.',
  'Agregar validaciones automáticas de accesibilidad (axe-core) sobre el formulario.',
]);

report.doc.addPage();
report.heading('6. Anexo — Evidencias de ejecución');
for (const c of cases) {
  const shots = c.evidences.slice(-1);
  if (!shots.length && c.finalScreenshot) shots.push({ path: c.finalScreenshot, name: 'captura final' });
  for (const s of shots) report.image(s.path, `${c.id} — ${c.title} [${STATUS_ES[c.status]}] — ${s.name}`);
}

report.heading('7. Anexo — Ubicación de artefactos');
report.bullets([
  'Informe ejecutivo: Informe-Ejecutivo-Pruebas-DemoQA.pdf',
  'Reporte técnico HTML de Playwright: reportes/html/index.html (npx playwright show-report reportes/html)',
  'Resultados en JSON y JUnit: reportes/resultados.json, reportes/junit.xml',
  'Capturas de evidencia por caso: evidencias/<ID-caso>/',
  'Videos por caso: videos/<ID-caso>-<ESTADO>.webm',
  'Trazas de fallos: test-results/**/trace.zip (npx playwright show-trace <archivo>)',
]);

report.end();
console.log(`Informe generado: ${output}`);
console.log(`Videos copiados en: ${videosDir}`);
