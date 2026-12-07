import { Locator, Page } from '@playwright/test';

export class ConfirmationModal {
  readonly root: Locator;
  readonly title: Locator;
  readonly closeButton: Locator;

  constructor(private readonly page: Page) {
    this.root = page.locator('.modal-content');
    this.title = page.locator('#example-modal-sizes-title-lg');
    this.closeButton = page.locator('#closeLargeModal');
  }

  async waitForOpen(): Promise<void> {
    await this.title.waitFor({ state: 'visible' });
  }

  /** Devuelve la tabla de resumen como diccionario { Label: Value }. */
  async values(): Promise<Record<string, string>> {
    const rows = await this.root.locator('tbody tr').all();
    const data: Record<string, string> = {};
    for (const row of rows) {
      const cells = await row.locator('td').allInnerTexts();
      data[cells[0].trim()] = (cells[1] ?? '').trim();
    }
    return data;
  }

  async close(): Promise<void> {
    await this.closeButton.click();
  }

  async closeWithEscape(): Promise<void> {
    await this.page.keyboard.press('Escape');
  }
}
