// Intervalo de referencia de un campo de laboratorio: el texto guardado (tal como
// viene en el formato del laboratorio) o, si no hay, el rango minimo - maximo.
export function intervaloReferencia (item) {
  if (item.referencia) return item.referencia
  const min = parseFloat(item.valor_minimo)
  const max = parseFloat(item.valor_maximo)
  return isNaN(min) || isNaN(max) ? '' : `${min} - ${max}`
}
