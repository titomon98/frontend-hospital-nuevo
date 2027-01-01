<template>
  <div class="mt-3">
    <!-- Cierre de caja (3:00 PM) en dos pasos, cada quien desde su computadora:
         1) Caja (o administración/gerencia) cierra; 2) Gerencia o Administración valida con su contraseña. -->
    <div class="d-flex align-items-center flex-wrap">
      <h5 class="mb-2 mr-3">{{ titulo }}</h5>
      <b-button v-if="puedeCerrar && !cierreDelDia" size="sm" variant="success" class="mb-2" :disabled="guardando" @click="cerrar()">
        <i class="ri-lock-line"></i> Cerrar {{ area === 'honorarios' ? 'honorarios' : 'caja' }} del {{ fechaTexto(fecha) }}
      </b-button>
      <template v-if="cierreDelDia">
        <b-badge :variant="cierreDelDia.validado_por ? 'success' : 'warning'" class="mb-2 mr-2 p-2">
          Caja del {{ fechaTexto(fecha) }} cerrada por {{ cierreDelDia.created_by }} —
          {{ cierreDelDia.validado_por ? 'validada por ' + cierreDelDia.validado_por : 'pendiente de validación' }}
        </b-badge>
        <b-button v-if="puedeValidar && !cierreDelDia.validado_por" size="sm" variant="primary" class="mb-2 mr-2" @click="abrir(cierreDelDia, false)">
          <i class="ri-check-line"></i> Validar cierre
        </b-button>
        <b-button v-if="puedeValidar" size="sm" variant="warning" class="mb-2" @click="abrir(cierreDelDia, true)">
          <i class="ri-edit-line"></i> Corregir cierre
        </b-button>
      </template>
      <b-button v-if="puedeCerrar" size="sm" variant="info" class="mb-2 ml-2" @click="abrirNotas(fecha)">
        <i class="ri-sticky-note-line"></i> Notas del {{ fechaTexto(fecha) }}
      </b-button>
    </div>
    <small class="text-muted d-block mb-2">El corte de cada día va de las 3:00 PM del día anterior a las 2:59 PM de ese día. Se puede cerrar desde las 2:30 PM y validar desde las 3:00 PM.</small>
    <b-table small striped responsive :items="cierres" :fields="campos" show-empty empty-text="Sin cierres registrados">
      <template #cell(fecha)="d">{{ fechaTexto(d.value) }}</template>
      <template #cell(createdAt)="d">{{ horaGT(d.value) }}</template>
      <template #cell(validado_por)="d">
        <span v-if="d.value">{{ d.value }} ({{ horaGT(d.item.fecha_validacion) }})</span>
        <template v-else>
          <b-badge variant="warning">Pendiente</b-badge>
          <b-button v-if="puedeValidar" size="sm" variant="primary" class="ml-1 py-0" @click="abrir(d.item, false)">Validar</b-button>
        </template>
      </template>
      <template #cell(corregido_por)="d">
        <span v-if="d.value">{{ d.value }} (antes {{ q(d.item.total_anterior) }})</span>
      </template>
      <template #cell(tiene_nota)="d">
        <b-button v-if="d.value" size="sm" variant="info" class="py-0" @click="abrirNotas(d.item.fecha)">Ver</b-button>
      </template>
    </b-table>

    <b-modal ref="modal-cierre" :size="corregir ? 'xl' : 'md'" :title="corregir ? 'Corregir cierre de caja' : 'Validar cierre de caja'" @hidden="limpiar()">
      <b-alert :show="!!error" variant="danger">{{ error }}</b-alert>
      <template v-if="seleccionado">
        <p class="mb-1">Corte del <strong>{{ fechaTexto(seleccionado.fecha) }}</strong> ({{ area }}), cerrado por <strong>{{ seleccionado.created_by }}</strong> el {{ horaGT(seleccionado.createdAt) }}.</p>
        <p class="mb-2">Total: <strong>{{ q(seleccionado.total) }}</strong> ({{ seleccionado.cantidad_cuentas }} cuentas)</p>
        <template v-if="corregir">
          <template v-if="area !== 'laboratorio'">
            <h6>1. Corregir la forma de pago (si hace falta)</h6>
            <formas-pago :key="seleccionado.fecha" :fecha="seleccionado.fecha" @corregido="cargar()" />
            <h6 class="mt-3">2. Recalcular y validar el cierre</h6>
          </template>
          <p class="text-muted">Se recalcularán los montos del corte y el cierre quedará validado por usted.</p>
        </template>
      </template>
      <b-form @submit.prevent="validar()">
        <!-- Para que el navegador no asocie la contraseña a otro usuario guardado. -->
        <input type="text" autocomplete="username" :value="currentUser && currentUser.user" hidden>
        <b-form-group :label="'Contraseña de ' + (currentUser && currentUser.user) + ':'">
          <b-form-input v-model="password" type="password" autocomplete="current-password"></b-form-input>
        </b-form-group>
      </b-form>
      <template #modal-footer>
        <b-button variant="primary" :disabled="guardando || !password" @click="validar()">{{ corregir ? 'Recalcular y validar' : 'Validar' }}</b-button>
        <b-button variant="danger" @click="$refs['modal-cierre'].hide()">Cancelar</b-button>
      </template>
    </b-modal>

    <!-- Notas del corte: quedan guardadas y salen al final del PDF. -->
    <b-modal ref="modal-notas" size="lg" :title="'Notas del corte de ' + area + ' del ' + fechaTexto(notas.fecha)" no-close-on-backdrop>
      <b-form-textarea v-model="notas.texto" rows="12" style="line-height: 1.5" maxlength="10000" :readonly="!puedeEscribir" placeholder="Escriba o pegue aquí las notas del corte"></b-form-textarea>
      <small v-if="notas.por" class="text-muted">Guardadas por {{ notas.por }} el {{ horaGT(notas.cuando) }}.</small>
      <template #modal-footer>
        <b-button v-if="puedeEscribir" variant="primary" :disabled="guardando" @click="guardarNotas()">Guardar</b-button>
        <b-button variant="danger" @click="$refs['modal-notas'].hide()">Cerrar</b-button>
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
const HACEN = { hospital: [1, 3, 7], honorarios: [1, 3, 7], laboratorio: [2, 4, 8] }
const VALIDAN = { hospital: [1, 3], honorarios: [1, 3], laboratorio: [2, 4] }
const TITULOS = { hospital: 'Cierres de caja — Hospital', honorarios: 'Cierres de caja — Honorarios', laboratorio: 'Cierres de caja' }

export default {
  name: 'CierreCaja',
  components: { FormasPago: () => import('../views/App/Admin/FormasPago.vue') },
  props: {
    area: { type: String, required: true }, // hospital | honorarios | laboratorio
    fecha: { type: String, default: null } // YYYY-MM-DD
  },
  data () {
    return {
      cierres: [],
      password: '',
      seleccionado: null,
      error: '',
      guardando: false,
      corregir: false,
      notas: { fecha: null, texto: '', por: null, cuando: null },
      campos: [
        { key: 'fecha', label: 'Corte del día' },
        { key: 'createdAt', label: 'Hora de cierre' },
        { key: 'created_by', label: 'Realizó' },
        { key: 'validado_por', label: 'Validó' },
        { key: 'cantidad_cuentas', label: 'Cuentas' },
        ...['efectivo', 'tarjeta', 'recargoTarjeta', 'deposito', 'cheque', 'seguro', 'transferencia']
          .map(k => ({ key: k, label: k === 'recargoTarjeta' ? 'Recargo' : k.charAt(0).toUpperCase() + k.slice(1), formatter: q })),
        { key: 'total', label: 'Total', formatter: q },
        { key: 'corregido_por', label: 'Corrección' },
        { key: 'tiene_nota', label: 'Notas' }
      ]
    }
  },
  computed: {
    ...mapGetters(['currentUser']),
    titulo () { return TITULOS[this.area] },
    tipoUsuario () { return this.currentUser && this.currentUser.user_type },
    puedeCerrar () { return !!this.fecha && HACEN[this.area].includes(this.tipoUsuario) },
    puedeValidar () { return VALIDAN[this.area].includes(this.tipoUsuario) },
    // Con el corte ya validado, solo quien valida puede cambiar las notas.
    puedeEscribir () {
      const cierre = this.cierres.find(c => c.fecha === this.notas.fecha)
      return HACEN[this.area].includes(this.tipoUsuario) && (!(cierre && cierre.validado_por) || this.puedeValidar)
    },
    // Ya cerrado: no se cierra de nuevo; Gerencia/Administración lo valida o corrige.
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
        if (this.seleccionado) this.seleccionado = this.cierres.find(c => c.id === this.seleccionado.id) || this.seleccionado
      } catch (e) {
        console.error('Error cargando cierres de caja:', e)
      }
    },
    abrir (cierre, corregir) {
      this.limpiar()
      this.seleccionado = cierre
      this.corregir = corregir
      this.$refs['modal-cierre'].show()
    },
    async abrirNotas (fecha) {
      try {
        const [{ data }] = await Promise.all([axios.get(apiUrl + '/cierresCaja/nota', { params: { area: this.area, fecha } }), this.cargar()])
        this.notas = { fecha, texto: data ? data.nota : '', por: data && data.updated_by, cuando: data && data.updatedAt }
        this.$refs['modal-notas'].show()
      } catch (e) {
        this.toast(this.mensaje(e), 'danger')
      }
    },
    async guardarNotas () {
      this.guardando = true
      try {
        await axios.put(apiUrl + '/cierresCaja/nota', { area: this.area, fecha: this.notas.fecha, nota: this.notas.texto })
        this.$refs['modal-notas'].hide()
        this.toast('Notas guardadas. Saldrán al final del corte.', 'success')
        this.cargar()
      } catch (e) {
        this.toast(this.mensaje(e), 'danger')
      } finally {
        this.guardando = false
      }
    },
    limpiar () {
      this.password = ''
      this.error = ''
    },
    mensaje (e) {
      return (e.response && e.response.data && e.response.data.msg) || 'Ha ocurrido un error, por favor intente más tarde'
    },
    toast (texto, variante) {
      this.$bvToast.toast(texto, { title: 'Cierre de caja', variant: variante, solid: true })
    },
    // Paso 1: cierra la caja del día; queda pendiente de validación.
    async cerrar () {
      const ok = await this.$bvModal.msgBoxConfirm(`¿Cerrar ${this.area === 'honorarios' ? 'los honorarios' : 'la caja'} del ${this.fechaTexto(this.fecha)}? Después la debe validar Gerencia o Administración.`, {
        title: 'Cerrar caja', okTitle: 'Sí, cerrar', cancelTitle: 'No', centered: true
      })
      if (!ok) return
      this.guardando = true
      try {
        const r = await axios.post(apiUrl + '/cierresCaja/cerrar', { area: this.area, fecha: this.fecha })
        this.toast(`Caja cerrada. Total: ${q(r.data.total)}. Pendiente de validación.`, 'success')
        this.cargar()
      } catch (e) {
        // En ventana: el aviso de la esquina pasaba desapercibido y creian que la caja habia quedado cerrada.
        this.$bvModal.msgBoxOk(this.mensaje(e), { title: 'La caja NO se cerró', okVariant: 'danger', centered: true })
      } finally {
        this.guardando = false
      }
    },
    // Paso 2: Gerencia/Administración valida (o corrige) con su propia contraseña.
    async validar () {
      if (this.guardando || !this.password) return
      this.guardando = true
      this.error = ''
      try {
        const r = await axios.post(apiUrl + '/cierresCaja/validar', { id: this.seleccionado.id, password: this.password, corregir: this.corregir })
        this.$refs['modal-cierre'].hide()
        this.toast(`${this.corregir ? 'Cierre corregido' : 'Cierre validado'}. Total: ${q(r.data.total)}`, 'success')
        this.cargar()
      } catch (e) {
        this.error = this.mensaje(e)
      } finally {
        this.guardando = false
      }
    }
  }
}
</script>
