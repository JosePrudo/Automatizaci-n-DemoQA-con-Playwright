# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: practice-form.spec.ts >> Student Registration Form - DemoQA >> TC13 Boton Close del modal de confirmacion cierra el modal
- Location: tests\practice-form.spec.ts:144:3

# Error details

```
Error: El modal sigue visible tras pulsar el boton "Close"

expect(locator).toBeHidden() failed

Locator:  locator('#example-modal-sizes-title-lg')
Expected: hidden
Received: visible
Timeout:  3000ms

Call log:
  - El modal sigue visible tras pulsar el boton "Close" locator('#example-modal-sizes-title-lg') with timeout 3000ms
  - waiting for locator('#example-modal-sizes-title-lg')
    10 × locator resolved to <div class="modal-title h4" id="example-modal-sizes-title-lg">Thanks for submitting the form</div>
       - unexpected value "visible"

```

```yaml
- text: Thanks for submitting the form
```

# Test source

```ts
  56  |     await formPage.submit();
  57  |     await expect(formPage.modal.title).toBeHidden();
  58  |     expect(await formPage.isValid(formPage.email)).toBe(false);
  59  |     await expect.poll(() => formPage.borderColor(formPage.email)).toBe(RED);
  60  |     await formPage.evidence('email-invalido');
  61  |   });
  62  | 
  63  |   test('TC05 Movil con menos de 10 digitos no permite el envio', async ({ formPage }) => {
  64  |     await formPage.fillForm({ ...minimalStudent, mobile: '300123' });
  65  |     await formPage.submit();
  66  |     await expect(formPage.modal.title).toBeHidden();
  67  |     expect(await formPage.isValid(formPage.mobile)).toBe(false);
  68  |     await formPage.evidence('movil-incompleto');
  69  |   });
  70  | 
  71  |   test('TC06 Movil con caracteres no numericos no permite el envio', async ({ formPage }) => {
  72  |     await formPage.fillForm({ ...minimalStudent, mobile: '300ABC4567' });
  73  |     await formPage.submit();
  74  |     await expect(formPage.modal.title).toBeHidden();
  75  |     expect(await formPage.isValid(formPage.mobile)).toBe(false);
  76  |     await formPage.evidence('movil-no-numerico');
  77  |   });
  78  | 
  79  |   test('TC07 Movil limita la entrada a maximo 10 caracteres', async ({ formPage }) => {
  80  |     await formPage.mobile.pressSequentially('300123456789');
  81  |     await expect(formPage.mobile).toHaveValue('3001234567');
  82  |     await formPage.evidence('movil-maximo-10');
  83  |   });
  84  | 
  85  |   test('TC08 Ciudad deshabilitada hasta seleccionar un estado', async ({ formPage }) => {
  86  |     await formPage.address.scrollIntoViewIfNeeded();
  87  |     await expect(formPage.cityInput).toBeDisabled();
  88  |     await formPage.evidence('ciudad-deshabilitada');
  89  |     await formPage.selectState('Haryana');
  90  |     await expect(formPage.cityInput).toBeEnabled();
  91  |     await formPage.evidence('ciudad-habilitada');
  92  |   });
  93  | 
  94  |   for (const [state, cities] of Object.entries(statesAndCities)) {
  95  |     test(`TC09-${state.replace(/\s/g, '')} Ciudades disponibles para el estado ${state}`, async ({ formPage }) => {
  96  |       await formPage.address.scrollIntoViewIfNeeded();
  97  |       await formPage.selectState(state);
  98  |       expect(await formPage.openCityOptions()).toEqual(cities);
  99  |       await formPage.cityContainer.click();
  100 |       await formPage.evidence('lista-ciudades');
  101 |     });
  102 |   }
  103 | 
  104 |   test('TC10 Seleccion de fecha de nacimiento con el calendario', async ({ formPage }) => {
  105 |     await formPage.setDateOfBirth(29, 'February', '2000');
  106 |     await expect(formPage.dateOfBirth).toHaveValue('29 Feb 2000');
  107 |     await formPage.evidence('fecha-seleccionada');
  108 |   });
  109 | 
  110 |   test('TC11 Validacion de etiquetas y placeholders del formulario', async ({ formPage }) => {
  111 |     await expect(formPage.title).toHaveText('Practice Form');
  112 |     await expect(formPage.page.locator('h5')).toHaveText('Student Registration Form');
  113 |     const labels: Record<string, string> = {
  114 |       'userName-label': 'Name',
  115 |       'userEmail-label': 'Email',
  116 |       'userNumber-label': 'Mobile(10 Digits)',
  117 |       'dateOfBirth-label': 'Date of Birth',
  118 |       'currentAddress-label': 'Current Address',
  119 |       'stateCity-label': 'State and City',
  120 |     };
  121 |     for (const [id, text] of Object.entries(labels)) expect(await formPage.labelText(id)).toBe(text);
  122 |     await expect(formPage.firstName).toHaveAttribute('placeholder', 'First Name');
  123 |     await expect(formPage.lastName).toHaveAttribute('placeholder', 'Last Name');
  124 |     await expect(formPage.email).toHaveAttribute('placeholder', 'name@example.com');
  125 |     await expect(formPage.mobile).toHaveAttribute('placeholder', 'Mobile Number');
  126 |     await expect(formPage.address).toHaveAttribute('placeholder', 'Current Address');
  127 |     await formPage.evidence('etiquetas', true);
  128 |   });
  129 | 
  130 |   test('TC12 Accesibilidad - los identificadores (id) del formulario son unicos', async ({ formPage }) => {
  131 |     const duplicated = await formPage.duplicatedIds();
  132 |     if (Object.keys(duplicated).length) {
  133 |       const restoreHobbies = await formPage.highlight('label:text-is("Hobbies")');
  134 |       const restorePicture = await formPage.highlight('label:text-is("Picture")');
  135 |       const restoreSubjects = await formPage.highlight('label:text-is("Subjects")');
  136 |       await formPage.evidence('defecto-ids-duplicados', true);
  137 |       await restoreHobbies();
  138 |       await restorePicture();
  139 |       await restoreSubjects();
  140 |     }
  141 |     expect(duplicated, `IDs duplicados en el formulario: ${JSON.stringify(duplicated)}`).toEqual({});
  142 |   });
  143 | 
  144 |   test('TC13 Boton Close del modal de confirmacion cierra el modal', async ({ formPage }) => {
  145 |     await formPage.fillForm(minimalStudent);
  146 |     await formPage.submit();
  147 |     await formPage.modal.waitForOpen();
  148 |     await formPage.evidence('modal-abierto');
  149 |     await formPage.modal.close();
  150 |     await formPage.page.waitForTimeout(1500);
  151 |     if (await formPage.modal.title.isVisible()) {
  152 |       const restore = await formPage.highlight('#closeLargeModal');
  153 |       await formPage.evidence('defecto-boton-close-no-cierra');
  154 |       await restore();
  155 |     }
> 156 |     await expect(formPage.modal.title, 'El modal sigue visible tras pulsar el boton "Close"').toBeHidden({ timeout: 3000 });
      |                                                                                               ^ Error: El modal sigue visible tras pulsar el boton "Close"
  157 |     await formPage.evidence('modal-cerrado', true);
  158 |   });
  159 | 
  160 |   test('TC14 Tecla Escape cierra el modal y regresa al formulario', async ({ formPage }) => {
  161 |     await formPage.fillForm(minimalStudent);
  162 |     await formPage.submit();
  163 |     await formPage.modal.waitForOpen();
  164 |     await formPage.modal.closeWithEscape();
  165 |     await expect(formPage.modal.title).toBeHidden();
  166 |     await expect(formPage.submitButton).toBeVisible();
  167 |     await formPage.evidence('modal-cerrado-con-escape', true);
  168 |   });
  169 | });
  170 | 
```