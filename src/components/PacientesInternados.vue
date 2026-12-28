<template>
  <!-- Caja: pacientes que estan ahorita en el hospital, para informar a las visitas. Solo lectura. -->
  <div>
    <b-row class="mb-3">
      <b-col md="6"><b-input v-model="filtro" placeholder="Buscar por nombre, habitación o médico..." /></b-col>
      <b-col md="6" class="text-right"><b-button variant="primary" size="sm" @click="cargar">Actualizar</b-button></b-col>
    </b-row>
    <b-table :items="pacientes" :fields="campos" :filter="filtro" :busy="cargando" responsive hover small show-empty
      :empty-text="emergencia ? 'No hay pacientes en emergencia' : 'No hay pacientes hospitalizados'" empty-filtered-text="Sin resultados">
      <template #cell(ingreso)="row">{{ fechaIngreso(row.item) }}</template>
    </b-table>
  </div>
</template>

<script>
import axios from 'axios'
import moment from 'moment'
import { apiUrl } from '../config/constant'

const AREA = { 1: 'Hospitalización', 3: 'Quirófano', 4: 'Intensivo', 5: 'Emergencia' }

export default {
  name: 'PacientesInternados',
  props: {
    emergencia: { type: Boolean, default: false } // true: solo emergencia; false: el resto de áreas
  },
  data () {
    return {
      pacientes: [],
      filtro: '',
      cargando: false,
      campos: [
        { key: 'paciente', label: 'Paciente', sortable: true },
        { key: 'habitacion', label: 'Habitación', sortable: true },
        { key: 'area', label: 'Área', sortable: true },
        { key: 'medico', label: 'Médico', sortable: true },
        { key: 'ingreso', label: 'Fecha de ingreso' }
      ]
    }
  },
  mounted () { this.cargar() },
  methods: {
    async cargar () {
      this.cargando = true
      try {
        const { data } = await axios.get(apiUrl + '/expedientes/listPacientesActivos', { params: { page: 1, limit: 1000, criterio: 'nombres', order: 'ASC' } })
        this.pacientes = data.data.filter((p) => (Number(p.estado) % 90 === 5) === this.emergencia).map((p) => ({
          ...p,
          paciente: `${p.nombres || ''} ${p.apellidos || ''}`.trim(),
          habitacion: p.habitacion || 'Sin habitación',
          area: AREA[Number(p.estado) % 90] || '',
          medico: (p.medico && p.medico.nombre) || ''
        }))
      } finally {
        this.cargando = false
      }
    },
    fechaIngreso (p) {
      if (!p.fecha_ingreso_reciente) return ''
      const m = moment(`${p.fecha_ingreso_reciente} ${p.hora_ingreso_reciente || ''}`.trim())
      return p.hora_ingreso_reciente ? m.format('DD/MM/YYYY h:mm a') : m.format('DD/MM/YYYY')
    }
  }
}
</script>
