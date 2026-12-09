<template>
  <b-form-group v-if="esGerencia" label="Fecha y hora de realización:" description="Solo Gerencia, si el examen se ingresa tarde. Vacío = ahora.">
    <b-form-input type="datetime-local" :value="value" :max="ahora" @change="cambiar" />
  </b-form-group>
</template>

<script>
import axios from 'axios'
import { apiUrl } from '../config/constant'
import { mapGetters } from 'vuex'

// Examen ingresado tarde: Gerencia indica cuándo se realizó y el precio (normal o
// extraordinario) se calcula con esa fecha (el backend lo vuelve a calcular al guardar).
// Al cambiarla, emite 'repreciar' con los exámenes ya seleccionados a su nuevo precio.
export default {
  name: 'FechaRealizacionExamen',
  props: {
    value: { type: String, default: '' },
    seleccionados: { type: Array, default: () => [] }
  },
  computed: {
    ...mapGetters(['currentUser']),
    esGerencia () { return [1, 2].includes(Number(this.currentUser && this.currentUser.user_type)) },
    ahora () { return new Date(Date.now() - 6 * 3600 * 1000).toISOString().slice(0, 16) } // GT
  },
  methods: {
    async cambiar (fecha) {
      this.$emit('input', fecha || '')
      if (!this.seleccionados.length) return
      try {
        const { data } = await axios.get(apiUrl + '/examenesAlmacenados/getSearch', { params: { fecha: fecha || undefined } })
        const precio = new Map(data.map(e => [e.id, e.precio_normal]))
        this.$emit('repreciar', this.seleccionados.map(e => ({ ...e, precio_normal: precio.has(e.id) ? precio.get(e.id) : e.precio_normal })))
      } catch (e) {
        console.error('Error al recalcular precios:', e)
      }
    }
  }
}
</script>
