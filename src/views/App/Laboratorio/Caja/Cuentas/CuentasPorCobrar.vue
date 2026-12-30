<template>
  <b-container fluid>
    <b-alert
      :variant="alertVariant"
      :show="alertCountDown"
      dismissible
      fade
      @dismissed="alertCountDown=0"
      class="bg-white"
    >
      <div class="iq-alert-text">{{ alertText }}</div>
    </b-alert>
    <b-modal id="modal-1-traslado" ref="modal-1-traslado" title="Trasladar paciente">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <h6 class="my-4">
        ¿Desea trasladar el paciente: {{ form.nombres }} ?
      </h6>
      <b-form @submit="$event.preventDefault()">
        <b-col >
          <b-form-group label="Área a la que desea trasladar:">
            <b-form-radio-group
                      id="radio-group-2"
                      v-model="selectedTrasOption"
                      :options="optionsTraslado"
                      name="radio-options"
                    ></b-form-radio-group>
            <div v-if="selectedTrasOption==1 || selectedTrasOption==4">
              Habitación
              <v-select
              ref="selectHab"
              v-model="selectedHab"
              :options="habitaciones"
              label="numero"
              value="id"></v-select>
            </div>
          </b-form-group>
        </b-col>
      </b-form>
      <template #modal-footer="{}">
        <b-button
          type="submit"
          variant="primary"
          @click="onValidate()
                  this.selectedHab = null
          "
          >Ingresar</b-button
        >
        <b-button variant="danger" @click="$bvModal.hide('modal-1-traslado')"
          >Cancelar</b-button
        >
      </template>
    </b-modal>
    <b-modal id="modal-2-account" ref="modal-2-account" title="Pagar cuenta" size="xl">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <h6>Cobro de laboratorio de {{ form.nombres }} {{ form.apellidos }}</h6>
      <template>
        <div>
          <b-card>
            <b-card-body>
              <h5 class="mb-3">Total de laboratorio: <strong>Q{{ Number(totalPayment || 0).toFixed(2) }}</strong></h5>
              <b-form-group label="Seleccione métodos para pagar:" v-slot="{ ariaDescribedby }">
                <b-form-checkbox-group
                  id="checkbox-group-1"
                  v-model="selectedPayment"
                  :options="paymentOptions"
                  :aria-describedby="ariaDescribedby"
                  name="flavour-1"
                ></b-form-checkbox-group>
              </b-form-group>
              <div v-if="selectedPayment.indexOf(1) !== -1">
                Efectivo
                <b-input :type="'number'" id="CashTypeInput" ref="CashTypeInput" v-model="paymentType.Efectivo" />
              </div>
              <div v-if="selectedPayment.indexOf(2) !== -1">
                Tarjeta
                <b-input :type="'number'" id="CardTypeInput" ref="CardTypeInput" v-model="paymentType.Tarjeta" />
                Recargo (%)
                <b-input :type="'number'" id="CardRechargeTypeInput" ref="CardRechargeTypeInput" v-model="paymentType.Recargo" />
              </div>
              <div v-if="selectedPayment.indexOf(3) !== -1">
                Depósito
                <b-input :type="'number'" id="DepositTypeInput" ref="DepositTypeInput" v-model="paymentType.Deposito" />
              </div>
              <div v-if="selectedPayment.indexOf(4) !== -1">
                Cheque
                <b-input :type="'number'" id="CheckTypeInput" ref="CheckTypeInput" v-model="paymentType.Cheque" />
              </div>
              <div v-if="selectedPayment.indexOf(5) !== -1">
                Seguro
                <b-input :type="'number'" id="InsuranceTypeInput" ref="InsuranceTypeInput" v-model="paymentType.Seguro" />
                Seleccione un seguro
                <v-select
                  ref="selectAssurance"
                  v-model="selectAssurance"
                  :options="assurances"
                  label="no_poliza"
                  value="id"></v-select>
              </div>
              <div v-if="selectedPayment.indexOf(6) !== -1">
                Transferencia
                <b-input :type="'number'" id="InsuranceTypeInput" ref="InsuranceTypeInput" v-model="paymentType.Transferencia" />
              </div>
              <div>
                <strong> TOTAL INGRESADO: {{ parseFloat(this.paymentType.Efectivo) + parseFloat(this.paymentType.Tarjeta) + ((parseFloat(this.paymentType.Recargo) || 0) * (parseFloat(this.paymentType.Tarjeta) || 0) / 100) + parseFloat(this.paymentType.Deposito) + parseFloat(this.paymentType.Cheque) + parseFloat(this.paymentType.Seguro) + parseFloat(this.paymentType.Transferencia) }}</strong>
              </div>
              <div>
                <strong> TOTAL A PAGAR: {{ this.totalPayment }}</strong>
              </div>
            </b-card-body>
            <div>

            </div>
          </b-card>
        </div>
      </template>
      <template #modal-footer="{}">
        <b-button variant="primary" @click="
          onPatientQuit()
        "
          >Aceptar</b-button
        >
        <b-button variant="danger" @click="$bvModal.hide('modal-2-account')"
          >Cancelar</b-button
        >
      </template>
    </b-modal>
    <b-modal id="modal-3-discount" ref="modal-3-discount" title="Solicitar descuento">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <h6 class="my-4">
        ¿Desea solicitar un descuento para: {{ form.name }} {{ form.apellidos }} ?
      </h6>
      <p class="mb-2">Total pendiente: <strong>Q{{ Number(totalPayment || 0).toFixed(2) }}</strong></p>
      <b-form-group label="Tipo de descuento:">
        <b-form-radio-group v-model="tipoDescuento" buttons button-variant="outline-primary" :options="[
          { value: 'monto', text: 'Por cantidad (Q)' },
          { value: 'porcentaje', text: 'Por porcentaje (%)' }
        ]" />
      </b-form-group>
      <b-form-group :label="tipoDescuento === 'porcentaje' ? 'Porcentaje de descuento (%):' : 'Cantidad de descuento (Q):'">
        <b-input-group :prepend="tipoDescuento === 'porcentaje' ? '%' : 'Q'">
          <b-form-input type="number" min="0" :max="tipoDescuento === 'porcentaje' ? 100 : totalPayment" step="0.01" v-model="discountAmount" />
        </b-input-group>
      </b-form-group>
      <p v-if="montoDescuento > 0" class="mb-0">
        Descuento a solicitar: <strong>Q{{ montoDescuento.toFixed(2) }}</strong><span v-if="tipoDescuento === 'porcentaje'"> ({{ Number(discountAmount) }}% de Q{{ Number(totalPayment || 0).toFixed(2) }})</span>.
        El paciente pagaría <strong>Q{{ Math.max(0, Number(totalPayment || 0) - montoDescuento).toFixed(2) }}</strong>.
      </p>
      <template #modal-footer="{}">
        <b-button
          type="submit"
          variant="primary"
          @click="requestDiscount()"
          >Solicitar</b-button
        >
        <b-button variant="danger" @click="$bvModal.hide('modal-3-discount')"
          >Cancelar</b-button
        >
      </template>
    </b-modal>
    <b-modal id="modal-4-bank" ref="modal-4-bank" title="Activar banco">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <h6 class="my-4">
        ¿Desea activar al banco: {{ form.name }} ?
      </h6>
      <template #modal-footer="{}">
        <b-button
          type="submit"
          variant="primary"
          @click="onState()
                  $bvModal.hide('modal-4-bank')"
          >Activar</b-button
        >
        <b-button variant="danger" @click="$bvModal.hide('modal-4-bank')"
          >Cancelar</b-button
        >
      </template>
    </b-modal>
    <!-- Detalle de examenes de la cuenta (aunque no este pagada). Gerencia/Administracion
         de laboratorio pueden quitar un examen mal ingresado mientras no se cobre. -->
    <b-modal id="modal-examenes" size="lg" :title="'Exámenes de ' + (detalleCuenta ? detalleCuenta.expediente.nombres + ' ' + detalleCuenta.expediente.apellidos : '')" hide-footer>
      <b-table small striped :items="detalleExamenes" :fields="camposDetalle" show-empty empty-text="Sin exámenes">
        <template #cell(acciones)="row">
          <b-button v-if="puedeQuitarExamen && row.item.id_examen" size="sm" variant="danger" :disabled="quitando" @click="quitarExamen(row.item)">
            <i class="ri-delete-bin-line"></i> Eliminar
          </b-button>
        </template>
      </b-table>
      <div class="text-right"><strong>Total: Q{{ totalDetalle }}</strong></div>
    </b-modal>
    <b-row>
      <b-col md="12">
        <iq-card>
            <template v-slot:headerTitle>
              <h4 class="card-title mt-3">Cuentas por cobrar</h4>
               <div class="iq-search-bar mt-2">
                <b-form action="#" class="searchbox">
                    <b-input id="search" placeholder="Buscar..." @input="(val) => searchChange(val)" />
                    <a class="search-link" href="#"><i class="ri-search-line"></i></a>
                </b-form>
              </div>
            </template>
            <template v-slot:headerAction>
          </template>
          <template v-slot:body>
            <datatable-heading
              :changePageSize="changePageSizes"
              :searchChange="searchChange"
              :from="from"
              :to="to"
              :total="total"
              :perPage="perPage"
            >
            </datatable-heading>
            <vuetable
              ref="vuetable"
              class="table-divided order-with-arrow"
              :api-url="apiBase"
              :query-params="makeQueryParams"
              :per-page="perPage"
              :reactive-api-url="true"
              :fields="fields"
              pagination-path
              @vuetable:pagination-data="onPaginationData"
            >
              <!-- Pendiente y desde cuando -->
              <div slot="pendiente_de_pago" slot-scope="props">
                <strong>Q{{ Number(props.rowData.pendiente_de_pago || 0).toFixed(2) }}</strong>
                <div class="small text-muted">
                  {{ props.rowData.pendiente_desde ? 'Desde ' + fechaCorta(props.rowData.pendiente_desde) : 'Paciente internado' }}
                </div>
              </div>
              <!-- Estado -->
              <div slot="estado" slot-scope="props">
                <h5 v-if="props.rowData.estado == 1">
                  <b-badge variant="light"
                    ><h6 class="success"><strong>PENDIENTE DE PAGO</strong></h6></b-badge
                  >
                </h5>
                <h5 v-else>
                  <b-badge variant="light"
                    ><h6 class="danger"><strong>EN EMERGENCIAS</strong></h6></b-badge
                  >
                </h5>
              </div>
              <!-- Estado descuento -->
              <div slot="solicitud_descuento" slot-scope="props">
                <h5 v-if="props.rowData.solicitud_descuento == 3">
                  <b-badge variant="light"
                    ><h6 class="danger"><strong>SIN DESCUENTO</strong></h6></b-badge
                  >
                </h5>
                <h5 v-if="props.rowData.solicitud_descuento == 1">
                  <b-badge variant="light"
                    ><h6 class="success"><strong>Q. {{props.rowData.descuento}}</strong></h6></b-badge
                  >
                </h5>
                <h5 v-if="props.rowData.solicitud_descuento == 2">
                  <b-badge variant="light"
                    ><h6 class="danger"><strong>PENDIENTE APROBACIÓN</strong></h6></b-badge
                  >
                </h5>
                <h5 v-if="props.rowData.solicitud_descuento == 0">
                  <b-badge variant="light"
                    ><h6 class="danger"><strong>SIN DESCUENTO</strong></h6></b-badge
                  >
                </h5>
              </div>
              <!-- Botones -->
              <template slot="actions" slot-scope="props">
                <b-button class="mb-2 button-spacing" size="sm" variant="info" @click="verExamenes(props.rowData)">{{ puedeQuitarExamen ? 'Ver / eliminar exámenes' : 'Ver exámenes' }}</b-button>
                <div class="button-container" v-if="props.rowData.solicitud_descuento == 3">
                  <b-button
                    @click="
                      setData(props.rowData)
                      $bvModal.show('modal-2-account')
                    "
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="dark"
                  >Cobrar</b-button>
                  <b-button
                    @click="
                      setData(props.rowData)
                      $bvModal.show('modal-3-discount')
                    "
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="success"
                  >Solicitar descuento</b-button>
                </div>
                <div class="button-container" v-else-if="props.rowData.solicitud_descuento == 2">
                  <b-badge variant="light"
                    ><h6 class="danger"><strong>EN ESPERA</strong></h6></b-badge
                  >
                </div>
                <div class="button-container" v-else>
                  <b-button
                    @click="
                      setData(props.rowData)
                      $bvModal.show('modal-2-account')
                    "
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="dark"
                  >Cobrar</b-button>
                </div>
              </template>
              <!-- Paginacion -->
            </vuetable>
            <vuetable-pagination-bootstrap
                ref="pagination"
                @vuetable-pagination:change-page="onChangePage"
              />
          </template>
        </iq-card>
      </b-col>
    </b-row>
  </b-container>
</template>
<script>
import { xray } from '../../../../../config/pluginInit'
import DatatableHeading from '../../../../Tables/DatatableHeading'
import Vuetable from 'vuetable-2/src/components/Vuetable'
import VuetablePaginationBootstrap from '../../../../../components/common/VuetablePaginationBootstrap'
import useVuelidate from '@vuelidate/core'
import { required } from '@vuelidate/validators'
import axios from 'axios'
import { apiUrl } from '../../../../../config/constant'
import { mapGetters } from 'vuex'

export default {
  name: 'CuentasPorCobrarLab',
  components: {
    vuetable: Vuetable,
    'vuetable-pagination-bootstrap': VuetablePaginationBootstrap,
    'datatable-heading': DatatableHeading
  },
  setup () {
    return { $v: useVuelidate() }
  },
  beforeMount () {
    this.getHabitaciones(0)
  },
  mounted () {
    xray.index()
  },
  computed: {
    ...mapGetters([
      'currentUser'
    ]),
    puedeQuitarExamen () {
      return [2, 4].includes(Number(this.currentUser && this.currentUser.user_type))
    },
    totalDetalle () {
      return this.detalleExamenes.reduce((a, e) => a + (parseFloat(String(e.costo).replace('Q', '')) || 0), 0).toFixed(2)
    },
    // Descuento en quetzales, sea que se ingrese como cantidad o como porcentaje del pendiente.
    montoDescuento () {
      const valor = Number(this.discountAmount) || 0
      const monto = this.tipoDescuento === 'porcentaje' ? (Number(this.totalPayment) || 0) * valor / 100 : valor
      return Math.round(monto * 100) / 100
    }
  },
  data () {
    return {
      from: 0,
      to: 0,
      total: 0,
      perPage: 5,
      search: '',
      totPagado: 0,
      assurances: [],
      selectAssurance: null,
      discountAmount: 0,
      tipoDescuento: 'monto',
      detalleCuenta: null,
      detalleExamenes: [],
      quitando: false,
      camposDetalle: [
        { key: 'Descripcion', label: 'Examen' },
        { key: 'costo', label: 'Precio' },
        { key: 'createdAt', label: 'Fecha' },
        { key: 'acciones', label: '' }
      ],
      form: {
        id: 0,
        nombres: '',
        apellidos: '',
        expediente: '',
        cui: '',
        state: 1,
        numero: 1,
        total_pagado: 0,
        pendiente_de_pago: 0,
        total: 0
      },
      alertSecs: 5,
      alertCountDown: 0,
      alertCountDownError: 0,
      alertText: '',
      alertErrorText: '',
      selectedPayment: [], // Must be an array reference!
      paymentOptions: [
        { text: 'Efectivo', value: 1 },
        { text: 'Tarjeta', value: 2 },
        { text: 'Depósito', value: 3 },
        { text: 'Cheque', value: 4 },
        { text: 'Seguro', value: 5 },
        { text: 'Transferencia', value: 6 }
      ],
      paymentType: {
        Efectivo: 0,
        Tarjeta: 0,
        Recargo: 0,
        Deposito: 0,
        Cheque: 0,
        Seguro: 0,
        Transferencia: 0
      },
      paymentSum: 0,
      alertVariant: '',
      selectedHab: null,
      habitaciones: [],
      selectedAccount: null,
      totalPayment: 0,
      cuentas: [],
      selectedTrasOption: 1,
      optionsTraslado: [
        { text: 'Quirófano', value: 3 },
        { text: 'Hospitalización', value: 1 },
        { text: 'Intensivos', value: 4 }
      ],
      apiBase: apiUrl + '/lab_cuentas/debtList',
      fields: [
        {
          name: '__slot:actions',
          title: 'Acciones',
          titleClass: '',
          dataClass: 'text-muted'
        },
        {
          name: 'expediente.nombres',
          sortField: 'expediente.nombres',
          title: 'Nombres',
          dataClass: 'list-item-heading'
        },
        {
          name: 'expediente.apellidos',
          sortField: 'expediente.apellidos',
          title: 'Apellidos',
          dataClass: 'list-item-heading'
        },
        {
          name: 'numero',
          sortField: 'numero',
          title: 'Cuenta de laboratorio',
          dataClass: 'list-item-heading'
        },
        {
          name: 'referido',
          title: 'Médico referido',
          dataClass: 'list-item-heading'
        },
        {
          name: 'total',
          sortField: 'total',
          title: 'Total',
          dataClass: 'list-item-heading'
        },
        {
          name: '__slot:pendiente_de_pago',
          sortField: 'pendiente_de_pago',
          title: 'Pendiente de pago',
          dataClass: 'list-item-heading'
        },
        {
          name: '__slot:estado',
          title: 'Estado',
          titleClass: '',
          dataClass: 'text-muted',
          width: '25%'
        },
        {
          name: '__slot:solicitud_descuento',
          title: 'Solicitud descuento',
          titleClass: '',
          dataClass: 'text-muted',
          width: '25%'
        }
      ]
    }
  },
  validations () {
    return {
      form: {
        name: { required }
      }
    }
  },
  methods: {
    onRowSelected (items) {
      this.selectedAccount = items[0].id
      this.totalPayment = items[0].pendiente_de_pago
      this.totPagado = items[0].total_pagado
    },
    openModal (modal, action) {
      switch (modal) {
        case 'save': {
          this.$v.$reset()
          this.form.id = 0
          this.form.name = ''
          this.form.state = 1
          break
        }
      }
    },
    closeModal (action) {
      switch (action) {
        case 'save': {
          this.$v.$reset()
          this.$refs['modal-1-traslado'].hide()
          this.form.id = 0
          this.form.name = ''
          this.form.state = 1
          break
        }
        case 'update': {
          this.$v.$reset()
          this.$refs['modal-2-account'].hide()
          this.form.id = 0
          this.form.name = ''
          this.form.state = 1
          break
        }
      }
    },
    onValidate (action) {
      this.$v.$touch()
      if (this.selectedHab === null && (this.selectedTrasOption === 1 || this.selectedTrasOption === 4)) {
        this.alertErrorText = 'Revisa que todos los campos requeridos esten llenos'
        this.showAlertError()
      } else {
        this.onState()
        this.$bvModal.hide('modal-1-traslado')
      }
    },
    async verExamenes (row) {
      this.detalleCuenta = row
      this.detalleExamenes = []
      this.$bvModal.show('modal-examenes')
      try {
        // Una fila puede agrupar varias cuentas de laboratorio del paciente.
        const ids = row.cuentas && row.cuentas.length ? row.cuentas : [row.id]
        const listas = await Promise.all(ids.map(id => axios.get(apiUrl + '/detalle/getByAccount', { params: { id_lab_cuenta: id } })
          .then(r => r.data.map(e => ({ ...e, id_cuenta: id })))))
        this.detalleExamenes = listas.flat()
      } catch (e) {
        console.error('Error cargando exámenes:', e)
      }
    },
    async quitarExamen (examen) {
      const ok = await this.$bvModal.msgBoxConfirm(`¿Quitar "${examen.Descripcion}" (${examen.costo}) de la cuenta? Se descuenta del total a cobrar y, si ya tiene resultados, también se borran.`, {
        title: 'Quitar examen', okVariant: 'danger', okTitle: 'Quitar', cancelTitle: 'Cancelar', centered: true
      })
      if (!ok) return
      this.quitando = true
      try {
        await axios.delete(apiUrl + '/examenes/eliminarExamen', { data: { id: examen.id_examen, id_cuenta: examen.id_cuenta } })
        this.$refs.vuetable.refresh()
        await this.verExamenes(this.detalleCuenta)
      } catch (e) {
        this.$bvToast.toast((e.response && e.response.data && e.response.data.msg) || 'Ha ocurrido un error, por favor intente más tarde', { title: 'Exámenes', variant: 'danger', solid: true })
      } finally {
        this.quitando = false
      }
    },
    setData (data) {
      // Cada apertura del cobro empieza en 0 (no arrastra la transaccion anterior).
      this.limpiarPago()
      this.form.id_expediente = data.id_expediente
      this.form.nombres = data.expediente.nombres
      this.form.name = data.expediente.nombres
      this.form.apellidos = data.expediente.apellidos
      this.form.state = data.estado
      this.form.id = data.id
      this.form.cuentas = data.cuentas
      this.form.numero = data.numero
      this.form.total_pagado = data.total_pagado
      this.form.pendiente_de_pago = data.pendiente_de_pago
      this.form.total = data.total
      this.cuentas[0] = data
      this.selectedAccount = data.id
      this.totalPayment = data.pendiente_de_pago
      this.totPagado = data.total_pagado
      this.onLoadAssurances(data.id_expediente)
    },
    limpiarPago () {
      this.selectedPayment = []
      this.paymentType = { Efectivo: 0, Tarjeta: 0, Recargo: 0, Deposito: 0, Cheque: 0, Seguro: 0, Transferencia: 0 }
      this.paymentSum = 0
      this.selectAssurance = null
      this.discountAmount = 0
      this.tipoDescuento = 'monto'
    },
    fechaCorta (fecha) {
      const [a, m, d] = String(fecha).slice(0, 10).split('-')
      return `${d}/${m}/${a}`
    },
    /* Guardar */
    onSave () {
      const me = this
      axios.post(apiUrl + '/banco/create', {
        form: me.form })
        .then((response) => {
          me.alertVariant = 'success'
          me.showAlert()
          me.alertText = 'Se ha creado el banco ' + me.form.name + ' exitosamente'
          me.$refs.vuetable.refresh()
          me.closeModal('save')
        })
        .catch((error) => {
          me.alertVariant = 'danger'
          me.showAlertError()
          me.alertErrorText = error.response.data.msg
          console.error('Error!', error)
        })
    },
    /* Guardar */
    onUpdate () {
      const me = this
      // this.$refs["modalSave"].hide();
      axios.put(apiUrl + '/banco/update', {
        form: me.form })
        .then((response) => {
          me.alertVariant = 'primary'
          me.showAlert()
          me.alertText = 'Se ha actualizado el banco ' + me.form.name + ' exitosamente'
          me.$refs.vuetable.refresh()
          me.closeModal('update')
        })
        .catch((error) => {
          me.alertVariant = 'danger'
          me.showAlertError()
          me.alertErrorText = 'Ha ocurrido un error, por favor intente más tarde'
          console.error('Error!', error)
        })
    },
    onState () {
      let me = this
      axios
        .put(apiUrl + '/expedientes/changeState', {
          id: this.form.id,
          estado: this.selectedTrasOption,
          user: me.currentUser.user,
          fecha: null,
          hora: null
        })
        .then((response) => {
          me.alertVariant = 'info'
          me.showAlert()
          me.alertText = 'Se ha trasladado el paciente ' + me.form.nombres + ' exitosamente'
          me.$refs.vuetable.refresh()
          me.$refs['modal-1-traslado'].hide()
          if (this.selectedTrasOption === 1 || this.selectedTrasOption === 4) {
            axios
              .put(apiUrl + '/habitaciones/inUse', {
                id: this.selectedHab.id,
                ocupante: this.form.id
              })
              .then((res) => {
                this.selectedHab = null
                this.getHabitaciones(0).then(me.$refs.selectHab.refresh())
              })
          }
        })
        .catch((error) => {
          me.alertVariant = 'danger'
          me.showAlertError()
          me.alertErrorText = 'Ha ocurrido un error, por favor intente más tarde'
          console.error('There was an error!', error)
        })
    },
    onLoadAssurances (data) {
      axios.get(apiUrl + '/seguros/getByExp', {
        params: { id_expediente: data }
      })
        .then((resp) => {
          this.assurances = resp.data
        })
    },
    requestDiscount () {
      const valor = Number(this.discountAmount) || 0
      const total = Number(this.totalPayment) || 0
      if (valor <= 0) {
        this.alertErrorText = 'El descuento debe ser mayor a 0'
        this.showAlertError()
      } else if (this.tipoDescuento === 'porcentaje' && valor > 100) {
        this.alertErrorText = 'El porcentaje no puede ser mayor a 100%'
        this.showAlertError()
      } else if (this.montoDescuento > total) {
        this.alertErrorText = `El descuento no puede ser mayor a Q${total.toFixed(2)}`
        this.showAlertError()
      } else {
        axios.post(apiUrl + '/lab_cuentas/requestDiscount', {
          form: {
            id: this.form.id,
            cuentas: this.form.cuentas,
            solicitud_descuento: 2,
            // El backend guarda el monto en quetzales; el porcentaje se convierte aquí.
            descuento: this.montoDescuento
          }
        })
          .then((tipo) => {
            this.discountAmount = 0
            this.$bvModal.hide('modal-3-discount')
            this.$refs.vuetable.refresh()
          }
          )
          .catch((error) => {
            this.alertErrorText = (error.response && error.response.data && error.response.data.msg) || 'No se pudo solicitar el descuento'
            this.showAlertError()
          })
      }
    },
    onPatientQuit () {
      const num = v => parseFloat(v) || 0
      this.paymentSum = num(this.paymentType.Efectivo) + num(this.paymentType.Tarjeta) + num(this.paymentType.Deposito) + num(this.paymentType.Cheque) + num(this.paymentType.Seguro) + num(this.paymentType.Transferencia)
      if (Math.abs(this.paymentSum - num(this.totalPayment)) >= 0.01) {
        this.alertErrorText = 'El total a pagar no concuerda con el total ingresado'
        this.showAlertError()
        return
      }
      const me = this
      // Una fila = las ordenes de una misma estancia (o una orden externa): un solo cobro.
      axios.put(apiUrl + '/lab_cuentas/cobrarPaciente', {
        id_cuenta: this.form.id,
        cuentas: this.form.cuentas,
        efectivo: num(this.paymentType.Efectivo),
        tarjeta: num(this.paymentType.Tarjeta),
        recargoTarjeta: +(num(this.paymentType.Recargo) * num(this.paymentType.Tarjeta) / 100).toFixed(2),
        deposito: num(this.paymentType.Deposito),
        cheque: num(this.paymentType.Cheque),
        seguro: num(this.paymentType.Seguro),
        transferencia: num(this.paymentType.Transferencia),
        id_seguro: this.selectAssurance?.id || 0,
        user: me.currentUser.user
      })
        .then(() => {
          me.limpiarPago()
          me.alertVariant = 'info'
          me.alertText = 'Se ha cobrado el laboratorio de ' + me.form.nombres + ' ' + me.form.apellidos
          me.showAlert()
          me.$refs.vuetable.refresh()
          me.$refs['modal-2-account'].hide()
        })
        .catch((error) => {
          me.alertErrorText = (error.response && error.response.data && error.response.data.msg) || 'Ha ocurrido un error, por favor intente más tarde'
          me.showAlertError()
          console.error('There was an error!', error)
        })
    },
    makeQueryParams (sortOrder, currentPage, perPage) {
      return sortOrder[0]
        ? {
          criterio: sortOrder[0] ? sortOrder[0].sortField : 'createdAt',
          order: sortOrder[0] ? sortOrder[0].direction : 'desc',
          page: currentPage,
          limit: this.perPage,
          search: this.search
        }
        : {
          criterio: sortOrder[0] ? sortOrder[0].sortField : 'createdAt',
          order: sortOrder[0] ? sortOrder[0].direction : 'desc',
          page: currentPage,
          limit: this.perPage,
          search: this.search
        }
    },
    changePageSizes (perPage) {
      this.perPage = perPage
      this.$refs.vuetable.refresh()
    },
    searchChange (val) {
      this.search = val.toLowerCase()
      this.$refs.vuetable.refresh()
    },
    onPaginationData (paginationData) {
      this.from = paginationData.from
      this.to = paginationData.to
      this.total = paginationData.total
      this.lastPage = paginationData.last_page
      this.items = paginationData.data
      this.$refs.pagination.setPaginationData(paginationData)
    },
    onChangePage (page) {
      this.$refs.vuetable.changePage(page)
    },
    showAlert () {
      this.alertCountDown = this.alertSecs
    },
    showAlertError () {
      this.alertCountDownError = this.alertSecs
    },
    getHabitaciones (num) {
      axios.get(apiUrl + '/habitaciones/get', {
        params: {
          tipo: num
        }
      }).then((response) => {
        this.habitaciones = response.data
      })
    },
    getCuentas (num) {
      axios.get(apiUrl + '/cuentas/getByExp', {
        params: {
          id: num
        }
      }).then((response) => {
        this.cuentas = response.data
      })
    },
    inputPaymentType (inptPay) {
      this.paymentType = inptPay
    }
  }
}
</script>
