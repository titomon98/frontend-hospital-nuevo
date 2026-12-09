// Honorarios de laboratorios externos (el backend los marca con lab_externo, ver
// utils/labExterno.js). En la cuenta que ve el paciente se suman al laboratorio
// (Laboratorio Biomédico), no a honorarios. Internamente siguen siendo honorarios.
const esLabExterno = (h) => !!(h && h.lab_externo)
export const sinLabExterno = (honorarios) => (honorarios || []).filter(h => !esLabExterno(h))
export const totalLabExterno = (honorarios) => (honorarios || []).filter(esLabExterno).reduce((a, h) => a + (parseFloat(h.total) || 0), 0)
