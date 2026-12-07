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
    titulo: 'IDs duplicados en etiquetas del formulario',
    descripcion:
      'Las etiquetas "Subjects", "Hobbies" y "Picture" comparten el id "subjects-label". Incumple HTML válido y WCAG 4.1.1; afecta a lectores de pantalla y a la estabilidad de los localizadores de automatización.',
  },
  TC13: {
    id: 'DEF-02',
    severidad: 'Media',
    prioridad: 'Alta',
    titulo: 'El botón "Close" del modal de confirmación no cierra el modal',
    descripcion:
      'Tras enviar el formulario, al pulsar "Close" (clic o Enter) el modal permanece visible. Solo se cierra con la tecla Escape, por lo que el usuario queda bloqueado si no conoce el atajo.',
  },
};

module.exports = { testCatalog, defectCatalog };
