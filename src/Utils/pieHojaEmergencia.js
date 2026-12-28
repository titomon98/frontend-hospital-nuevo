// Pie de la hoja de emergencia: observaciones y, abajo, nombre y firma del médico interno.
// Si las observaciones son largas, lo que no cabe pasa a otra hoja.
export function pieHojaEmergencia (doc, data, yTotal) {
  const FIN = doc.internal.pageSize.getHeight() - 12
  let y = yTotal + 10
  doc.text('OBSERVACIONES:', 20, y)
  doc.setFontSize(10)
  doc.splitTextToSize(data.observaciones || '', doc.internal.pageSize.getWidth() - 40).forEach(linea => {
    y += 5
    if (y > FIN) { doc.addPage(); y = 20 }
    doc.text(linea, 20, y)
  })
  doc.setFontSize(12)
  y = Math.max(y + 18, doc.internal.getNumberOfPages() === 1 ? yTotal + 50 : 0)
  if (y > FIN) { doc.addPage(); y = 30 }
  doc.text(`NOMBRE Y FIRMA MÉDICO INTERNO: ${data.medicoInterno || ''}`, 20, y)
}
