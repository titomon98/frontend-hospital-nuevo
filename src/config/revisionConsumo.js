// Columnas de revision en las pestanas de consumos: rojo sin revisar, amarillo revisado
// con cantidad distinta, verde revisado completo (revision la calcula el backend).
const BADGE = {
  pendiente: '<span class="badge badge-danger">Sin revisar</span>',
  incompleto: '<span class="badge badge-warning">Revisado incompleto</span>',
  completo: '<span class="badge badge-success">Revisado</span>'
}

export const camposRevision = [
  { name: 'revision', title: 'Revisión', formatter: (v) => BADGE[v] || '' },
  { name: 'revisado_por', title: 'Revisado por', dataClass: 'list-item-heading' }
]
