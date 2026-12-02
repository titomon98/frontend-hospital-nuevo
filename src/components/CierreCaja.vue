<template>
  <div class="mt-3">
    <!-- Cierre de caja (3:00 PM): lo hace caja/administración/gerencia y lo valida
         Gerencia o Administración con su usuario y contraseña. -->
    <div class="d-flex align-items-center flex-wrap">
      <h5 class="mb-2 mr-3">Cierres de caja</h5>
      <b-button v-if="puedeCerrar && !cierreDelDia" size="sm" variant="success" class="mb-2" @click="abrir(false)">
        <i class="ri-lock-line"></i> Cerrar caja del {{ fechaTexto(fecha) }}
      </b-button>
      <template v-if="cierreDelDia">
        <b-badge variant="secondary" class="mb-2 mr-2 p-2">Caja del {{ fechaTexto(fecha) }} cerrada por {{ cierreDelDia.created_by }}</b-badge>
        <b-button v-if="puedeCorregir" size="sm" variant="warning" class="mb-2" @click="abrir(true)">
          <i class="ri-edit-line"></i> Corregir cierre
        </b-button>
      </template>
    </div>
    <small class="text-muted d-block mb-2">El corte de cada día va de las 3:00 PM del día anterior a las 2:59 PM de ese día.</small>
    <b-table small striped responsive :items="cierres" :fields="campos" show-empty empty-text="Sin cierres registrados">
      <template #cell(fecha)="d">{{ fechaTexto(d.value) }}</template>
      <template #cell(createdAt)="d">{{ horaGT(d.value) }}</template>
      <template #cell(corregido_por)="d">
        <span v-if="d.value">{{ d.value }} ({{ horaGT(d.item.updatedAt) }}, antes {{ q(d.item.total_anterior) }})</span>
      </template>
    </b-table>

    <b-modal ref="modal-cierre" :title="corregir ? 'Corregir cierre de caja' : 'Cerrar caja'" @hidden="limpiar()">
      <b-alert :show="!!error" variant="danger">{{ error }}</b-alert>
      <p>Corte del <strong>{{ fechaTexto(fecha) }}</strong> ({{ area }}). Debe validarlo Gerencia o Administración.</p>
      <p v-if="corregir" class="text-muted">Se recalcularán los montos del corte y se guardará el total anterior.</p>
      <b-form @submit.prevent="cerrar()">
        <b-form-group label="Usuario de Gerencia/Administración:">
          <b-form-input v-model.trim="usuario" autocomplete="off"></b-form-input>
        </b-form-group>
        <b-form-group label="Contraseña:">
          <b-form-input v-model="password" type="password" autocomplete="new-password"></b-form-input>
        </b-form-group>
      </b-form>
      <template #modal-footer>
        <b-button variant="primary" :disabled="guardando || !usuario || !password" @click="cerrar()">{{ corregir ? 'Validar y corregir' : 'Validar y cerrar' }}</b-button>
        <b-button variant="danger" @click="$refs['modal-cierre'].hide()">Cancelar</b-button>
      </template>
    </b-modal>
  </div>
</template>
<script>
import axios from 'axios'
import moment from 'moment'
import { mapGetters } from 'vuex'
import { apiUrl } from '../config/constant'

const q = (v) => 'Q' + (parseFloat(v) || 0).toFixed(2)
// Mismos roles que el backend (cierresCajaController): hacen el cierre / validan y corrigen.
const HACEN = { hospital: [1, 3, 7], laboratorio: [2, 4, 8] }
const VALIDAN = { hospital: [1, 3], laboratorio: [2, 4] }

export default {
  name: 'CierreCaja',
  props: {
    area: { type: String, required: true }, // hospital | laboratorio
    fecha: { type: String, default: null } // YYYY-MM-DD
  },
  data () {
    return {
      cierres: [],
      usuario: '',
      password: '',
      error: '',
      guardando: false,
      corregir: false,
      campos: [
        { key: 'fecha', label: 'Corte del día' },
        { key: 'createdAt', label: 'Hora de cierre' },
        { key: 'created_by', label: 'Realizó' },
        { key: 'validado_por', label: 'Validó' },
        { key: 'cantidad_cuentas', label: 'Cuentas' },
        ...['efectivo', 'tarjeta', 'recargoTarjeta', 'deposito', 'cheque', 'seguro', 'transferencia']
          .map(k => ({ key: k, label: k === 'recargoTarjeta' ? 'Recargo' : k.charAt(0).toUpperCase() + k.slice(1), formatter: q })),
        { key: 'total', label: 'Total', formatter: q },
        { key: 'corregido_por', label: 'Corrección' }
      ]
    }
  },
  computed: {
    ...mapGetters(['currentUser']),
    tipoUsuario () { return this.currentUser && this.currentUser.user_type },
    puedeCerrar () { return !!this.fecha && HACEN[this.area].includes(this.tipoUsuario) },
    puedeCorregir () { return !!this.fecha && VALIDAN[this.area].includes(this.tipoUsuario) },
    // Ya cerrado: solo se permite corregir (Gerencia/Administración).
    cierreDelDia () { return this.cierres.find(c => c.fecha === this.fecha) || null }
  },
  mounted () {
    this.cargar()
  },
  methods: {
    q,
    fechaTexto (f) { return f ? moment(f, 'YYYY-MM-DD').format('DD/MM/YYYY') : '' },
    // createdAt viene en UTC: se muestra en hora de Guatemala (GMT-6).
    horaGT (f) { return f ? moment.utc(f).utcOffset(-360).format('DD/MM/YYYY hh:mm A') : '' },
    async cargar () {
      try {
        this.cierres = (await axios.get(apiUrl + '/cierresCaja/list', { params: { area: this.area } })).data
      } catch (e) {
        console.error('Error cargando cierres de caja:', e)
      }
    },
    abrir (corregir) {
      this.limpiar()
      this.corregir = corregir
      this.$refs['modal-cierre'].show()
    },
    limpiar () {
      this.usuario = ''
      this.password = ''
      this.error = ''
    },
    async cerrar () {
      if (this.guardando || !this.usuario || !this.password) return
      this.guardando = true
      this.error = ''
      try {
        const r = await axios.post(apiUrl + '/cierresCaja/cerrar', {
          area: this.area,
          fecha: this.fecha,
          usuario_valida: this.usuario,
          password_valida: this.password,
          corregir: this.corregir
        })
        this.$refs['modal-cierre'].hide()
        this.$bvToast.toast(`${this.corregir ? 'Cierre corregido' : 'Caja cerrada'}. Total: ${q(r.data.total)}`, { title: 'Cierre de caja', variant: 'success', solid: true })
        this.cargar()
      } catch (e) {
        this.error = (e.response && e.response.data && e.response.data.msg) || 'Ha ocurrido un error, por favor intente más tarde'
      } finally {
        this.guardando = false
      }
    }
  }
}
</script>
