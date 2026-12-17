<template>
  <!-- Total a pagar al egresar (solo Gerencia y Administracion). Solo se cierra con el boton. -->
  <b-modal ref="modal" title="Total a pagar del paciente" centered ok-only ok-title="Entendido"
           no-close-on-backdrop no-close-on-esc hide-header-close @hidden="$emit('cerrado')">
    <div v-if="d">
      <p class="mb-3">Paciente: <b>{{ nombre }}</b></p>
      <table class="table table-sm mb-2">
        <tbody>
          <tr><td>Hospital</td><td class="text-right">Q{{ q(d.hospital.pendiente) }}</td></tr>
          <tr><td>Honorarios médicos</td><td class="text-right">Q{{ q(d.honorarios.pendiente) }}</td></tr>
          <tr v-if="d.laboratorio.pendiente > 0">
            <td>Laboratorio <small class="text-muted">(se cobra en caja de laboratorio)</small></td>
            <td class="text-right">Q{{ q(d.laboratorio.pendiente) }}</td>
          </tr>
          <tr class="font-weight-bold" style="font-size: 1.2rem">
            <td>Total a pagar</td><td class="text-right">Q{{ q(total) }}</td>
          </tr>
        </tbody>
      </table>
      <small v-if="d.descuento > 0" class="text-muted">Incluye descuento de Q{{ q(d.descuento) }} en hospital.</small>
    </div>
  </b-modal>
</template>

<script>
import axios from 'axios'
import { mapGetters } from 'vuex'
import { apiUrl } from '../config/constant'

export default {
  name: 'TotalEgresoModal',
  data () {
    return { d: null, nombre: '' }
  },
  computed: {
    ...mapGetters({ currentUser: 'currentUser' }),
    total () {
      return this.d.hospital.pendiente + this.d.honorarios.pendiente + this.d.laboratorio.pendiente
    }
  },
  methods: {
    q (n) {
      return (parseFloat(n) || 0).toFixed(2)
    },
    // Despues de egresar: muestra lo pendiente de la cuenta (mismo calculo que el cobro en Caja).
    // Devuelve true si se mostro (al cerrarse emite 'cerrado').
    async mostrar (idCuenta, nombre) {
      if (!idCuenta || ![1, 3].includes(Number(this.currentUser && this.currentUser.user_type))) return false
      try {
        const { data } = await axios.get(apiUrl + `/cuentas/desgloseCobro/${idCuenta}`)
        this.d = data
        this.nombre = nombre
        this.$refs.modal.show()
        return true
      } catch (error) {
        console.error('No se pudo obtener el total a pagar:', error)
        return false
      }
    }
  }
}
</script>
