import { test as base } from '@playwright/test';
import { PracticeFormPage } from '../pages/PracticeFormPage';

export const test = base.extend<{ formPage: PracticeFormPage }>({
  formPage: async ({ page }, use, testInfo) => {
    const formPage = new PracticeFormPage(page, testInfo);
    await formPage.goto();
    await use(formPage);
  },
});

export { expect } from '@playwright/test';
