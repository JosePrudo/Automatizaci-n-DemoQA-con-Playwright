import { Page, TestInfo } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const AD_HOSTS = /(googlesyndication|doubleclick|adservice|googletagservices|googletagmanager|adsbygoogle|pagead2|amazon-adsystem|ezoic|ad\.plus)/i;

export abstract class BasePage {
  private evidenceCounter = 0;

  constructor(readonly page: Page, protected readonly testInfo: TestInfo) {}

  /** Bloquea publicidad de terceros que intercepta clics y vuelve inestable la página. */
  async blockAds(): Promise<void> {
    await this.page.route('**/*', (route) =>
      AD_HOSTS.test(route.request().url()) ? route.abort() : route.continue(),
    );
  }

  async open(urlPath: string): Promise<void> {
    await this.blockAds();
    await this.page.goto(urlPath, { waitUntil: 'domcontentloaded' });
    await this.page.addStyleTag({ content: '#fixedban, footer, iframe, .Advertisement-Section, #adplus-anchor { display:none !important; }' });
  }

  /** Toma una captura numerada, la guarda en evidencias/<caso>/ y la adjunta al reporte. */
  async evidence(name: string, fullPage = false): Promise<string> {
    this.evidenceCounter += 1;
    const caseId = this.testInfo.title.split(' ')[0];
    const dir = path.join(__dirname, '..', 'evidencias', caseId);
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `${String(this.evidenceCounter).padStart(2, '0')}-${name}.png`);
    await this.page.screenshot({ path: file, fullPage });
    await this.testInfo.attach(`evidencia-${String(this.evidenceCounter).padStart(2, '0')}-${name}`, { path: file, contentType: 'image/png' });
    return file;
  }

  /** Resalta un elemento con CSS para evidenciar un hallazgo y devuelve una función que revierte el estilo. */
  async highlight(selector: string): Promise<() => Promise<void>> {
    await this.page.locator(selector).first().evaluate((el: HTMLElement) => {
      el.dataset.prevOutline = el.style.outline;
      el.style.outline = '3px solid red';
    });
    return async () => {
      await this.page.locator(selector).first().evaluate((el: HTMLElement) => {
        el.style.outline = el.dataset.prevOutline ?? '';
      });
    };
  }
}
