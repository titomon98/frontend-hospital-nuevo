<template>
  <b-row>
    <!-- responsive: la tabla hace scroll dentro de su columna en lugar de salirse del modal. -->
    <b-col lg="5">
      <b-table small hover bordered responsive selectable select-mode="single" :items="ordenes" :fields="camposOrdenes"
        :tbody-tr-class="o => o && actual && o.clave === actual.clave ? 'table-info' : ''"
        show-empty empty-text="El paciente no tiene exámenes" @row-clicked="o => (seleccionada = o.clave)">
        <template #cell(fecha)="row">{{ row.item.fecha | fechaHora }}</template>
        <template #cell(total)="row">Q{{ row.item.total.toFixed(2) }}</template>
      </b-table>
    </b-col>
    <b-col lg="7">
      <b-table small bordered responsive :items="detalle" :fields="camposDetalle" show-empty empty-text="Seleccione una orden"
        :tbody-tr-class="e => e && e.revision === 'incorrecto' ? 'table-danger text-muted' : ''">
        <template #cell(nombre_examen)="row">
          <s v-if="row.item.revision === 'incorrecto'">{{ row.value }}</s><span v-else>{{ row.value }}</span>
          <small v-if="row.item.fecha_realizacion" class="d-block text-muted">Realizado: {{ row.item.fecha_realizacion | fechaHora }}</small>
        </template>
        <template #cell(total)="row">Q{{ (parseFloat(row.item.total) || 0).toFixed(2) }}</template>
        <template #cell(revision)="row">
          <template v-if="row.item.revision">
            <b-badge :variant="row.item.revision === 'correcto' ? 'success' : 'danger'">{{ row.item.revision === 'correcto' ? 'Correcto' : 'Incorrecto' }}</b-badge>
            <div class="small">{{ row.item.revisado_por }}<span v-if="row.item.revisado_at"> · {{ row.item.revisado_at | fechaHora }}</span></div>
          </template>
          <template v-else-if="puedeRevisar">
            <b-button size="sm" variant="outline-success" :disabled="revisando" @click="revisar(row.item, 'correcto')">Correcto</b-button>
            <b-button size="sm" variant="outline-danger" class="ml-1" :disabled="revisando" @click="revisar(row.item, 'incorrecto')">Incorrecto</b-button>
          </template>
          <span v-else class="small text-muted">Sin revisar</span>
        </template>
        <template #cell(acciones)="row">
          <b-button size="sm" variant="success" :disabled="row.item.revision === 'incorrecto'" @click="$emit('ver-resultado', row.item.id)">Ver resultado</b-button>
          <b-button v-if="puedeEliminar && row.item.revision !== 'incorrecto'" size="sm" variant="danger" class="ml-1"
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
import axios from 'axios'
import { apiUrl } from '../config/constant'

// Una orden = los exámenes que se ingresaron juntos (misma cuenta de laboratorio,
// mismo usuario, mismo minuto). ponytail: no hay número de orden en la BD; si dos
// ingresos caen en el mismo minuto se ven como una sola orden.
export function agruparOrdenes (examenes) {
  const mapa = {}
  examenes.forEach(e => {
    const clave = `${e.id_cuenta}|${e.created_by}|${String(e.fecha_hora).slice(0, 16)}`
    const o = mapa[clave] || (mapa[clave] = { clave, fecha: e.fecha_hora, medico: e.medico || '', registrado_por: e.registrado_por, total: 0, examenes: [] })
    if (e.revision !== 'incorrecto') o.total += parseFloat(e.total) || 0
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
    puedeEliminar: Boolean,
    puedeRevisar: Boolean,
    // Solo consulta (Detalle completo): sin revisión ni acciones.
    soloLectura: Boolean
  },
  data () {
    return { seleccionada: null, revisando: false }
  },
  computed: {
    ordenes () { return agruparOrdenes(this.items) },
    actual () { return this.ordenes.find(x => x.clave === this.seleccionada) || this.ordenes[0] },
    // En el orden en que se ingresaron (id), no alfabetico.
    detalle () { return this.actual ? [...this.actual.examenes].sort((a, b) => a.id - b.id) : [] },
    totalDetalle () { return this.detalle.filter(e => e.revision !== 'incorrecto').reduce((a, e) => a + (parseFloat(e.total) || 0), 0).toFixed(2) },
    camposOrdenes () {
      if (this.soloLectura) {
        return [
          { key: 'numero', label: 'No. de orden' },
          { key: 'fecha', label: 'Fecha y hora de solicitud' },
          { key: 'medico', label: 'Médico referido' },
          { key: 'total', label: 'Total' }
        ]
      }
      return [
        { key: 'numero', label: 'Orden' },
        { key: 'fecha', label: 'Fecha de solicitud' },
        { key: 'medico', label: 'Médico' },
        ...(this.verPrecios ? [{ key: 'total', label: 'Total' }] : []),
        { key: 'registrado_por', label: 'Ingresado por' }
      ]
    },
    camposDetalle () {
      if (this.soloLectura) return [{ key: 'nombre_examen', label: 'Examen' }, { key: 'total', label: 'Precio' }]
      return [
        { key: 'tipo_examen', label: 'Tipo' },
        { key: 'nombre_examen', label: 'Examen' },
        ...(this.verPrecios ? [{ key: 'total', label: 'Precio' }] : []),
        { key: 'revision', label: 'Revisión' },
        { key: 'acciones', label: '' }
      ]
    }
  },
  methods: {
    // Enfermera graduada: confirma el examen o lo marca incorrecto (se anula y hay que ingresar el correcto).
    async revisar (examen, revision) {
      if (revision === 'incorrecto') {
        const ok = await this.$bvModal.msgBoxConfirm(`¿Marcar "${examen.nombre_examen}" como incorrecto? Se anulará y no se cobrará; deberá ingresar el examen correcto.`, {
          title: 'Examen incorrecto', okTitle: 'Sí, es incorrecto', cancelTitle: 'No', okVariant: 'danger', centered: true
        })
        if (!ok) return
      }
      this.revisando = true
      try {
        const { data } = await axios.put(apiUrl + '/examenes/revisar', { id: examen.id, revision })
        this.$bvToast.toast(data.msg, { variant: revision === 'correcto' ? 'success' : 'warning', solid: true, autoHideDelay: 6000 })
        this.$emit('revisado')
      } catch (e) {
        this.$bvToast.toast((e.response && e.response.data && e.response.data.msg) || 'Ha ocurrido un error, por favor intente más tarde', { variant: 'danger', solid: true })
      } finally {
        this.revisando = false
      }
    }
  },
  watch: {
    // Al abrir otro paciente se selecciona su orden más reciente. Se ignora la lista vacía:
    // al recargar (p. ej. tras revisar) el padre vacía primero y no debe perderse la orden elegida.
    items (lista) { if (lista.length && !this.ordenes.some(o => o.clave === this.seleccionada)) this.seleccionada = null }
  }
}
</script>
