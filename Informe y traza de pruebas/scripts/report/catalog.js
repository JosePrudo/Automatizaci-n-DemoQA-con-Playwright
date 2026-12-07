/** Catalogo de casos de prueba (trazabilidad) y de defectos conocidos para el informe ejecutivo. */
const testCatalog = {
  TC01: { tipo: 'Funcional - Positivo', esperado: 'El modal de confirmación muestra exactamente los 10 datos registrados.' },
  TC02: { tipo: 'Funcional - Positivo', esperado: 'El registro se completa solo con Nombre, Apellido, Género y Móvil.' },
  TC03: { tipo: 'Funcional - Negativo', esperado: 'No se envía el formulario y los campos obligatorios se marcan en rojo.' },
  TC04: { tipo: 'Funcional - Negativo', esperado: 'Un email con formato inválido impide el envío.' },
  TC05: { tipo: 'Valores límite', esperado: 'Un móvil con menos de 10 dígitos impide el envío.' },
  TC06: { tipo: 'Funcional - Negativo', esperado: 'Un móvil con letras impide el envío.' },
  TC07: { tipo: 'Valores límite', esperado: 'El campo móvil no acepta más de 10 caracteres.' },
  TC08: { tipo: 'Funcional - UI', esperado: 'City permanece deshabilitado hasta elegir un State.' },
  TC09: { tipo: 'Funcional - Datos', esperado: 'Cada State lista únicamente sus ciudades correspondientes.' },
  TC10: { tipo: 'Funcional - UI', esperado: 'El calendario permite seleccionar una fecha (año bisiesto 29/02/2000).' },
  TC11: { tipo: 'UI - Contenido', esperado: 'Títulos, etiquetas y placeholders coinciden con el texto esperado.' },
  TC12: { tipo: 'Accesibilidad', esperado: 'Todos los atributos id del formulario son únicos (WCAG 4.1.1).' },
  TC13: { tipo: 'Funcional - UI', esperado: 'El botón "Close" cierra el modal de confirmación.' },
  TC14: { tipo: 'Funcional - UI', esperado: 'La tecla Escape cierra el modal de confirmación.' },
};

const defectCatalog = {
  TC12: {
    id: 'DEF-01',
    severidad: 'Baja',
    prioridad: 'Media',
    estado: 'Abierto',
    categoria: 'Accesibilidad / HTML',
    frecuencia: 'Reproducible en todas las ejecuciones realizadas',
    titulo: 'IDs duplicados en etiquetas del formulario',
    descripcion:
      'Las etiquetas "Subjects", "Hobbies" y "Picture" comparten el id "subjects-label". Incumple HTML válido y WCAG 4.1.1; afecta a lectores de pantalla y a la estabilidad de los localizadores de automatización.',
    pasos: [
      'Abrir https://demoqa.com/automation-practice-form.',
      'Inspeccionar el DOM del formulario (DevTools > Elements).',
      'Buscar el selector #subjects-label.',
    ],
    esperado: 'Cada elemento del formulario tiene un id único (p. ej. subjects-label, hobbies-label, picture-label).',
    obtenido: 'El id "subjects-label" aparece 3 veces: en las etiquetas Subjects, Hobbies y Picture.',
    impacto:
      'Las tecnologías de asistencia pueden asociar mal las etiquetas con sus campos; los localizadores por id devuelven el elemento equivocado y las pruebas automatizadas se vuelven frágiles.',
    recomendacion: 'Asignar ids únicos a las etiquetas Hobbies y Picture y asociarlas a sus controles con el atributo for / aria-labelledby.',
  },
  TC13: {
    id: 'DEF-02',
    severidad: 'Media',
    prioridad: 'Alta',
    estado: 'Abierto',
    categoria: 'Funcional / UI',
    frecuencia: 'Reproducible en todas las ejecuciones (clic, Enter y evento click probados)',
    titulo: 'El botón "Close" del modal de confirmación no cierra el modal',
    descripcion:
      'Tras enviar el formulario, al pulsar "Close" (clic o Enter) el modal permanece visible. Solo se cierra con la tecla Escape, por lo que el usuario queda bloqueado si no conoce el atajo.',
    pasos: [
      'Abrir https://demoqa.com/automation-practice-form.',
      'Diligenciar First Name "Ana", Last Name "Gomez", Gender "Female" y Mobile "3109876543".',
      'Pulsar "Submit"; se abre el modal "Thanks for submitting the form".',
      'Pulsar el botón "Close" del modal.',
    ],
    esperado: 'El modal se cierra y el usuario regresa al formulario.',
    obtenido: 'El botón recibe el foco pero el modal sigue visible. Solo se cierra con la tecla Escape.',
    impacto:
      'El usuario no puede salir de la confirmación con el control visible y debe recargar la página o conocer el atajo de teclado; afecta la usabilidad y la accesibilidad.',
    recomendacion: 'Revisar el manejador onClick del botón #closeLargeModal para que cambie el estado de visibilidad del modal.',
  },
};

module.exports = { testCatalog, defectCatalog };
