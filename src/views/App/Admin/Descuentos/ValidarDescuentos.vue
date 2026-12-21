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
      <template>
        <div>
          <h6>Cuentas activas para {{this.form.nombres}} {{this.form.apellidos}}</h6>
          <b-card>
            <b-card-body>
              <b-table
                hover
                :items="cuentas"
                :fields="fieldsAccounts"
                :select-mode="'single'"
                selectable
              >
              </b-table>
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
                <strong> TOTAL INGRESADO: {{ parseFloat(this.paymentType.Efectivo) + parseFloat(this.paymentType.Tarjeta) + parseFloat(this.paymentType.Deposito) + parseFloat(this.paymentType.Cheque) + parseFloat(this.paymentType.Seguro) + parseFloat(this.paymentType.Transferencia) }}</strong>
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
    <b-modal id="modal-3-discount" ref="modal-3-discount" title="Validar descuento">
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
        ¿Desea validar un descuento para: {{ this.form.name }} {{this.form.apellidos}} ?
      </h6>
      <b-form-radio-group v-model="tipoDescuento" :options="tiposDescuento" class="mb-2"></b-form-radio-group>
      <b-input type="number" id="discountAmount" ref="discountAmount" v-model="discountAmount" min="0" />
      <h6 class="mt-3">Total de la cuenta: Q{{ (parseFloat(form.total) || 0).toFixed(2) }}</h6>
      <h6>Pendiente de pago: Q{{ (parseFloat(form.pendiente_de_pago) || 0).toFixed(2) }}</h6>
      <h6><strong>Descuento a aplicar: Q{{ montoDescuentoModal.toFixed(2) }}</strong></h6>
      <h5 class="mt-2 text-success"><strong>Nuevo total con descuento: Q{{ Math.max(0, (parseFloat(form.total) || 0) - montoDescuentoModal).toFixed(2) }}</strong></h5>
      <h6><strong>Nuevo pendiente de pago: Q{{ Math.max(0, (parseFloat(form.pendiente_de_pago) || 0) - montoDescuentoModal).toFixed(2) }}</strong></h6>
      <template #modal-footer="{}">
        <b-button
          type="submit"
          variant="primary"
          @click="requestDiscount()"
          >Validar</b-button
        >
        <b-button
          type="submit"
          variant="danger"
          @click="negateDiscount()"
          >Negar</b-button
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
    <b-row>
      <b-col md="12">
        <iq-card>
            <template v-slot:headerTitle>
              <h4 class="card-title mt-3">Validar Descuentos</h4>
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
               <div slot="solicitud_descuento"  slot-scope="props">
                <h5 v-if="props.rowData.solicitud_descuento == 3">
                  <b-badge variant="light"
                    ><h6 class="danger"><strong>SIN DESCUENTO</strong></h6></b-badge
                  >
                </h5>
                <h5 v-if="props.rowData.solicitud_descuento == 1">
                  <b-badge variant="light"
                    ><h6 class="success"><strong>VALIDADO: -Q{{ (props.rowData.descuento_monto || 0).toFixed(2) }}</strong></h6></b-badge
                  >
                </h5>
                <h5 v-if="props.rowData.solicitud_descuento == 2">
                  <b-badge variant="light"
                    ><h6 class="danger"><strong>PENDIENTE APROBACIÓN: {{ etiquetaDescuento(props.rowData.tipo_descuento, props.rowData.descuento) }}</strong></h6></b-badge
                  >
                </h5>
                <h5 v-if="props.rowData.solicitud_descuento == 0">
                  <b-badge variant="light"
                    ><h6 class="danger"><strong>DESCUENTO NEGADO</strong></h6></b-badge
                  >
                </h5>
              </div>
              <!-- Botones -->
              <template slot="actions" slot-scope="props">
                <div class="button-container">
                  <b-button
                    v-if="props.rowData.solicitud_descuento != 1"
                    @click="
                      setData(props.rowData)
                      $bvModal.show('modal-3-discount')
                    "
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="success"
                  >Validar descuento</b-button>
                  <!-- Descuento ya validado y cuenta aun sin pagar: gerencia lo puede quitar. -->
                  <b-button
                    v-if="props.rowData.solicitud_descuento == 1"
                    @click="quitarDescuento(props.rowData)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="danger"
                  >Quitar descuento</b-button>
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
import { xray } from '../../../../config/pluginInit'
import DatatableHeading from '../../../Tables/DatatableHeading'
import Vuetable from 'vuetable-2/src/components/Vuetable'
import VuetablePaginationBootstrap from '../../../../components/common/VuetablePaginationBootstrap'
import useVuelidate from '@vuelidate/core'
import { required } from '@vuelidate/validators'
import axios from 'axios'
import { apiUrl } from '../../../../config/constant'
import { TIPOS_DESCUENTO, montoDescuento, errorDescuento, etiquetaDescuento } from '../../../../Utils/descuento'

export default {
  name: 'CuentasPorCobrarHospital',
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
  data () {
    return {
      discountAmount: 0,
      tipoDescuento: 0,
      tiposDescuento: TIPOS_DESCUENTO,
      from: 0,
      to: 0,
      total: 0,
      perPage: 5,
      search: '',
      totPagado: 0,
      assurances: [],
      selectAssurance: null,
      expediente: 0,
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
      apiBase: apiUrl + '/cuentas/listDiscount',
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
          title: 'Numero de Cuenta',
          dataClass: 'list-item-heading'
        },
        {
          name: 'motivo',
          sortField: 'motivo',
          title: 'Motivo',
          dataClass: 'list-item-heading'
        },
        {
          name: 'total',
          sortField: 'total',
          title: 'Total',
          dataClass: 'list-item-heading'
        },
        {
          name: 'pendiente_de_pago',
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
      ],
      fieldsAccounts: [
        {
          key: 'numero',
          label: 'Numero',
          sortable: true
        },
        {
          key: 'motivo',
          label: 'Motivo',
          sortable: true
        },
        {
          key: 'pendiente_de_pago',
          label: 'Total a pagar',
          sortable: true
        },
        {
          key: 'total',
          label: 'Total',
          sortable: true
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
  computed: {
    montoDescuentoModal () {
      return montoDescuento(this.form.total, this.tipoDescuento, this.discountAmount)
    }
  },
  methods: {
    async quitarDescuento (row) {
      const nombre = row.expediente ? `${row.expediente.nombres} ${row.expediente.apellidos}` : ''
      const ok = await this.$bvModal.msgBoxConfirm(
        `¿Desea quitar el descuento validado de ${nombre}? La cuenta vuelve a su total sin descuento.`,
        { title: 'Quitar descuento', okTitle: 'Quitar', cancelTitle: 'Cancelar', okVariant: 'danger', centered: true }
      )
      if (!ok) return
      try {
        await axios.post(apiUrl + '/cuentas/quitarDescuento', { id: row.id })
        this.alertVariant = 'warning'
        this.alertText = `Se quitó el descuento de ${nombre}`
        this.showAlert()
        this.$refs.vuetable.refresh()
      } catch (error) {
        this.alertErrorText = (error.response && error.response.data && error.response.data.msg) || 'Ha ocurrido un error, por favor intente más tarde'
        this.showAlertError()
      }
    },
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
    setData (data) {
      // Solicitud de caja (2): se propone su tipo y valor; si no, vacio en porcentaje.
      this.discountAmount = Number(data.solicitud_descuento) === 2 ? data.descuento : 0
      this.tipoDescuento = Number(data.solicitud_descuento) === 2 ? (Number(data.tipo_descuento) || 0) : 0
      this.form.name = data.expediente.nombres
      this.form.apellidos = data.expediente.apellidos
      this.form.state = data.estado
      this.form.id = data.id
      this.form.numero = data.numero
      this.form.total_pagado = data.total_pagado
      this.form.pendiente_de_pago = data.pendiente_de_pago
      this.form.total = data.total
      this.cuentas[0] = data
      this.selectedAccount = data.id
      this.totalPayment = data.pendiente_de_pago
      this.totPagado = data.total_pagado
      this.expediente = data.id_expediente
      console.log(this.cuentas)
      this.onLoadAssurances(data.id_expediente)
      // this.getCuentas(data.id)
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
                console.log(this.selectedHab)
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
      console.log(data)
      axios.get(apiUrl + '/seguros/getByExp', {
        params: { id_expediente: data }
      })
        .then((resp) => {
          this.assurances = resp.data
          console.log(resp)
        })
    },
    requestDiscount () {
      const error = errorDescuento(this.form.total, this.tipoDescuento, this.discountAmount)
      if (error) {
        this.alertErrorText = error
        this.showAlertError()
        return
      }
      axios.post(apiUrl + '/cuentas/requestDiscount', {
        form: {
          id: this.form.id,
          solicitud_descuento: 1,
          descuento: parseFloat(this.discountAmount),
          tipo_descuento: this.tipoDescuento
        }
      })
        .then(() => {
          this.discountAmount = 0
          this.$bvModal.hide('modal-3-discount')
          this.$refs.vuetable.refresh()
        })
        .catch((error) => {
          console.error(error)
          this.alertErrorText = (error.response && error.response.data && error.response.data.msg) || 'No se pudo validar el descuento'
          this.showAlertError()
        })
    },
    etiquetaDescuento,
    negateDiscount () {
      axios.post(apiUrl + '/cuentas/requestDiscount', {
        form: {
          id: this.form.id,
          solicitud_descuento: 0,
          descuento: this.discountAmount
        }
      })
        .then((res) => {
          this.discountAmount = 0
          this.$bvModal.hide('modal-3-discount')
          this.$refs.vuetable.refresh()
        }
        )
        .catch((error) => {
          console.error(error)
        })
    },
    onPatientQuit () {
      this.paymentSum = parseFloat(this.paymentType.Efectivo) + parseFloat(this.paymentType.Tarjeta) + parseFloat(this.paymentType.Deposito) + parseFloat(this.paymentType.Cheque) + parseFloat(this.paymentType.Seguro) + parseFloat(this.paymentType.Transferencia)
      if (this.paymentSum !== parseFloat(this.totalPayment)) {
        this.alertErrorText = 'El total a pagar no concuerda con el total ingresado'
        this.showAlertError()
      } else {
        let me = this
        console.log(this.selectedAccount)
        console.log(this.id_seguro)
        axios.put(apiUrl + '/cuentas/deactivate',
          {
            id: this.selectedAccount,
            total_pagado: parseFloat(this.totPagado) + parseFloat(this.paymentSum),
            pendiente_de_pago: parseFloat(parseFloat(this.totalPayment) - parseFloat(this.paymentSum)),
            efectivo: this.paymentType.Efectivo,
            tarjeta: this.paymentType.Tarjeta,
            deposito: this.paymentType.Deposito,
            cheque: this.paymentType.Cheque,
            seguro: this.paymentType.Seguro,
            transferencia: this.paymentType.Transferencia,
            total: this.paymentSum,
            id_seguro: this.seguro > 0 ? this.selectAssurance.id : 0,
            id_expediente: this.expediente,
            tipo: 'finiquito'
          })
          .then(
            this.selectedAccount = null,
            this.paymentType.Efectivo = 0,
            this.paymentType.Tarjeta = 0,
            this.paymentType.Deposito = 0,
            this.paymentType.Cheque = 0,
            this.paymentType.Seguro = 0,
            this.paymentType.transferencia = 0,
            this.paymentSum = 0,
            this.selectAssurance = null
          )
          .catch((error) => {
            console.error(error)
          })
        me.alertVariant = 'info'
        me.showAlert()
        me.alertText = 'Se ha egresado el paciente ' + me.form.nombres + ' exitosamente'
        me.$refs.vuetable.refresh()
        me.$refs['modal-2-account'].hide()

          .catch((error) => {
            me.alertVariant = 'danger'
            me.showAlertError()
            me.alertErrorText = 'Ha ocurrido un error, por favor intente más tarde'
            console.error('There was an error!', error)
          })
      }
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
        console.log(response.data)
      })
    },
    getCuentas (num) {
      axios.get(apiUrl + '/cuentas/getByExp', {
        params: {
          id: num
        }
      }).then((response) => {
        this.cuentas = response.data
        console.log(response.data)
      })
    },
    inputPaymentType (inptPay) {
      this.paymentType = inptPay
    }
  }
}
</script>
