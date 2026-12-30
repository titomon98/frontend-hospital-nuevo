import JsPDF from 'jspdf'
import moment from 'moment'
import logo from '../assets/images/logo.png'

// Receta en media carta horizontal (21.59 x 13.97 cm), contenido centrado en la hoja.
export function imprimirReceta (receta, nombrePaciente = '') {
  const doc = new JsPDF({ orientation: 'landscape', unit: 'mm', format: [139.7, 215.9] })
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  const margen = 22
  const ancho = W - margen * 2
  const exp = receta.expediente && typeof receta.expediente === 'object' ? receta.expediente : {}
  const paciente = exp.nombres ? `${exp.nombres} ${exp.apellidos || ''}`.trim() : nombrePaciente
  const edad = exp.nacimiento ? `${moment().diff(moment(exp.nacimiento), 'years')} años` : ''

  const encabezado = () => {
    doc.addImage(logo, 'PNG', margen, 8, 20, 16)
    doc.setFont(undefined, 'bold').setFontSize(12)
    doc.text('HOSPITAL DE ESPECIALIDADES DE OCCIDENTE S.A.', W / 2 + 8, 13, { align: 'center' })
    doc.setFont(undefined, 'normal').setFontSize(8)
    doc.text('6ta. Calle 12-28 Zona 3 Quetzaltenango · Tels: 7763-5225 / 7763-6167', W / 2 + 8, 18, { align: 'center' })
    doc.setFont(undefined, 'bold').setFontSize(13)
    doc.text('RECETA MÉDICA', W / 2, 30, { align: 'center' })
    doc.setLineWidth(0.3).line(margen, 33, W - margen, 33)
  }

  encabezado()
  doc.setFontSize(10)
  doc.setFont(undefined, 'bold').text('Paciente:', margen, 40)
  doc.setFont(undefined, 'normal').text(paciente || '', margen + 18, 40)
  doc.setFont(undefined, 'bold').text('Fecha:', W - margen - 45, 40)
  doc.setFont(undefined, 'normal').text(moment(receta.createdAt).utcOffset(-360).format('DD/MM/YYYY h:mm A'), W - margen - 32, 40)
  if (exp.expediente || edad) {
    doc.setFont(undefined, 'bold').text('Expediente:', margen, 46)
    doc.setFont(undefined, 'normal').text(`${exp.expediente || ''}${edad ? `     Edad: ${edad}` : ''}`, margen + 21, 46)
  }

  // Indicaciones; si no caben, continúan en otra hoja media carta.
  doc.setFontSize(11)
  const lineas = doc.splitTextToSize(String(receta.contenido || ''), ancho)
  const limite = H - 30
  let y = 56
  for (const linea of lineas) {
    if (y > limite) { doc.addPage([139.7, 215.9], 'landscape'); encabezado(); doc.setFontSize(11); y = 42 }
    doc.text(linea, margen, y)
    y += 5.5
  }

  doc.setFontSize(9)
  doc.line(W / 2 - 35, H - 16, W / 2 + 35, H - 16)
  doc.text('Firma y sello del médico', W / 2, H - 11, { align: 'center' })
  if (receta.created_by) doc.text(`Elaborada por: ${receta.created_by}`, margen, H - 6)

  const url = doc.output('bloburl')
  if (!window.open(url, '_blank')) doc.save(`receta_${exp.expediente || 'paciente'}.pdf`)
}
