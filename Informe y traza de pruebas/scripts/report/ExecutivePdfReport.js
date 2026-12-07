const fs = require('fs');
const PDFDocument = require('pdfkit');

const COLORS = { primary: '#1F3A5F', accent: '#2E86C1', pass: '#27AE60', fail: '#C0392B', skip: '#7F8C8D', light: '#EAF2F8', text: '#222222' };
const STATUS_ES = { passed: 'Aprobado', failed: 'Fallido', timedOut: 'Fallido', skipped: 'Omitido', interrupted: 'Interrumpido' };

/** Construye el informe ejecutivo PDF a partir de los casos normalizados. */
class ExecutivePdfReport {
  constructor(outputPath, meta) {
    this.meta = meta;
    this.doc = new PDFDocument({ size: 'A4', margin: 50, bufferPages: true, info: { Title: meta.title, Author: meta.author, Subject: 'Informe ejecutivo de pruebas' } });
    this.doc.pipe(fs.createWriteStream(outputPath));
    this.width = this.doc.page.width - 100;
  }

  heading(text) {
    this.ensureSpace(60);
    this.doc.moveDown(0.5).fillColor(COLORS.primary).font('Helvetica-Bold').fontSize(15).text(text);
    const y = this.doc.y + 2;
    this.doc.moveTo(50, y).lineTo(50 + this.width, y).lineWidth(1.5).strokeColor(COLORS.accent).stroke();
    this.doc.moveDown(0.6).fillColor(COLORS.text).font('Helvetica').fontSize(10);
  }

  subheading(text) {
    this.ensureSpace(40);
    this.doc.moveDown(0.3).fillColor(COLORS.fail).font('Helvetica-Bold').fontSize(12).text(text, 50);
    this.doc.moveDown(0.3).fillColor(COLORS.text).font('Helvetica').fontSize(10);
  }

  paragraph(text, opts = {}) {
    this.doc.fillColor(COLORS.text).font(opts.bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(opts.size ?? 10).text(text, { align: 'justify', ...opts });
    this.doc.moveDown(0.4);
  }

  bullets(items) {
    items.forEach((i) => this.doc.font('Helvetica').fontSize(10).fillColor(COLORS.text).text(`•  ${i}`, { indent: 10 }));
    this.doc.moveDown(0.4);
  }

  ensureSpace(h) {
    if (this.doc.y + h > this.doc.page.height - 70) this.doc.addPage();
  }

  cover(summary) {
    const d = this.doc;
    d.rect(0, 0, d.page.width, 150).fill(COLORS.primary);
    d.fillColor('white').font('Helvetica-Bold').fontSize(22).text(this.meta.title, 50, 45, { width: this.width });
    d.font('Helvetica').fontSize(12).text(this.meta.subtitle, 50, 100, { width: this.width });
    d.y = 175;
    this.table(
      [
        ['Aplicación bajo prueba', this.meta.url],
        ['Fecha de ejecución', this.meta.date],
        ['Duración total', this.meta.duration],
        ['Pausa entre pasos', this.meta.stepDelay],
        ['Herramienta / Patrón', 'Playwright Test (TypeScript) / Page Object Model'],
        ['Navegador', 'Chromium (Desktop Chrome, 1366x900)'],
        ['Responsable', this.meta.author],
      ],
      [160, this.width - 160],
      { header: false },
    );
    this.kpis(summary);
  }

  kpis(s) {
    const d = this.doc;
    const boxes = [
      ['Casos ejecutados', s.total, COLORS.primary],
      ['Aprobados', s.passed, COLORS.pass],
      ['Fallidos', s.failed, COLORS.fail],
      ['Tasa de éxito', `${s.rate}%`, COLORS.accent],
    ];
    const w = (this.width - 30) / 4;
    const y = d.y + 15;
    boxes.forEach(([label, value, color], i) => {
      const x = 50 + i * (w + 10);
      d.roundedRect(x, y, w, 70, 6).fill(color);
      d.fillColor('white').font('Helvetica-Bold').fontSize(24).text(String(value), x, y + 12, { width: w, align: 'center' });
      d.font('Helvetica').fontSize(9).text(label, x, y + 48, { width: w, align: 'center' });
    });
    d.y = y + 85;
    this.progressBar(s);
  }

  progressBar(s) {
    const d = this.doc;
    const y = d.y;
    const passW = (this.width * s.passed) / Math.max(s.total, 1);
    d.rect(50, y, passW, 14).fill(COLORS.pass);
    d.rect(50 + passW, y, this.width - passW, 14).fill(COLORS.fail);
    d.fillColor(COLORS.text).font('Helvetica').fontSize(8).text(`Aprobados ${s.passed}  |  Fallidos ${s.failed}`, 50, y + 18, { width: this.width, align: 'center' });
    d.x = 50;
    d.y = y + 35;
  }

  table(rows, widths, { header = true, statusCol = -1 } = {}) {
    const d = this.doc;
    rows.forEach((row, idx) => {
      const isHeader = header && idx === 0;
      const h = Math.max(...row.map((c, i) => d.font(isHeader ? 'Helvetica-Bold' : 'Helvetica').fontSize(8.5).heightOfString(String(c), { width: widths[i] - 8 }))) + 8;
      this.ensureSpace(h);
      let x = 50;
      const y = d.y;
      row.forEach((cell, i) => {
        const fill = isHeader ? COLORS.primary : !header && i === 0 ? COLORS.light : idx % 2 ? '#F7F9FB' : 'white';
        d.rect(x, y, widths[i], h).fillAndStroke(fill, '#D5DBE1');
        let color = isHeader ? 'white' : COLORS.text;
        if (!isHeader && i === statusCol) color = String(cell) === 'Aprobado' ? COLORS.pass : COLORS.fail;
        d.fillColor(color).font(isHeader || (!header && i === 0) || i === statusCol ? 'Helvetica-Bold' : 'Helvetica').fontSize(8.5).text(String(cell), x + 4, y + 4, { width: widths[i] - 8 });
        x += widths[i];
      });
      d.x = 50;
      d.y = y + h;
    });
    d.moveDown(0.6);
  }

  image(file, caption) {
    if (!file || !fs.existsSync(file)) return;
    const img = this.doc.openImage(file);
    const w = Math.min(this.width, img.width);
    const h = (img.height * w) / img.width;
    const maxH = 300;
    const [fw, fh] = h > maxH ? [(w * maxH) / h, maxH] : [w, h];
    this.ensureSpace(fh + 30);
    const x = 50 + (this.width - fw) / 2;
    const y = this.doc.y;
    this.doc.image(file, x, y, { width: fw, height: fh });
    this.doc.rect(x, y, fw, fh).lineWidth(0.5).strokeColor('#999').stroke();
    this.doc.fillColor('#555').font('Helvetica-Oblique').fontSize(8).text(caption, 50, y + fh + 4, { width: this.width, align: 'center' });
    this.doc.x = 50;
    this.doc.moveDown(0.8);
  }

  footer() {
    const range = this.doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
      this.doc.switchToPage(i);
      const bottom = this.doc.page.margins.bottom;
      this.doc.page.margins.bottom = 0;
      this.doc.fillColor('#888').font('Helvetica').fontSize(8)
        .text(`${this.meta.title}  —  Página ${i + 1} de ${range.count}`, 50, this.doc.page.height - 35, { width: this.width, align: 'center' });
      this.doc.page.margins.bottom = bottom;
    }
  }

  end() {
    this.footer();
    this.doc.end();
  }
}

module.exports = { ExecutivePdfReport, STATUS_ES };
