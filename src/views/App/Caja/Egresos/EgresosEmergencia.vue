<template>
  <b-container fluid>
    <total-egreso-modal ref="totalEgreso" />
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
    <b-modal id="modal-recibo-factura" ref="modal-recibo-factura" title="Datos para la factura" no-close-on-backdrop hide-header-close>
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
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
      <div>
          Ingrese un motivo para el traslado
        </div>
        <div>
          <b-input id="motivoTraslado" ref="motivoTraslado" v-model="motivoTrasladoEmergencia" />
        </div>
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
    <b-modal id="modal-2-egreso" ref="modal-2-egreso" title="Egresar paciente">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <h6>¿Desea dar egreso al paciente {{this.form.nombres}} {{this.form.apellidos}}?</h6>
      <template>
        <div>
          <b-form-group label="Motivo del egreso:">
            <b-form-radio-group
                      id="radio-group-egreso"
                      v-model="selectedQuitOption"
                      :options="optionsQuit"
                      name="radio-options-2"
                    ></b-form-radio-group>
          </b-form-group>
        </div>
        <div>
          Nota de egreso
        </div>
        <div>
          <b-input id="motivoEgreso" ref="motivoEgreso" v-model="motivoEgresoEmergencia" />
        </div>
        <div>
          <b-form-group label="Fecha de egreso:">
            <b-form-input
              type="date"
              v-model.trim="form.fecha"
              placeholder="Ingresar fecha de egreso"
            ></b-form-input>
          </b-form-group>
          <b-form-group label="Hora de egreso:">
            <b-form-input
              type="time"
              v-model.trim="form.hora"
              placeholder="Ingresar hora de egreso"
            ></b-form-input>
          </b-form-group>
        </div>
      </template>
      <template #modal-footer="{}">
        <b-button variant="primary" @click="
          onPatientQuit()
        "
          >Aceptar</b-button
        >
        <b-button variant="danger" @click="$bvModal.hide('modal-2-egreso')"
          >Cancelar</b-button
        >
      </template>
    </b-modal>
    <b-modal id="modal-3-bank" ref="modal-3-bank" title="Desactivar banco">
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
        ¿Desea desactivar el banco: {{ form.name }} ?
      </h6>
      <template>
        <div>
          <b-form-group label="Motivo del egreso:">
            <b-form-radio-group
                      id="radio-group-egreso"
                      v-model="selectedQuitOption"
                      :options="optionsQuit"
                      name="radio-options-2"
                    ></b-form-radio-group>
          </b-form-group>
        </div>
      </template>
      <template #modal-footer="{}">
        <b-button
          type="submit"
          variant="primary"
          @click="onState()
                  $bvModal.hide('modal-3-bank')"
          >Desactivar</b-button
        >
        <b-button variant="danger" @click="$bvModal.hide('modal-3-bank')"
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
              <h4 class="card-title mt-3">Egresos emergencia</h4>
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
                    ><h6 class="success"><strong></strong></h6></b-badge
                  >
                </h5>
                <h5 v-else>
                  <b-badge variant="light"
                    ><h6 class="danger"><strong>EN EMERGENCIAS</strong></h6></b-badge
                  >
                </h5>
              </div>
              <!-- Notas -->
              <div slot="notas" slot-scope="props">
                <b-badge
                  v-if="['PENDIENTE', ' ', null].includes(props.rowData.cuentas[0].motivo)"
                  variant="danger"
                  class="mb-1 d-block"
                >
                  Falta nota de ingreso
                </b-badge>
                <b-badge
                  v-if="['PENDIENTE', ' ', null].includes(props.rowData.cuentas[0].motivo_egreso)"
                  variant="warning"
                  class="mb-1 d-block"
                >
                  Falta nota de egreso
                </b-badge>
                <b-badge
                  v-if="!props.rowData.cuentas[0].detalle_honorarios || props.rowData.cuentas[0].detalle_honorarios.length === 0"
                  variant="danger"
                  class="mb-1 d-block"
                >
                  Sin honorarios médicos
                </b-badge>
                <b-badge
                  v-if="!['PENDIENTE', ' ', null].includes(props.rowData.cuentas[0].motivo) && !['PENDIENTE', ' ', null].includes(props.rowData.cuentas[0].motivo_egreso) && props.rowData.cuentas[0].detalle_honorarios && props.rowData.cuentas[0].detalle_honorarios.length > 0"
                  variant="success"
                  class="d-block"
                >
                  Notas completas
                </b-badge>
              </div>
              <!-- Botones -->
              <template slot="actions" slot-scope="props">
                <div class="button-container">
                  <b-button
                    @click="setData(props.rowData); $bvModal.show('modal-2-egreso')"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="dark"
                    :disabled="['PENDIENTE', ' ', null].includes(props.rowData.cuentas[0].motivo) || ['PENDIENTE', ' ', null].includes(props.rowData.cuentas[0].motivo_egreso) || !props.rowData.cuentas[0].detalle_honorarios || props.rowData.cuentas[0].detalle_honorarios.length === 0"
                    v-b-tooltip.top="['PENDIENTE', ' ', null].includes(props.rowData.cuentas[0].motivo) ? 'Falta nota de ingreso' : ['PENDIENTE', ' ', null].includes(props.rowData.cuentas[0].motivo_egreso) ? 'Falta nota de egreso' : !props.rowData.cuentas[0].detalle_honorarios || props.rowData.cuentas[0].detalle_honorarios.length === 0 ? 'Sin honorarios médicos' : 'Egresar paciente'"
                  >
                    Egresar paciente
                  </b-button>

                  <b-button
                    v-b-tooltip.top="'Trasladar paciente'"
                    @click="setData(props.rowData); $bvModal.show('modal-1-traslado')"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="success"
                  >
                    Trasladar paciente
                  </b-button>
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
import { mapGetters } from 'vuex'
import TotalEgresoModal from '../../../../components/TotalEgresoModal'
import reciboEmergenciaMixin from '../../../../mixins/reciboEmergenciaMixin'

export default {
  name: 'Bank',
  mixins: [reciboEmergenciaMixin],
  components: {
    vuetable: Vuetable,
    'vuetable-pagination-bootstrap': VuetablePaginationBootstrap,
    'datatable-heading': DatatableHeading,
    'total-egreso-modal': TotalEgresoModal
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
    ])
  },
  data () {
    return {
      from: 0,
      to: 0,
      total: 0,
      perPage: 5,
      search: '',
      totPagado: 0,
      form: {
        id: 0,
        nombres: '',
        apellidos: '',
        expediente: '',
        cui: '',
        state: 1,
        fecha: null,
        hora: null
      },
      alertSecs: 5,
      motivoEgresoEmergencia: '',
      motivoTrasladoEmergencia: '',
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
      selectedQuitOption: 7,
      optionsQuit: [
        { text: 'Fallecido', value: 0 },
        { text: 'Egreso normal', value: 7 },
        { text: 'Contraindicado', value: 8 },
        { text: 'Referido', value: 9 }
      ],
      selectedTrasOption: 1,
      optionsTraslado: [
        { text: 'Quirófano', value: 3 },
        { text: 'Hospitalización', value: 1 },
        { text: 'Intensivos', value: 4 }
      ],
      apiBase: apiUrl + '/expedientes/listEmergencia',
      fields: [
        {
          name: '__slot:actions',
          title: 'Acciones',
          titleClass: '',
          dataClass: 'text-muted'
        },
        {
          name: 'nombres',
          sortField: 'nombres',
          title: 'Nombre',
          dataClass: 'list-item-heading'
        },
        {
          name: 'apellidos',
          sortField: 'appellidos',
          title: 'Apellidos',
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
          name: '__slot:notas',
          title: 'Notas',
          titleClass: '',
          dataClass: 'text-muted'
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
          key: 'seleccion',
          label: 'Selección',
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
          this.form.fecha = null
          this.form.hora = null
          break
        }
        case 'update': {
          this.$v.$reset()
          this.$refs['modal-2-egreso'].hide()
          this.form.id = 0
          this.form.name = ''
          this.form.state = 1
          this.form.fecha = null
          this.form.hora = null
          break
        }
      }
    },
    onValidate (action) {
      this.$v.$touch()
      if ((this.selectedHab === null && (this.selectedTrasOption === 1 || this.selectedTrasOption === 4)) || this.motivoTrasladoEmergencia === '') {
        this.alertErrorText = 'Revisa que todos los campos requeridos esten llenos'
        this.showAlertError()
      } else {
        this.onState()
        this.$bvModal.hide('modal-1-traslado')
      }
    },
    setData (data) {
      this.form.nombres = data.nombres
      this.form.name = data.nombres + ' ' + data.apellidos
      this.form.apellidos = data.apellidos
      this.form.state = data.estado
      this.form.id = data.id
      this.idCuentaEgreso = data.cuentas && data.cuentas[0] ? data.cuentas[0].id : null
      this.getCuentas(data.id)
    },
    onState () {
      let me = this
      axios
        .put(apiUrl + '/expedientes/changeState', {
          id: this.form.id,
          estado: this.selectedTrasOption,
          estado_anterior: 5,
          motivo: this.motivoTrasladoEmergencia,
          user: me.currentUser.user,
          tipo_cuenta: this.selectedTrasOption,
          fecha: null,
          hora: null
        })
        .then((response) => {
          this.motivoTrasladoEmergencia = ''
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
    onPatientQuit () {
      if (this.motivoEgresoEmergencia === '') {
        this.alertErrorText = 'No se ingresó una nota de egreso'
        this.showAlertError()
      } else if (!this.form.fecha || !this.form.hora) {
        this.alertErrorText = 'Ingrese la fecha y la hora de egreso'
        this.showAlertError()
      } else {
        let me = this
        // Mismo egreso que en Enfermería > Emergencias: calcula el derecho de
        // emergencia, cierra la habitacion y guarda fecha/hora de egreso.
        axios
          .put(apiUrl + '/expedientes/egresoEmergencia', {
            id: this.form.id,
            estado: this.selectedQuitOption,
            fecha: this.form.fecha,
            hora: this.form.hora,
            user: me.currentUser.user,
            egreso: { observaciones: this.motivoEgresoEmergencia }
          })
          .then((response) => {
            this.motivoEgresoEmergencia = ''
            me.alertVariant = 'info'
            me.showAlert()
            me.alertText = 'Se ha egresado el paciente ' + me.form.nombres + ' exitosamente'
            me.$refs.vuetable.refresh()
            me.$refs['modal-2-egreso'].hide()
            me.$refs.totalEgreso.mostrar(me.idCuentaEgreso, me.form.name)
            // Mismo proceso que en emergencia: al egresar se descargan la hoja de
            // emergencia y el recibo provisional.
            me.generarReporteHojaEmergenciaPDF(me.form.id, true)
          })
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
      })
    },
    inputPaymentType (inptPay) {
      this.paymentType = inptPay
    }
  }
}
</script>
