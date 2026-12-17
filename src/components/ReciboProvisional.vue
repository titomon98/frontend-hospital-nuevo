<template>
  <!-- Recibo provisional desde cualquier area (boton de la botonera). Emergencia usa los
       datos de la hoja de emergencia (igual que al egresar); las demas, /cuentas/reciboProvisional. -->
  <b-modal ref="modal-recibo-factura" title="Datos de facturación" no-close-on-backdrop>
    <b-alert :show="alertCountDownError" dismissible fade @dismissed="alertCountDownError=0" class="text-white bg-danger">
      <div class="iq-alert-text">{{ alertErrorText }}</div>
    </b-alert>
    <p v-if="reciboExpedienteId">El paciente no tiene datos de facturación. Ingréselos para generar el recibo provisional.</p>
    <p v-else>Confirme los datos de la factura para el recibo provisional.</p>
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
    // Venta libre: no tiene expediente; se piden factura y NIT (prellenado el comprador) solo para el recibo.
    async imprimirVentaLibre (venta) {
      if (venta.comprador === undefined) {
        try {
          venta = (await axios.get(apiUrl + `/venta_libre/${venta.id}`)).data
        } catch (error) {
          this.alertErrorText = 'No se pudo cargar la venta libre'
          this.showAlertError()
          return
        }
      }
      this.reciboData = {
        nombre: venta.comprador,
        concepto: 'Venta libre',
        idTexto: `VENTA LIBRE No.: ${venta.id}`,
        totalAPagar: Number(venta.total) || 0,
        totalExamenes: 0
      }
      this.reciboExpedienteId = null
      this.facturaRecibo.nombre_factura = venta.comprador || ''
      this.facturaRecibo.nit_factura = 'CF'
      this.$refs['modal-recibo-factura'].show()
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
