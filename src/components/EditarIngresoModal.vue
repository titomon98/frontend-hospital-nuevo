<template>
  <!-- Corregir fecha/hora de ingreso actual y tipo de paciente (enfermería, médicos y gerencia) -->
  <b-modal ref="modal" title="Editar fecha y hora de ingreso">
    <b-alert :show="!!error" variant="danger" dismissible @dismissed="error = ''">{{ error }}</b-alert>
    <p class="text-muted">
      Corrige el ingreso actual de <strong>{{ form.nombre }}</strong>. Se actualizará el
      expediente, la cuenta activa y el detalle de habitación (afecta el cobro).
    </p>
    <b-form-group label="Fecha de ingreso">
      <b-form-input type="date" v-model="form.fecha"></b-form-input>
    </b-form-group>
    <b-form-group label="Hora de ingreso">
      <b-form-input type="time" step="1" v-model="form.hora"></b-form-input>
    </b-form-group>
    <!-- En Emergencia no aplica: el cobro es el derecho de emergencia por horas. -->
    <b-form-group v-if="!emergencia" label="Tipo de paciente (define el cobro de habitación)">
      <b-form-select v-model="form.categoria" :options="categorias"></b-form-select>
    </b-form-group>
    <template #modal-footer>
      <b-button variant="primary" :disabled="enviando" @click="guardar">Guardar</b-button>
      <b-button variant="danger" @click="$refs.modal.hide()">Cancelar</b-button>
    </template>
  </b-modal>
</template>

<script>
import axios from 'axios'
import moment from 'moment'
import { mapGetters } from 'vuex'
import { apiUrl } from '../config/constant'

const CATEGORIA = { 'Ambulatorio': 'ambulatorio', 'Estudio de sueño': 'estudio', 'Quimioterapia': 'quimio', 'Hospitalización': 'hospitalizacion' }
// Par tipo_paciente/estudioDeSueno que espera el backend.
const PAYLOAD = {
  hospitalizacion: { tipo_paciente: '0', estudioDeSueno: 0 },
  ambulatorio: { tipo_paciente: '1', estudioDeSueno: 0 },
  estudio: { tipo_paciente: '0', estudioDeSueno: 1 },
  quimio: { tipo_paciente: '0', estudioDeSueno: 2 }
}

export default {
  name: 'EditarIngresoModal',
  props: { emergencia: { type: Boolean, default: false } },
  data () {
    return {
      form: { id: 0, nombre: '', fecha: '', hora: '', categoria: 'hospitalizacion' },
      error: '',
      enviando: false,
      categorias: [
        { value: 'hospitalizacion', text: 'Hospitalización' },
        { value: 'ambulatorio', text: 'Ambulatorio' },
        { value: 'estudio', text: 'Estudio de sueño' },
        { value: 'quimio', text: 'Quimioterapia' }
      ]
    }
  },
  computed: {
    ...mapGetters({ currentUser: 'currentUser' })
  },
  methods: {
    abrir (row) {
      const cuenta = row.cuentas && row.cuentas[0]
      // Las listas de enfermería ya traen la fecha formateada DD/MM/YYYY.
      const fecha = row.fecha_ingreso_reciente ? moment(row.fecha_ingreso_reciente, ['DD/MM/YYYY', 'YYYY-MM-DD']) : null
      this.form = {
        id: row.id,
        nombre: `${row.nombres} ${row.apellidos}`,
        fecha: fecha && fecha.isValid() ? fecha.format('YYYY-MM-DD') : '',
        hora: row.hora_ingreso_reciente ? String(row.hora_ingreso_reciente).substring(0, 8) : '',
        categoria: CATEGORIA[cuenta && cuenta.tipo_paciente] || 'hospitalizacion'
      }
      this.error = ''
      this.$refs.modal.show()
    },
    guardar () {
      if (!this.form.fecha || !this.form.hora) {
        this.error = 'La fecha y la hora son obligatorias'
        return
      }
      this.enviando = true
      axios.put(apiUrl + '/expedientes/editarIngresoActual', {
        id_expediente: this.form.id,
        fecha: this.form.fecha,
        hora: this.form.hora,
        ...(this.emergencia ? {} : PAYLOAD[this.form.categoria]),
        user: this.currentUser.user,
        user_type: this.currentUser.user_type
      })
        .then(() => {
          this.$refs.modal.hide()
          this.$emit('guardado', 'La fecha y hora de ingreso se actualizaron correctamente')
        })
        .catch((e) => { this.error = e.response?.data?.msg || 'Ha ocurrido un error, por favor intente más tarde' })
        .finally(() => { this.enviando = false })
    }
  }
}
</script>
