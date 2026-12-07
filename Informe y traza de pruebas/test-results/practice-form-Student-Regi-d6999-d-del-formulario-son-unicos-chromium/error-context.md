# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: practice-form.spec.ts >> Student Registration Form - DemoQA >> TC12 Accesibilidad - los identificadores (id) del formulario son unicos
- Location: tests\practice-form.spec.ts:130:3

# Error details

```
Error: IDs duplicados en el formulario: {"subjects-label":3}

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Object {}
+ Object {
+   "subjects-label": 3,
+ }
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - banner [ref=e3]:
    - link [ref=e4] [cursor=pointer]:
      - /url: https://demoqa.com
  - generic [ref=e8]:
    - generic [ref=e11]:
      - generic [ref=e12]: Elements
      - generic [ref=e24]:
        - generic [ref=e25] [cursor=pointer]: Forms
        - list [ref=e38]:
          - listitem [ref=e39] [cursor=pointer]:
            - link "Practice Form" [ref=e40]:
              - /url: /automation-practice-form
      - generic [ref=e43]: Alerts, Frame & Windows
      - generic [ref=e55]: Widgets
      - generic [ref=e68]: Interactions
      - generic [ref=e80]: Book Store Application
    - generic [ref=e93]:
      - heading "Practice Form" [level=1] [ref=e94]
      - heading "Student Registration Form" [level=5] [ref=e95]
      - generic [ref=e96]:
        - generic [ref=e97]:
          - generic [ref=e98]: Name
          - textbox "First Name" [ref=e101]
          - textbox "Last Name" [ref=e103]
        - generic [ref=e104]:
          - generic [ref=e105]: Email
          - textbox "name@example.com" [ref=e108]
        - generic [ref=e109]:
          - generic [ref=e110]: Gender
          - generic [ref=e111]:
            - generic [ref=e112]:
              - radio "Male" [ref=e113]
              - generic [ref=e114]: Male
            - generic [ref=e115]:
              - radio "Female" [ref=e116]
              - generic [ref=e117]: Female
            - generic [ref=e118]:
              - radio "Other" [ref=e119]
              - generic [ref=e120]: Other
        - generic [ref=e121]:
          - generic [ref=e122]: Mobile(10 Digits)
          - textbox "Mobile Number" [ref=e125]
        - generic [ref=e126]:
          - generic [ref=e127]: Date of Birth
          - textbox [ref=e132]: 07 Dec 2026
        - generic [ref=e133]:
          - generic [ref=e134]: Subjects
          - generic [ref=e137]:
            - log [ref=e139]
            - combobox [ref=e143]
        - generic [ref=e146]:
          - generic [ref=e147]: Hobbies
          - generic [ref=e149]:
            - generic [ref=e150]:
              - checkbox "Sports" [ref=e151]
              - generic [ref=e152]: Sports
            - generic [ref=e153]:
              - checkbox "Reading" [ref=e154]
              - generic [ref=e155]: Reading
            - generic [ref=e156]:
              - checkbox "Music" [ref=e157]
              - generic [ref=e158]: Music
        - generic [ref=e159]:
          - generic [ref=e160]: Picture
          - button "Choose File" [ref=e163] [cursor=pointer]
        - generic [ref=e164]:
          - generic [ref=e165]: Current Address
          - textbox "Current Address" [ref=e168]
        - generic [ref=e169]:
          - generic [ref=e170]: State and City
          - generic [ref=e173]:
            - log [ref=e175]
            - generic [ref=e177]:
              - generic [ref=e178]: Select State
              - combobox [ref=e180]
          - generic [ref=e186]:
            - generic:
              - log
              - generic: Select City
        - button "Submit" [ref=e189] [cursor=pointer]
```

# Test source

```ts
  41  |   });
  42  | 
  43  |   test('TC03 Envio del formulario vacio resalta los campos obligatorios', async ({ formPage }) => {
  44  |     await formPage.submit();
  45  |     await expect(formPage.modal.title).toBeHidden();
  46  |     for (const field of [formPage.firstName, formPage.lastName, formPage.mobile]) {
  47  |       expect(await formPage.isValid(field)).toBe(false);
  48  |       await expect.poll(() => formPage.borderColor(field)).toBe(RED);
  49  |     }
  50  |     expect(await formPage.isValid(formPage.page.locator('#gender-radio-1'))).toBe(false);
  51  |     await formPage.evidence('campos-obligatorios-en-rojo');
  52  |   });
  53  | 
  54  |   test('TC04 Email con formato invalido no permite el envio', async ({ formPage }) => {
  55  |     await formPage.fillForm({ ...minimalStudent, email: 'correo-invalido@' });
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
> 141 |     expect(duplicated, `IDs duplicados en el formulario: ${JSON.stringify(duplicated)}`).toEqual({});
      |                                                                                          ^ Error: IDs duplicados en el formulario: {"subjects-label":3}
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
  156 |     await expect(formPage.modal.title, 'El modal sigue visible tras pulsar el boton "Close"').toBeHidden({ timeout: 3000 });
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