// Columnas de las dos revisiones en las pestanas de consumos: rojo sin revisar, amarillo
// revisado con cantidad distinta, verde revisado completo (las calcula el backend).
// vuetable 1.7 solo aplica `callback` (no `formatter`).
const BADGE = {
  pendiente: '<span class="badge badge-danger">Sin revisar</span>',
  incompleto: '<span class="badge badge-warning">Revisado incompleto</span>',
  completo: '<span class="badge badge-success">Revisado</span>'
}
const celda = (r) => r ? `${BADGE[r.estado] || ''}${r.por ? `<br><small>${r.por}</small>` : ''}` : ''

export const camposRevision = [
  { name: 'revision_enfermeria', title: '1ª revisión (enfermería)', callback: celda },
  { name: 'revision_admin', title: '2ª revisión (administración)', callback: celda }
]
