<template>
  <div>
    <b-alert :show="!!error" variant="danger" dismissible @dismissed="error = ''" class="text-white bg-danger">{{ error }}</b-alert>
    <b-alert :show="!!aviso" variant="success" dismissible @dismissed="aviso = ''">{{ aviso }}</b-alert>
    <p class="text-muted mb-2">
      Ver y corregir con qué método se registró cada pago de una cuenta cobrada (hospital).
      El total no cambia: solo se mueven montos entre efectivo, tarjeta, depósito, cheque y transferencia.
    </p>
    <b-input-group v-if="!fecha" class="mb-3" style="max-width: 600px">
      <b-form-input v-model="busqueda" placeholder="Nombre del paciente o número de cuenta" @keyup.enter="buscar"></b-form-input>
      <b-input-group-append><b-button variant="info" @click="buscar">Buscar</b-button></b-input-group-append>
    </b-input-group>
    <b-table v-if="resultados.length" small hover :items="resultados" :fields="camposResultados" class="mb-3">
      <template #cell(paciente)="row">{{ (row.item.expediente || {}).nombres }} {{ (row.item.expediente || {}).apellidos }}</template>
      <template #cell(accion)="row"><b-button size="sm" variant="primary" @click="abrir(row.item.id)">Ver pagos</b-button></template>
    </b-table>

    <div v-if="cargando" class="text-center my-3"><b-spinner small></b-spinner> Cargando...</div>
    <template v-else-if="detalle">
      <h5>Cuenta {{ detalle.cuenta.numero }} — {{ detalle.cuenta.paciente }} ({{ detalle.cuenta.expediente }})</h5>
      <p class="mb-2">
        Total pagado: <strong>Q{{ q(detalle.cuenta.total_pagado) }}</strong>
        <span v-if="detalle.cuenta.dia_corte"> · Corte del {{ dia(detalle.cuenta.dia_corte) }}</span>
      </p>
      <b-table small bordered :items="filas" :fields="camposPagos" show-empty empty-text="La cuenta no tiene pagos registrados">
        <template v-for="m in metodos" v-slot:[`cell(${m})`]="row">
          <b-form-input v-if="row.item._editando" :key="m" v-model="row.item._nuevo[m]" type="number" min="0" step="0.01" size="sm" style="max-width: 110px"></b-form-input>
          <span v-else :key="m">{{ q(row.item[m]) }}</span>
        </template>
        <template #cell(accion)="row">
          <b-button v-if="!row.item._editando" size="sm" variant="warning" @click="editar(row.item)">Corregir</b-button>
          <template v-else>
            <div class="small mb-1" :class="cuadra(row.item) ? 'text-success' : 'text-danger'">
              Suma: Q{{ q(sumaNueva(row.item)) }} / Q{{ q(sumaOriginal(row.item)) }}
            </div>
            <b-form-input v-model="row.item._motivo" size="sm" placeholder="Motivo (obligatorio)" class="mb-1"></b-form-input>
            <b-button size="sm" variant="success" class="mr-1" :disabled="guardando || !cuadra(row.item) || !row.item._motivo" @click="guardar(row.item)">Guardar</b-button>
            <b-button size="sm" variant="secondary" @click="row.item._editando = false">Cancelar</b-button>
          </template>
        </template>
      </b-table>
      <h6 class="mt-3">Correcciones anteriores</h6>
      <b-table small :items="detalle.correcciones" :fields="camposCorrecciones" show-empty empty-text="Sin correcciones">
        <template #cell(cambio)="row">
          <div v-for="m in cambiados(row.item)" :key="m">{{ etiquetas[m] }}: Q{{ q(row.item.antes[m]) }} → Q{{ q(row.item.despues[m]) }}</div>
        </template>
      </b-table>
    </template>
  </div>
</template>

<script>
import axios from 'axios'
import { apiUrl } from '../../../config/constant'

const METODOS = ['efectivo', 'tarjeta', 'deposito', 'cheque', 'transferencia']
const ETIQUETAS = { efectivo: 'Efectivo', tarjeta: 'Tarjeta', deposito: 'Depósito', cheque: 'Cheque', transferencia: 'Transferencia' }
const num = (v) => parseFloat(v) || 0
const r2 = (n) => Math.round(n * 100) / 100

// Gerencia: ver y corregir la forma de pago de los cobros del hospital (detalle_pago_cuentas).
export default {
  name: 'FormasPago',
  // Con fecha (YYYY-MM-DD) lista los cobros de ese corte en lugar del buscador (Corregir cierre).
  props: { fecha: { type: String, default: null } },
  data () {
    return {
      busqueda: '',
      resultados: [],
      detalle: null,
      filas: [],
      cargando: false,
      guardando: false,
      error: '',
      aviso: '',
      metodos: METODOS,
      etiquetas: ETIQUETAS,
      camposResultados: [
        { key: 'numero', label: 'Cuenta' },
        { key: 'paciente', label: 'Paciente' },
        ...(this.fecha ? METODOS.map(m => ({ key: m, label: ETIQUETAS[m], formatter: (v, k, c) => 'Q' + num((c.detalle_pago_cuentas || []).reduce((a, p) => a + num(p[m]), 0)).toFixed(2) })) : []),
        { key: 'total_pagado', label: 'Total pagado' },
        { key: 'accion', label: '' }
      ],
      camposPagos: [
        { key: 'categoria', label: 'Rubro' },
        ...METODOS.map(m => ({ key: m, label: ETIQUETAS[m] })),
        { key: 'seguro', label: 'Seguro', formatter: v => 'Q' + num(v).toFixed(2) },
        { key: 'total', label: 'Total', formatter: v => 'Q' + num(v).toFixed(2) },
        { key: 'accion', label: '' }
      ],
      camposCorrecciones: [
        { key: 'createdAt', label: 'Fecha', formatter: v => new Date(v).toLocaleString('es-GT', { timeZone: 'America/Guatemala' }) },
        { key: 'created_by', label: 'Corrigió' },
        { key: 'cambio', label: 'Cambio' },
        { key: 'motivo', label: 'Motivo' }
      ]
    }
  },
  mounted () {
    if (this.fecha) this.cobrosDelCorte()
  },
  methods: {
    async cobrosDelCorte () {
      try {
        this.resultados = (await axios.get(apiUrl + '/cuentas/listCortesPerDate', { params: { fecha_corte: this.fecha } })).data
        if (!this.resultados.length) this.error = 'No hay cobros en el corte de ese día'
      } catch (e) {
        this.error = this.mensaje(e)
      }
    },
    q (v) { return num(v).toFixed(2) },
    dia (d) { return d.split('-').reverse().join('/') },
    mensaje (e) { return (e.response && e.response.data && e.response.data.msg) || 'Ha ocurrido un error, por favor intente más tarde' },
    sumaOriginal (fila) { return r2(METODOS.reduce((a, m) => a + num(fila[m]), 0)) },
    sumaNueva (fila) { return r2(METODOS.reduce((a, m) => a + num(fila._nuevo[m]), 0)) },
    cuadra (fila) { return this.sumaNueva(fila) === this.sumaOriginal(fila) },
    cambiados (c) { return METODOS.filter(m => num(c.antes[m]) !== num(c.despues[m])) },
    async buscar () {
      this.error = ''
      try {
        const { data } = await axios.get(apiUrl + '/cuentas/payList', { params: { search: this.busqueda.toLowerCase(), page: 1, limit: 10, criterio: 'createdAt', order: 'desc' } })
        this.resultados = (data && data.data) || []
        if (!this.resultados.length) this.error = 'No se encontraron cuentas cobradas con esa búsqueda'
      } catch (e) {
        this.error = this.mensaje(e)
      }
    },
    async abrir (id) {
      this.cargando = true
      this.error = ''
      try {
        const { data } = await axios.get(apiUrl + '/cierresCaja/pagos', { params: { id_cuenta: id } })
        this.detalle = data
        this.filas = data.pagos.map(p => ({ ...p, _editando: false, _motivo: '', _nuevo: {} }))
      } catch (e) {
        this.error = this.mensaje(e)
      } finally {
        this.cargando = false
      }
    },
    editar (fila) {
      fila._nuevo = Object.fromEntries(METODOS.map(m => [m, num(fila[m])]))
      fila._motivo = ''
      fila._editando = true
    },
    async guardar (fila) {
      const cambio = METODOS.filter(m => num(fila._nuevo[m]) !== num(fila[m])).map(m => `${ETIQUETAS[m]}: Q${this.q(fila[m])} → Q${this.q(fila._nuevo[m])}`).join(', ')
      const ok = await this.$bvModal.msgBoxConfirm(`¿Corregir el pago de ${fila.categoria || 'la cuenta'}? ${cambio}. Si el corte de esa cuenta ya estaba cerrado, se recalcula y queda pendiente de validación.`, {
        title: 'Corregir forma de pago', okTitle: 'Sí, corregir', cancelTitle: 'No', okVariant: 'warning', centered: true
      })
      if (!ok) return
      this.guardando = true
      this.error = ''
      try {
        const { data } = await axios.put(apiUrl + '/cierresCaja/formaPago', { id_pago: fila.id, motivo: fila._motivo, ...Object.fromEntries(METODOS.map(m => [m, num(fila._nuevo[m])])) })
        this.aviso = 'Forma de pago corregida.' + (data.cierres_recalculados.length ? ` El cierre de ${data.cierres_recalculados.join(' y ')} del ${this.dia(data.dia_corte)} se recalculó y falta validarlo.` : '')
        this.$emit('corregido')
        if (this.fecha) this.cobrosDelCorte()
        await this.abrir(this.detalle.cuenta.id)
      } catch (e) {
        this.error = this.mensaje(e)
      } finally {
        this.guardando = false
      }
    }
  }
}
</script>
