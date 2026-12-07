import { Locator, Page, TestInfo } from '@playwright/test';
import { BasePage } from './BasePage';
import { ConfirmationModal } from './ConfirmationModal';
import { Student } from '../data/students';

export class PracticeFormPage extends BasePage {
  readonly url = '/automation-practice-form';
  readonly title: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly email: Locator;
  readonly mobile: Locator;
  readonly dateOfBirth: Locator;
  readonly subjectsInput: Locator;
  readonly picture: Locator;
  readonly address: Locator;
  readonly stateInput: Locator;
  readonly cityInput: Locator;
  readonly cityContainer: Locator;
  readonly submitButton: Locator;
  readonly modal: ConfirmationModal;

  constructor(page: Page, testInfo: TestInfo) {
    super(page, testInfo);
    this.title = page.locator('h1');
    this.firstName = page.locator('#firstName');
    this.lastName = page.locator('#lastName');
    this.email = page.locator('#userEmail');
    this.mobile = page.locator('#userNumber');
    this.dateOfBirth = page.locator('#dateOfBirthInput');
    this.subjectsInput = page.locator('#subjectsInput');
    this.picture = page.locator('#uploadPicture');
    this.address = page.locator('#currentAddress');
    this.stateInput = page.locator('#react-select-3-input');
    this.cityInput = page.locator('#react-select-4-input');
    this.cityContainer = page.locator('#city');
    this.submitButton = page.locator('#submit');
    this.modal = new ConfirmationModal(page);
  }

  async goto(): Promise<void> {
    await this.open(this.url);
    await this.firstName.waitFor({ state: 'visible' });
  }

  genderRadio(gender: Student['gender']): Locator {
    return this.page.locator(`label[for^="gender-radio"]`, { hasText: new RegExp(`^${gender}$`) });
  }

  hobbyCheckbox(hobby: string): Locator {
    return this.page.locator(`label[for^="hobbies-checkbox"]`, { hasText: hobby });
  }

  async selectGender(gender: Student['gender']): Promise<void> {
    await this.genderRadio(gender).click();
  }

  async setDateOfBirth(day: number, month: string, year: string): Promise<void> {
    await this.dateOfBirth.click();
    await this.page.locator('.react-datepicker__month-select').selectOption({ label: month });
    await this.page.locator('.react-datepicker__year-select').selectOption(year);
    await this.page
      .locator(`.react-datepicker__day--${String(day).padStart(3, '0')}:not(.react-datepicker__day--outside-month)`)
      .click();
  }

  async addSubject(subject: string): Promise<void> {
    await this.subjectsInput.fill(subject);
    await this.page.locator('[class*="subjects-auto-complete__option"]', { hasText: subject }).first().click();
  }

  async selectState(state: string): Promise<void> {
    await this.stateInput.fill(state);
    await this.page.locator('#state [class*="-option"]', { hasText: state }).first().click();
  }

  async selectCity(city: string): Promise<void> {
    await this.cityInput.fill(city);
    await this.page.locator('#city [class*="-option"]', { hasText: city }).first().click();
  }

  async openCityOptions(): Promise<string[]> {
    await this.cityContainer.click();
    const options = this.page.locator('#city [class*="-option"]');
    await options.first().waitFor();
    const texts = await options.allInnerTexts();
    await this.page.keyboard.press('Escape');
    return texts.map((t) => t.trim());
  }

  async fillForm(student: Student): Promise<void> {
    await this.firstName.fill(student.firstName);
    await this.lastName.fill(student.lastName);
    if (student.email) await this.email.fill(student.email);
    await this.selectGender(student.gender);
    await this.mobile.fill(student.mobile);
    if (student.dateOfBirth) {
      const { day, month, year } = student.dateOfBirth;
      await this.setDateOfBirth(day, month, year);
    }
    for (const subject of student.subjects ?? []) await this.addSubject(subject);
    for (const hobby of student.hobbies ?? []) await this.hobbyCheckbox(hobby).click();
    if (student.picture) await this.picture.setInputFiles(student.picture);
    if (student.address) await this.address.fill(student.address);
    if (student.state) await this.selectState(student.state);
    if (student.city) await this.selectCity(student.city);
  }

  async submit(): Promise<void> {
    await this.submitButton.scrollIntoViewIfNeeded();
    await this.submitButton.click();
  }

  async isValid(locator: Locator): Promise<boolean> {
    return locator.evaluate((el: HTMLInputElement) => el.checkValidity());
  }

  async borderColor(locator: Locator): Promise<string> {
    return locator.evaluate((el) => getComputedStyle(el).borderColor);
  }

  async labelText(id: string): Promise<string> {
    return (await this.page.locator(`#${id}`).first().innerText()).trim();
  }

  async duplicatedIds(): Promise<Record<string, number>> {
    return this.page.evaluate(() => {
      const counts: Record<string, number> = {};
      document.querySelectorAll('form [id]').forEach((el) => {
        counts[el.id] = (counts[el.id] ?? 0) + 1;
      });
      return Object.fromEntries(Object.entries(counts).filter(([, n]) => n > 1));
    });
  }
}
