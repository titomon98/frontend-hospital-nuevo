// La sesion vive en sessionStorage (una por pestaña): asi dos pestañas con
// usuarios distintos no se pisan. localStorage solo guarda el ultimo login
// para que una pestaña nueva arranque con sesion en lugar de pedir login.
export const getCurrentUser = () => {
  try {
    let raw = sessionStorage.getItem('user')
    if (raw == null) {
      raw = localStorage.getItem('user')
      if (raw != null) sessionStorage.setItem('user', raw)
    }
    if (raw == null) return null
    const user = JSON.parse(raw)
    return { ...user, id: user.uid } // sesiones abiertas antes de corregir el id (quedaba siempre en 1)
  } catch (error) {
    console.log('>>>> src/utils/index.js : getCurrentUser -> error', error)
    return null
  }
}

export const setCurrentUser = (user) => {
  try {
    if (user) {
      sessionStorage.setItem('user', JSON.stringify(user))
      localStorage.setItem('user', JSON.stringify(user))
    } else {
      // Solo se borra la semilla si es de esta misma sesion; si otra pestaña
      // inicio con otro usuario despues, esa se queda.
      if (localStorage.getItem('user') === sessionStorage.getItem('user')) {
        localStorage.removeItem('user')
      }
      sessionStorage.removeItem('user')
    }
  } catch (error) {
    console.log('>>>> src/utils/index.js : setCurrentUser -> error', error)
  }
}

// 'AAAA-MM-DD' -> 'martes 29 de diciembre de 2026' (títulos de los cortes).
export const fechaLarga = (fecha) => {
  if (!fecha) return ''
  const [y, m, d] = fecha.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('es-GT', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).replace(',', '')
}

// Tipo de paciente segun las casillas de asignar habitacion / reingreso / ingreso de
// enfermeria. Mismo criterio que resolverCategoria (backend expedientesController).
export const tipoDePaciente = (form) => {
  if (Number(form.tipo_paciente) === 1) return 'Ambulatorio'
  if (form.selectedOption !== 'hospi') return 'Hospitalización'
  return { 1: 'Estudio de sueño', 2: 'Quimioterapia' }[Number(form.estudioDeSueno)] || 'Hospitalización'
}
