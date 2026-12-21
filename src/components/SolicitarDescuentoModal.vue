<template>
  <!-- Solicitar descuento con el paciente aun internado (gerencia/administracion, desde la
       botonera de los 4 grandes). Lo valida gerencia en Validar descuentos; al egreso se resta. -->
  <b-modal ref="modal" title="Solicitar descuento" @hidden="limpiar">
    <b-alert :show="error !== ''" variant="danger" class="text-white bg-danger">{{ error }}</b-alert>
    <h6 class="my-3">¿Desea solicitar un descuento para: {{ nombre }}?</h6>
    <p v-if="cuenta.solicitudDescuento === 1" class="text-success">
      <strong>Esta cuenta ya tiene un descuento validado de {{ etiquetaDescuento(cuenta.tipoDescuento, cuenta.descuento) }}.</strong>
    </p>
    <template v-else>
      <p v-if="cuenta.solicitudDescuento === 2" class="text-danger">
        Ya hay una solicitud pendiente de {{ etiquetaDescuento(cuenta.tipoDescuento, cuenta.descuento) }}; si solicita otra la reemplaza.
      </p>
      <b-form-radio-group v-model="tipoDescuento" :options="tiposDescuento" class="mb-2"></b-form-radio-group>
      <b-input type="number" v-model="valor" min="0" :placeholder="tipoDescuento === 1 ? 'Monto del descuento en Q' : 'Porcentaje de descuento'" />
      <h6 class="mt-3">Total de la cuenta a la fecha: Q{{ cuenta.cargos.toFixed(2) }}</h6>
      <h6><strong>Descuento solicitado: Q{{ monto.toFixed(2) }}</strong></h6>
      <small class="text-muted">El total final se calcula al egreso; el porcentaje se aplica sobre ese total.</small>
    </template>
    <template #modal-footer="{}">
      <b-button v-if="cuenta.solicitudDescuento !== 1" variant="primary" :disabled="enviando" @click="solicitar()">Solicitar</b-button>
      <b-button variant="danger" @click="$refs.modal.hide()">Cancelar</b-button>
    </template>
  </b-modal>
</template>

<script>
import axios from 'axios'
import { apiUrl } from '../config/constant'
import { TIPOS_DESCUENTO, montoDescuento, errorDescuento, etiquetaDescuento } from '../Utils/descuento'

const CUENTA_VACIA = { idCuenta: null, cargos: 0, solicitudDescuento: 0, descuento: 0, tipoDescuento: 0 }

export default {
  name: 'SolicitarDescuentoModal',
  data () {
    return { nombre: '', cuenta: { ...CUENTA_VACIA }, tiposDescuento: TIPOS_DESCUENTO, tipoDescuento: 0, valor: '', error: '', enviando: false }
  },
  computed: {
    monto () { return montoDescuento(this.cuenta.cargos, this.tipoDescuento, this.valor) }
  },
  methods: {
    etiquetaDescuento,
    async abrir (paciente) {
      try {
        const { data } = await axios.get(apiUrl + `/cuentas/reciboProvisional/${paciente.id}`)
        this.cuenta = { ...CUENTA_VACIA, ...data }
        this.nombre = data.nombre
        this.$refs.modal.show()
      } catch (e) {
        this.$bvModal.msgBoxOk((e.response && e.response.data && e.response.data.msg) || 'No se pudo cargar la cuenta del paciente', { title: 'Solicitar descuento', centered: true })
      }
    },
    async solicitar () {
      this.error = errorDescuento(this.cuenta.cargos, this.tipoDescuento, this.valor)
      if (this.error) return
      this.enviando = true
      try {
        await axios.post(apiUrl + '/cuentas/requestDiscount', {
          form: { id: this.cuenta.idCuenta, solicitud_descuento: 2, descuento: parseFloat(this.valor), tipo_descuento: this.tipoDescuento }
        })
        this.$refs.modal.hide()
        this.$bvModal.msgBoxOk('Descuento solicitado. Gerencia lo valida en Validar descuentos.', { title: 'Solicitar descuento', centered: true })
      } catch (e) {
        this.error = (e.response && e.response.data && e.response.data.msg) || 'No se pudo solicitar el descuento'
      } finally {
        this.enviando = false
      }
    },
    limpiar () {
      this.cuenta = { ...CUENTA_VACIA }
      this.tipoDescuento = 0
      this.valor = ''
      this.error = ''
    }
  }
}
</script>
