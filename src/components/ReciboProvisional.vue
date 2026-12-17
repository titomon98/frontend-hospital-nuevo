<template>
  <!-- Recibo provisional desde cualquier area (boton de la botonera). Emergencia usa los
       datos de la hoja de emergencia (igual que al egresar); las demas, /cuentas/reciboProvisional. -->
  <b-modal ref="modal-recibo-factura" title="Datos de facturación" no-close-on-backdrop>
    <b-alert :show="alertCountDownError" dismissible fade @dismissed="alertCountDownError=0" class="text-white bg-danger">
      <div class="iq-alert-text">{{ alertErrorText }}</div>
    </b-alert>
    <p>El paciente no tiene datos de facturación. Ingréselos para generar el recibo provisional.</p>
    <b-form @submit="$event.preventDefault()">
      <b-form-group label="Factura a nombre de:">
        <b-form-input v-model.trim="facturaRecibo.nombre_factura" placeholder="Nombre para la factura"></b-form-input>
      </b-form-group>
      <b-form-group label="NIT:">
        <b-form-input v-model.trim="facturaRecibo.nit_factura" placeholder="NIT (o CF)"></b-form-input>
      </b-form-group>
    </b-form>
    <template #modal-footer="{}">
      <b-button variant="primary" @click="confirmarFacturaRecibo()">Generar recibo</b-button>
    </template>
  </b-modal>
</template>

<script>
import axios from 'axios'
import { mapGetters } from 'vuex'
import { apiUrl } from '../config/constant'
import reciboEmergenciaMixin from '../mixins/reciboEmergenciaMixin'

export default {
  name: 'ReciboProvisional',
  mixins: [reciboEmergenciaMixin],
  data () {
    return { alertErrorText: '', alertCountDownError: 0 }
  },
  computed: {
    ...mapGetters({ currentUser: 'currentUser' })
  },
  methods: {
    showAlertError () {
      this.$bvModal.msgBoxOk(this.alertErrorText, { title: 'Recibo provisional', centered: true })
    },
    async imprimir (idExpediente, emergencia = false) {
      try {
        const ruta = emergencia ? `/consumos/hojaEmergencia/${idExpediente}` : `/cuentas/reciboProvisional/${idExpediente}`
        const { data } = await axios.get(apiUrl + ruta)
        this.prepararReciboProvisional(data, idExpediente)
      } catch (error) {
        this.alertErrorText = (error.response && error.response.data && error.response.data.msg) || 'No se pudo generar el recibo provisional'
        this.showAlertError()
      }
    }
  }
}
</script>
