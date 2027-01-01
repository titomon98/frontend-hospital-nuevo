<template>
  <!-- Casilla de Usuarios (crear y editar): pone el tipo Médicos internos y liga su registro de médico para cobrar sus Q25. -->
  <div class="col-md-12 mb-3">
    <b-form-checkbox v-model="esInterno" switch>Es médico interno</b-form-checkbox>
    <small class="text-muted">Se cobran Q25.00 a su nombre cuando ingresa a un paciente a Hospitalización o cuando se traslada desde Emergencia. No aplica en ambulatorio, quimioterapia ni estudio de sueño.</small>
    <div v-if="esInterno" class="mt-2">
      <b-form-radio-group
        v-model="form.medico_nuevo"
        stacked
        :options="[
          { value: false, text: 'Ya está en el catálogo de médicos' },
          { value: true, text: 'No está: registrarlo con el nombre de este usuario' }
        ]"
      ></b-form-radio-group>
      <v-select v-if="!form.medico_nuevo" v-model="form.medico" :options="medicos" label="nombre" placeholder="Seleccione el médico" class="mt-2">
        <template #no-options>No aparece ningún médico con ese nombre</template>
      </v-select>
    </div>
  </div>
</template>
<script>
import axios from 'axios'
import { apiUrl } from '../config/constant'

export default {
  name: 'MedicoInterno',
  props: { form: { type: Object, required: true }, tipos: { type: Array, required: true } },
  data () {
    return { medicos: [] }
  },
  computed: {
    esInterno: {
      get () { return !!this.form.userType && Number(this.form.userType.id) === 11 },
      set (si) { this.form.userType = si ? this.tipos.find(t => t.id === 11) : null }
    }
  },
  mounted () {
    axios.get(apiUrl + '/medicos/getSearch')
      .then(({ data }) => {
        this.medicos = data
        if (this.form.id_medico) this.form.medico = data.find(m => m.id === this.form.id_medico) || null
      })
      .catch(() => this.$bvModal.msgBoxOk('No se pudo cargar el catálogo de médicos.', { centered: true }))
  }
}
</script>
