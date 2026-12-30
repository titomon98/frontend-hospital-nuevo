import axios from 'axios'
import autoTable from 'jspdf-autotable'
import { apiUrl } from '../config/constant'

// Texto de las notas de un corte (area: hospital | honorarios | laboratorio) para su PDF; '' si no tiene.
export const notasDelCorte = async (area, fecha) => {
  try {
    const { data } = await axios.get(apiUrl + '/cierresCaja/nota', { params: { area, fecha } })
    return data ? data.nota : ''
  } catch (error) {
    console.error('Error cargando las notas del corte:', error)
    return '(No se pudieron cargar las notas; genere de nuevo el corte)'
  }
}

// Notas al final del PDF de un corte, debajo de la última tabla. Pasa de hoja si no caben.
export const dibujarNotas = (doc, nota, startY, margin) => {
  if (!nota) return
  autoTable(doc, {
    head: [['Notas']],
    body: [[nota]],
    startY,
    margin,
    pageBreak: 'avoid', // sin esto el titulo podia quedar solo al pie de la hoja
    theme: 'grid',
    styles: { fontSize: 10, textColor: [0, 0, 0] },
    headStyles: { fillColor: [21, 21, 21], textColor: 255, fontStyle: 'bold' }
  })
}
