import { test, expect } from '../utils/fixtures';
import { fullStudent, minimalStudent, statesAndCities } from '../data/students';

const RED = 'rgb(220, 53, 69)';

test.describe('Student Registration Form - DemoQA', () => {
  test('TC01 Registro exitoso con todos los campos diligenciados', async ({ formPage }) => {
    await formPage.evidence('formulario-inicial');
    await formPage.fillForm(fullStudent);
    await formPage.evidence('formulario-diligenciado', true);
    await formPage.submit();
    await formPage.modal.waitForOpen();
    await expect(formPage.modal.title).toHaveText('Thanks for submitting the form');
    const data = await formPage.modal.values();
    await formPage.evidence('modal-confirmacion');
    expect(data).toEqual({
      'Student Name': 'Jose Padilla',
      'Student Email': 'jose.padilla@example.com',
      Gender: 'Male',
      Mobile: '3001234567',
      'Date of Birth': '15 May,1990',
      Subjects: 'Maths, Computer Science',
      Hobbies: 'Sports, Music',
      Picture: 'foto-estudiante.png',
      Address: 'Calle 100 # 10-20, Bogota',
      'State and City': 'NCR Delhi',
    });
  });

  test('TC02 Registro exitoso solo con campos obligatorios', async ({ formPage }) => {
    await formPage.fillForm(minimalStudent);
    await formPage.evidence('campos-obligatorios');
    await formPage.submit();
    await formPage.modal.waitForOpen();
    const data = await formPage.modal.values();
    await formPage.evidence('modal-confirmacion');
    expect(data['Student Name']).toBe('Ana Gomez');
    expect(data.Gender).toBe('Female');
    expect(data.Mobile).toBe('3109876543');
    expect(data['Student Email']).toBe('');
  });

  test('TC03 Envio del formulario vacio resalta los campos obligatorios', async ({ formPage }) => {
    await formPage.submit();
    await expect(formPage.modal.title).toBeHidden();
    for (const field of [formPage.firstName, formPage.lastName, formPage.mobile]) {
      expect(await formPage.isValid(field)).toBe(false);
      await expect.poll(() => formPage.borderColor(field)).toBe(RED);
    }
    expect(await formPage.isValid(formPage.page.locator('#gender-radio-1'))).toBe(false);
    await formPage.evidence('campos-obligatorios-en-rojo');
  });

  test('TC04 Email con formato invalido no permite el envio', async ({ formPage }) => {
    await formPage.fillForm({ ...minimalStudent, email: 'correo-invalido@' });
    await formPage.submit();
    await expect(formPage.modal.title).toBeHidden();
    expect(await formPage.isValid(formPage.email)).toBe(false);
    await expect.poll(() => formPage.borderColor(formPage.email)).toBe(RED);
    await formPage.evidence('email-invalido');
  });

  test('TC05 Movil con menos de 10 digitos no permite el envio', async ({ formPage }) => {
    await formPage.fillForm({ ...minimalStudent, mobile: '300123' });
    await formPage.submit();
    await expect(formPage.modal.title).toBeHidden();
    expect(await formPage.isValid(formPage.mobile)).toBe(false);
    await formPage.evidence('movil-incompleto');
  });

  test('TC06 Movil con caracteres no numericos no permite el envio', async ({ formPage }) => {
    await formPage.fillForm({ ...minimalStudent, mobile: '300ABC4567' });
    await formPage.submit();
    await expect(formPage.modal.title).toBeHidden();
    expect(await formPage.isValid(formPage.mobile)).toBe(false);
    await formPage.evidence('movil-no-numerico');
  });

  test('TC07 Movil limita la entrada a maximo 10 caracteres', async ({ formPage }) => {
    await formPage.mobile.pressSequentially('300123456789');
    await expect(formPage.mobile).toHaveValue('3001234567');
    await formPage.evidence('movil-maximo-10');
  });

  test('TC08 Ciudad deshabilitada hasta seleccionar un estado', async ({ formPage }) => {
    await formPage.address.scrollIntoViewIfNeeded();
    await expect(formPage.cityInput).toBeDisabled();
    await formPage.evidence('ciudad-deshabilitada');
    await formPage.selectState('Haryana');
    await expect(formPage.cityInput).toBeEnabled();
    await formPage.evidence('ciudad-habilitada');
  });

  for (const [state, cities] of Object.entries(statesAndCities)) {
    test(`TC09-${state.replace(/\s/g, '')} Ciudades disponibles para el estado ${state}`, async ({ formPage }) => {
      await formPage.address.scrollIntoViewIfNeeded();
      await formPage.selectState(state);
      expect(await formPage.openCityOptions()).toEqual(cities);
      await formPage.cityContainer.click();
      await formPage.evidence('lista-ciudades');
    });
  }

  test('TC10 Seleccion de fecha de nacimiento con el calendario', async ({ formPage }) => {
    await formPage.setDateOfBirth(29, 'February', '2000');
    await expect(formPage.dateOfBirth).toHaveValue('29 Feb 2000');
    await formPage.evidence('fecha-seleccionada');
  });

  test('TC11 Validacion de etiquetas y placeholders del formulario', async ({ formPage }) => {
    await expect(formPage.title).toHaveText('Practice Form');
    await expect(formPage.page.locator('h5')).toHaveText('Student Registration Form');
    const labels: Record<string, string> = {
      'userName-label': 'Name',
      'userEmail-label': 'Email',
      'userNumber-label': 'Mobile(10 Digits)',
      'dateOfBirth-label': 'Date of Birth',
      'currentAddress-label': 'Current Address',
      'stateCity-label': 'State and City',
    };
    for (const [id, text] of Object.entries(labels)) expect(await formPage.labelText(id)).toBe(text);
    await expect(formPage.firstName).toHaveAttribute('placeholder', 'First Name');
    await expect(formPage.lastName).toHaveAttribute('placeholder', 'Last Name');
    await expect(formPage.email).toHaveAttribute('placeholder', 'name@example.com');
    await expect(formPage.mobile).toHaveAttribute('placeholder', 'Mobile Number');
    await expect(formPage.address).toHaveAttribute('placeholder', 'Current Address');
    await formPage.evidence('etiquetas', true);
  });

  test('TC12 Accesibilidad - los identificadores (id) del formulario son unicos', async ({ formPage }) => {
    const duplicated = await formPage.duplicatedIds();
    if (Object.keys(duplicated).length) {
      const restoreHobbies = await formPage.highlight('label:text-is("Hobbies")');
      const restorePicture = await formPage.highlight('label:text-is("Picture")');
      const restoreSubjects = await formPage.highlight('label:text-is("Subjects")');
      await formPage.evidence('defecto-ids-duplicados', true);
      await restoreHobbies();
      await restorePicture();
      await restoreSubjects();
    }
    expect(duplicated, `IDs duplicados en el formulario: ${JSON.stringify(duplicated)}`).toEqual({});
  });

  test('TC13 Boton Close del modal de confirmacion cierra el modal', async ({ formPage }) => {
    await formPage.fillForm(minimalStudent);
    await formPage.submit();
    await formPage.modal.waitForOpen();
    await formPage.evidence('modal-abierto');
    await formPage.modal.close();
    await formPage.page.waitForTimeout(1500);
    if (await formPage.modal.title.isVisible()) {
      const restore = await formPage.highlight('#closeLargeModal');
      await formPage.evidence('defecto-boton-close-no-cierra');
      await restore();
    }
    await expect(formPage.modal.title, 'El modal sigue visible tras pulsar el boton "Close"').toBeHidden({ timeout: 3000 });
    await formPage.evidence('modal-cerrado', true);
  });

  test('TC14 Tecla Escape cierra el modal y regresa al formulario', async ({ formPage }) => {
    await formPage.fillForm(minimalStudent);
    await formPage.submit();
    await formPage.modal.waitForOpen();
    await formPage.modal.closeWithEscape();
    await expect(formPage.modal.title).toBeHidden();
    await expect(formPage.submitButton).toBeVisible();
    await formPage.evidence('modal-cerrado-con-escape', true);
  });
});
