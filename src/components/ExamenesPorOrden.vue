<template>
  <b-row>
    <b-col lg="6">
      <b-table small hover bordered selectable select-mode="single" :items="ordenes" :fields="camposOrdenes"
        :tbody-tr-class="o => o && actual && o.clave === actual.clave ? 'table-info' : ''"
        show-empty empty-text="El paciente no tiene exámenes" @row-clicked="o => (seleccionada = o.clave)">
        <template #cell(fecha)="row">{{ row.item.fecha | fechaHora }}</template>
        <template #cell(total)="row">Q{{ row.item.total.toFixed(2) }}</template>
      </b-table>
    </b-col>
    <b-col lg="6">
      <b-table small bordered :items="detalle" :fields="camposDetalle" show-empty empty-text="Seleccione una orden">
        <template #cell(total)="row">Q{{ row.item.total }}</template>
        <template #cell(acciones)="row">
          <b-button size="sm" variant="success" @click="$emit('ver-resultado', row.item.id)">Ver resultado</b-button>
          <b-button v-if="puedeEliminar" size="sm" variant="danger" class="ml-1"
            :disabled="parseFloat(row.item.pagado) !== 0"
            :title="parseFloat(row.item.pagado) !== 0 ? 'No se puede eliminar: el estudio ya tiene un pago registrado' : 'Eliminar estudio'"
            @click="$emit('eliminar', row.item)">Eliminar</b-button>
        </template>
      </b-table>
      <div v-if="verPrecios && detalle.length" class="text-right font-weight-bold">TOTAL Q{{ totalDetalle }}</div>
    </b-col>
  </b-row>
</template>

<script>
// Una orden = los exámenes que se ingresaron juntos (misma cuenta de laboratorio,
// mismo usuario, mismo minuto). ponytail: no hay número de orden en la BD; si dos
// ingresos caen en el mismo minuto se ven como una sola orden.
export function agruparOrdenes (examenes) {
  const mapa = {}
  examenes.forEach(e => {
    const clave = `${e.id_cuenta}|${e.created_by}|${String(e.fecha_hora).slice(0, 16)}`
    const o = mapa[clave] || (mapa[clave] = { clave, fecha: e.fecha_hora, referido: e.referido || '', registrado_por: e.registrado_por, total: 0, examenes: [] })
    o.total += parseFloat(e.total) || 0
    o.examenes.push(e)
  })
  const ordenes = Object.values(mapa).sort((a, b) => new Date(a.fecha) - new Date(b.fecha))
  ordenes.forEach((o, i) => { o.numero = i + 1 })
  return ordenes.reverse()
}

export default {
  name: 'ExamenesPorOrden',
  props: {
    items: { type: Array, default: () => [] },
    verPrecios: Boolean,
    puedeEliminar: Boolean
  },
  data () {
    return { seleccionada: null }
  },
  computed: {
    ordenes () { return agruparOrdenes(this.items) },
    actual () { return this.ordenes.find(x => x.clave === this.seleccionada) || this.ordenes[0] },
    detalle () { return this.actual ? this.actual.examenes : [] },
    totalDetalle () { return this.detalle.reduce((a, e) => a + (parseFloat(e.total) || 0), 0).toFixed(2) },
    camposOrdenes () {
      return [
        { key: 'numero', label: 'Orden' },
        { key: 'fecha', label: 'Fecha de solicitud' },
        { key: 'referido', label: 'Médico referido' },
        ...(this.verPrecios ? [{ key: 'total', label: 'Total' }] : []),
        { key: 'registrado_por', label: 'Ingresado por' }
      ]
    },
    camposDetalle () {
      return [
        { key: 'tipo_examen', label: 'Tipo' },
        { key: 'nombre_examen', label: 'Examen' },
        ...(this.verPrecios ? [{ key: 'total', label: 'Precio' }] : []),
        { key: 'acciones', label: '' }
      ]
    }
  },
  watch: {
    // Al abrir otro paciente se selecciona su orden más reciente.
    items () { if (!this.ordenes.some(o => o.clave === this.seleccionada)) this.seleccionada = null }
  }
}
</script>
