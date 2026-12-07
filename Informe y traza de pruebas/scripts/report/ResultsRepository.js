const fs = require('fs');
const path = require('path');

/** Lee el reporte JSON de Playwright y lo normaliza en una lista de casos. */
class ResultsRepository {
  constructor(jsonPath) {
    this.raw = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  }

  cases() {
    const out = [];
    const walk = (suite) => {
      for (const spec of suite.specs ?? []) {
        for (const t of spec.tests) {
          const r = t.results[t.results.length - 1] ?? {};
          const [id, ...rest] = spec.title.split(' ');
          const attachments = r.attachments ?? [];
          out.push({
            id,
            title: rest.join(' '),
            status: r.status ?? 'skipped',
            duration: r.duration ?? 0,
            error: r.error ? stripAnsi(r.error.message ?? '').split('\n').slice(0, 4).join(' ') : '',
            evidences: attachments
              .filter((a) => a.name.startsWith('evidencia-') && a.path)
              .map((a) => ({ name: a.name.replace(/^evidencia-/, ''), path: a.path })),
            finalScreenshot: attachments.find((a) => a.name === 'screenshot')?.path,
            video: attachments.find((a) => a.name === 'video')?.path,
            trace: attachments.find((a) => a.name === 'trace')?.path,
          });
        }
      }
      (suite.suites ?? []).forEach(walk);
    };
    this.raw.suites.forEach(walk);
    return out.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
  }

  stats() {
    const s = this.raw.stats;
    return { start: new Date(s.startTime), duration: s.duration };
  }
}

function stripAnsi(s) {
  return s.replace(/\u001b\[[0-9;]*m/g, '');
}

module.exports = { ResultsRepository };
