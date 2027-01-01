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
    <b-modal id="modal-1-bank" ref="modal-1-bank" title="Agregar banco">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <b-form @submit="$event.preventDefault()">
        <b-form-group label="Nombre:">
          <b-form-input
            v-model.trim="$v.form.name.$model"
            :state="!$v.form.name.$error"
            placeholder="Ingresar nombre del banco"
          ></b-form-input>
          <div v-if="$v.form.name.required.$invalid" class="invalid-feedback">
            Debe ingresar el nombre
          </div>
        </b-form-group>
      </b-form>
      <template #modal-footer="{}">
        <b-button variant="primary" @click="onValidate('save')"
          >Guardar</b-button
        >
        <b-button variant="danger" @click="closeModal('save')"
          >Cancelar</b-button
        >
      </template>
    </b-modal>
    <b-modal id="modal-pdf" ref="modal-pdf" title="Generar PDF" size="xl" :dialog-class="{ 'modal-pdf-max': pdfMax }">
      <div id="previewContainer">
        <iframe :src="previewURL" width="100%" :height="pdfMax ? 'calc(100vh - 160px)' : '700px'"></iframe>
      </div>
      <template #modal-footer="{}">
        <b-button variant="secondary" @click="pdfMax = !pdfMax">
          <i :class="pdfMax ? 'ri-fullscreen-exit-line' : 'ri-fullscreen-line'"></i> {{ pdfMax ? 'Minimizar' : 'Maximizar' }}
        </b-button>
        <b-button variant="primary" @click="descargarpdf()">Guardar</b-button>
        <b-button variant="danger" @click="closeModal('pdf')">Cancelar</b-button>
      </template>
    </b-modal>
    <b-modal id="modal-voucher" ref="modal-voucher" title="Crear Voucher" size="lg">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <b-form @submit="$event.preventDefault()">
        <b-form-group label="Seleccionar Médico">
          <v-select
              name="medico"
              v-model="selectedMedico"
              :options="medicos"
              :filterable="false"
              placeholder="Seleccione el médico"
              @search="onSearchDatosMedicos"
              @input="onMedicoSelected"
          >
              <template v-slot:option="option">{{ option.nombre }}</template>
              <template slot="selected-option" slot-scope="option">{{ option.nombre }}</template>
          </v-select>
        </b-form-group>

        <b-form-group label="Cantidad:">
          <b-form-input
            disabled
            type="number"
            v-model="formVoucher.cantidad"
          ></b-form-input>
        </b-form-group>

        <b-form-group label="Manejo de cuenta (opcional):" description="Lo que el hospital cobra sobre los honorarios (p. ej. 5%). Se descuenta del total a entregar.">
          <b-input-group prepend="Q">
            <b-form-input type="number" min="0" step="0.01" v-model="formVoucher.manejo_cuenta" placeholder="0.00"></b-form-input>
            <b-input-group-append>
              <b-button variant="outline-secondary" :disabled="!formVoucher.cantidad" @click="formVoucher.manejo_cuenta = (Math.round(Number(formVoucher.cantidad) * 5) / 100).toFixed(2)">5%</b-button>
            </b-input-group-append>
          </b-input-group>
          <div class="mt-1"><strong>Total a entregar: Q{{ totalAEntregar.toFixed(2) }}</strong></div>
        </b-form-group>

        <b-form-group label="Cantidad en letras (total a entregar):">
          <b-form-input disabled :value="cantidadEnLetras"></b-form-input>
        </b-form-group>

        <b-form-group label="Observaciones:">
          <b-form-input
            type="text"
            v-model="formVoucher.observaciones"
            placeholder="Ingresar observaciones"
          ></b-form-input>
        </b-form-group>

        <b-form-group label="Desglose de lo entregado al médico:">
          <b-row>
            <b-col md="4">
              <label>Efectivo:</label>
              <b-form-input type="number" v-model="formVoucher.pago_efectivo" placeholder="Q0.00"></b-form-input>
            </b-col>
            <b-col md="4">
              <label>Depósito a médico:</label>
              <b-form-input type="number" v-model="formVoucher.pago_transferencia_hospital" placeholder="Q0.00"></b-form-input>
            </b-col>
            <b-col md="4">
              <label>Transferencia del paciente:</label>
              <b-form-input type="number" v-model="formVoucher.pago_transferencia_paciente" placeholder="Q0.00"></b-form-input>
            </b-col>
          </b-row>
          <div class="mt-2"><strong>Total entregado: Q{{ totalEntregado.toFixed(2) }}</strong></div>
          <div v-if="honorariosElegidos.length && !entregadoCuadra" class="mt-1 text-danger">
            El total entregado debe ser igual al total a entregar (Q{{ totalAEntregar.toFixed(2) }}).
          </div>
        </b-form-group>

        <!-- Honorarios pendientes del medico (de cualquier fecha): se eligen los que se pagan hoy. -->
        <b-form-group v-if="medicoYaSeleccionado" label="Honorarios pendientes (marque los que se pagan):">
          <b-form-checkbox v-model="soloHonorariosHoy" class="mb-2">Solo honorarios del día</b-form-checkbox>
          <b-table
            small striped hover bordered
            :items="pacientesVisibles"
            :fields="[
              { key: 'sel', label: '' },
              { key: 'paciente', label: 'Nombre del Paciente' },
              { key: 'expediente', label: 'No. Expediente' },
              { key: 'lugar', label: 'Lugar' },
              { key: 'tipoPago', label: 'Tipo de Pago' },
              { key: 'fecha', label: 'Fecha' },
              { key: 'total', label: 'Honorarios' }
            ]"
            show-empty
            empty-text="El médico no tiene honorarios pendientes"
          >
            <template #head(sel)>
              <b-form-checkbox :checked="pacientesVisibles.length > 0 && honorariosElegidos.length === pacientesVisibles.length" @change="v => (honorariosElegidos = v ? pacientesVisibles.map(p => p.id) : [])"></b-form-checkbox>
            </template>
            <template #cell(sel)="data">
              <b-form-checkbox v-model="honorariosElegidos" :value="data.item.id"></b-form-checkbox>
            </template>
            <template #cell(fecha)="data">
              {{ new Date(data.item.fecha).toLocaleDateString('es-GT') }}
            </template>
            <template #cell(total)="data">
              Q{{ data.item.total.toFixed(2) }}
            </template>
          </b-table>
        </b-form-group>

      </b-form>

      <template #modal-footer="{}">
        <b-button variant="primary" :disabled="!entregadoCuadra" @click="crearVoucher()">Crear</b-button>
        <b-button variant="danger" @click="closeModal('save 2')">Cancelar</b-button>
      </template>
    </b-modal>
    <b-modal id="modal-reimprimir" title="Reimprimir voucher de honorarios" size="lg" hide-footer>
      <b-form-group label="Fecha del voucher:">
        <b-form-input type="date" v-model="fechaReimprimir" @change="cargarVouchers()"></b-form-input>
      </b-form-group>
      <b-table :items="vouchersReimprimir" :fields="camposReimprimir" small striped show-empty empty-text="No hay vouchers en esa fecha">
        <template #cell(cantidad_pagada)="data">Q{{ (Number(data.value) || 0).toFixed(2) }}</template>
        <template #cell(acciones)="data">
          <b-button size="sm" variant="primary" @click="reimprimirVoucher(data.item)">Imprimir</b-button>
        </template>
      </b-table>
    </b-modal>
    <b-row>
      <b-col md="12">
        <iq-card>
            <template v-slot:headerAction>
              <!-- En el template, cambia el botón de abrir modal -->
              <b-button @click="abrirModalVoucher()" class="col-sm" variant="primary">
                Voucher Honorarios
              </b-button>
              <b-button @click="abrirReimprimir()" class="col-sm ml-2" variant="outline-primary">
                Reimprimir voucher
              </b-button>
            </template>
            <template v-slot:headerTitle>
              <h4 class="card-title mt-3">Cortes</h4>
               <div class="iq-search-bar mt-2">
                <b-form action="#" class="searchbox">
                    <b-form-group label="Fecha:">
                      <b-form-input type="date" v-model="selectedDate"></b-form-input>
                      <b-row>
                        <b-col md="12">
                          <b-button
                            @click="getReport()"
                            class="mb-2 mt-2 button-spacing"
                            size="sm"
                            variant="dark"
                          >Ver corte del día</b-button>
                          <b-button
                            @click="primerReporteMedicos()"
                            class="mb-2 mt-2 button-spacing"
                            size="sm"
                            variant="dark"
                          >Ver honorarios médicos del día</b-button>
                          <b-button
                            @click="getMetodosPago()"
                            class="mb-2 mt-2 button-spacing"
                            size="sm"
                            variant="dark"
                          >Ver métodos de pago del día</b-button>
                          <b-button
                            @click="verPacientes()"
                            class="mb-2 mt-2 button-spacing"
                            size="sm"
                            variant="primary"
                          >Ver pacientes egresados</b-button>
                        </b-col>
                      </b-row>
                    </b-form-group>
                    <b-form action="#" class="searchbox">
                      <b-input id="search" placeholder="Buscar..." @input="(val) => searchChange(val)" />
                      <a class="search-link" href="#"><i class="ri-search-line"></i></a>
                    </b-form>
                </b-form>
              </div>
            </template>
          <template v-slot:body>
            <cierre-caja area="hospital" :fecha="selectedDate" />
            <cierre-caja area="honorarios" :fecha="selectedDate" />
            <p v-if="!tablaVisible" class="text-muted mt-2">
              Seleccione una fecha y presione "Ver pacientes egresados" para ver los pacientes con esa fecha de egreso.
            </p>
            <div v-if="tablaVisible">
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
              <!-- Fecha de egreso formateada -->
              <div slot="fecha_egreso" slot-scope="props">
                {{ props.rowData.fecha_egreso ? formatearFecha(props.rowData.fecha_egreso) : '' }}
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
                    ><h6 class="danger"><strong>PAGADA</strong></h6></b-badge
                  >
                </h5>
              </div>
              <!-- Botones -->
              <template slot="actions" slot-scope="props">
                <b-button-group>
                  <b-button
                    @click="verDetalle(props.rowData)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="dark"
                  >Ver detalle</b-button>
                </b-button-group>
              </template>
              <!-- Paginacion -->
            </vuetable>
            <vuetable-pagination-bootstrap
                ref="pagination"
                @vuetable-pagination:change-page="onChangePage"
              />
            </div>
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
import JsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { totalOxigeno } from '../../../../Utils/oxigeno'
import { mapGetters } from 'vuex'
import CierreCaja from '../../../../components/CierreCaja'
import moment from 'moment'
import { fechaLarga } from '../../../../Utils'
import { notasDelCorte, dibujarNotas } from '../../../../Utils/notasCorte'
import logo from '../../../../../src/assets/images/logo.png'
import { numeroALetras } from '../../../../Utils/numeroALetras'

export default {
  name: 'Bank',
  components: {
    vuetable: Vuetable,
    'vuetable-pagination-bootstrap': VuetablePaginationBootstrap,
    'datatable-heading': DatatableHeading,
    'cierre-caja': CierreCaja
  },
  setup () {
    return { $v: useVuelidate() }
  },
  beforeMount () {
    const today = new Date()
    const yyyy = today.getFullYear()
    const mm = String(today.getMonth() + 1).padStart(2, '0')
    const dd = String(today.getDate()).padStart(2, '0')
    this.selectedDate = `${yyyy}-${mm}-${dd}`
  },
  mounted () {
    xray.index()
  },
  computed: {
    cantidadEnLetras () {
      // Q0 es valido (honorarios de cortesia). Es lo que se le paga al medico (neto).
      const c = this.formVoucher.cantidad
      return c === null || c === '' || isNaN(c) ? '' : numeroALetras(this.totalAEntregar)
    },
    manejoCuenta () {
      return Math.round((parseFloat(this.formVoucher.manejo_cuenta) || 0) * 100) / 100
    },
    // Honorarios elegidos menos el manejo de cuenta.
    totalAEntregar () {
      return Math.round(((Number(this.formVoucher.cantidad) || 0) - this.manejoCuenta) * 100) / 100
    },
    ...mapGetters([
      'currentUser'
    ]),
    // Honorarios del voucher: todos los pendientes, o solo los registrados hoy (hora GT).
    pacientesVisibles () {
      if (!this.soloHonorariosHoy) return this.pacientes
      const diaGT = d => new Date(d).toLocaleDateString('en-CA', { timeZone: 'America/Guatemala' })
      const hoy = diaGT(new Date())
      return this.pacientes.filter(p => diaGT(p.fecha) === hoy)
    },

    selectedDateFormatted () {
      if (!this.selectedDate) return ''
      const [y, m, d] = this.selectedDate.split('-')
      return `${d}-${m}-${y}`
    },
    fechaCorteTitulo () {
      return fechaLarga(this.selectedDate)
    },
    totalEntregado () {
      return (parseFloat(this.formVoucher.pago_efectivo) || 0) +
        (parseFloat(this.formVoucher.pago_transferencia_hospital) || 0) +
        (parseFloat(this.formVoucher.pago_transferencia_paciente) || 0)
    },
    // Lo entregado (desglose) debe coincidir al centavo con la suma de honorarios elegidos.
    entregadoCuadra () {
      return Math.round(this.totalEntregado * 100) === Math.round(this.totalAEntregar * 100)
    }
  },
  data () {
    return {
      from: 0,
      to: 0,
      total: 0,
      perPage: 5,
      search: '',
      detalle: [],
      pagoCuentas: [],
      pdf: new JsPDF(),
      pdfName: '',
      previewURL: '',
      pdfMax: false,
      cierre: null,
      notas: '',
      selectedDate: null,
      encabezado: {
        id: 0,
        fecha: null,
        nit: null,
        usuario: null,
        total: null
      },
      form: {
        id: 0,
        name: '',
        state: 1
      },
      alertSecs: 5,
      alertCountDown: 0,
      alertCountDownError: 0,
      alertText: '',
      alertErrorText: '',
      alertVariant: '',
      apiBase: apiUrl + '/cuentas/payList',
      tablaVisible: false,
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
          name: 'total_hospital',
          title: 'Total Hospital',
          dataClass: 'list-item-heading'
        },
        {
          name: 'total_honorarios',
          title: 'Total Honorarios',
          dataClass: 'list-item-heading'
        },
        {
          name: 'total_laboratorio',
          title: 'Total Laboratorio',
          dataClass: 'list-item-heading'
        },
        {
          name: 'total',
          sortField: 'total',
          title: 'Gran Total',
          dataClass: 'list-item-heading'
        },
        {
          name: 'total_pagado',
          sortField: 'total_pagado',
          title: 'Total Pagado',
          dataClass: 'list-item-heading'
        },
        {
          name: 'pendiente_de_pago',
          sortField: 'pendiente_de_pago',
          title: 'Pendiente de pago',
          dataClass: 'list-item-heading'
        },
        {
          name: '__slot:fecha_egreso',
          title: 'Fecha de egreso',
          dataClass: 'list-item-heading'
        },
        {
          name: '__slot:estado',
          title: 'Estado',
          titleClass: '',
          dataClass: 'text-muted',
          width: '25%'
        }
      ],
      fieldsCampos: [
        {
          key: 'Descripcion',
          label: 'Descripcion',
          sortable: true
        },
        {
          key: 'costo',
          label: 'Costo',
          sortable: true
        }
      ],
      // MEDICOS
      pdf_select_medicos: null,
      fechaActual: null,
      fechaFiltro: null,
      medicoYaSeleccionado: false,
      numero_voucher: null,
      fechaReimprimir: null,
      vouchersReimprimir: [],
      camposReimprimir: [
        { key: 'id', label: 'No.' },
        { key: 'nombre_medico', label: 'Médico' },
        { key: 'cantidad_pagada', label: 'Cantidad' },
        { key: 'created_by', label: 'Usuario' },
        { key: 'acciones', label: '' }
      ],
      dataMedicos: null,
      selectedMedico: null,
      medicos: [],
      pacientes: [],
      honorariosElegidos: [],
      cortesDia: [],
      soloHonorariosHoy: false,
      formVoucher: {
        id_paciente: null,
        medico: null,
        cantidad: null,
        cantidadEscrita: null,
        observaciones: null,
        total: 0,
        pago_efectivo: 0,
        pago_transferencia_hospital: 0,
        pago_transferencia_paciente: 0,
        manejo_cuenta: null
      }
    }
  },
  watch: {
    // Al cambiar el filtro solo quedan elegidos los honorarios que se ven.
    soloHonorariosHoy () {
      const visibles = this.pacientesVisibles.map(p => p.id)
      this.honorariosElegidos = this.honorariosElegidos.filter(id => visibles.includes(id))
    },
    honorariosElegidos (ids) {
      const elegidos = this.pacientes.filter(p => ids.includes(p.id))
      this.formVoucher.id_paciente = elegidos.map(p => p.id)
      this.formVoucher.cantidad = +elegidos.reduce((a, p) => a + p.total, 0).toFixed(2)
    },
    selectedMedico (newValue) {
      if (newValue) {
        this.formVoucher.medico = newValue
        this.formVoucher.id_paciente = null
        // No llames a agregarPacientes, ya maneja esto
      } else {
        this.pacientes = []
        this.honorariosElegidos = []
        this.formVoucher.cantidad = 0
        this.formVoucher.medico = null
      }
    }
  },
  validations () {
    return {
      form: {
        name: { required }
      },
      selectedDate: { required }
    }
  },
  methods: {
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
          this.$refs['modal-1-bank'].hide()
          this.form.id = 0
          this.form.name = ''
          this.form.state = 1
          break
        }
        case 'update': {
          this.$v.$reset()
          this.$refs['modal-2-bank'].hide()
          this.form.id = 0
          this.form.name = ''
          this.form.state = 1
          break
        }
        case 'save 2': {
          this.$v.$reset()
          this.$refs['modal-voucher'].hide()
          this.form.id = 0
          this.form.fecha_ingreso = ''
          this.form.descripcion = ''
          this.form.motivo = ''
          this.form.otros = ''
          this.form.total = 0
          this.form.id_expediente = 1
          this.form.state = 1
          this.$refs['modal-voucher'].hide()
          this.formVoucher.medico = null
          this.formVoucher.total = 0
          this.formVoucher.cantidad = null
          this.selectedReport = null
          this.selectedReport = null
          this.medicos = []
          this.pacientes = []
          this.dataMedicos = null
          this.selectedMedico = null
          this.formVoucher.cantidadEscrita = null
          break
        }
      }
    },
    formatFecha (fecha) {
      const [year, month, day] = fecha.split('-')
      return `${day}-${month}-${year}`
    },
    onValidate (action) {
      this.$v.$touch()
      if (this.$v.$error !== true) {
        if (action === 'save') {
          this.onSave()
        } else if (action === 'update') {
          this.onUpdate()
        }
      } else {
        this.alertErrorText = 'Revisa que todos los campos requeridos esten llenos'
        this.showAlertError()
      }
    },
    /* setData (data) {
      this.form.name = data.nombre
      this.form.state = data.estado
      this.form.id = data.id
    }, */
    setData (data) {
      this.form.id = data.id
      this.form.name = data.nombres
      this.getDetail(data.id, data)
    },
    getDetail (num, data) {
      this.pagoCuentas = []
      axios.get(apiUrl + '/cuentas/getByAccount', {
        params: {
          id: num
        }
      }).then((response) => {
        this.detalle = response.data
        response.data.forEach(element => {
          if (element.detalle_pago_cuentas.length > 0) {
            element.detalle_pago_cuentas.forEach(i => {
              this.pagoCuentas.push(i)
            })
          }
        })
        console.log(this.pagoCuentas)
        this.printSale(data, 1)
      })
    },
    // Ver detalle -> previsualiza el PDF de gastos médicos del paciente (cuenta parcial).
    verDetalle (rowData) {
      const id = rowData.expediente ? rowData.expediente.id : rowData.id_expediente
      const nombres = rowData.expediente ? rowData.expediente.nombres : ''
      const apellidos = rowData.expediente ? rowData.expediente.apellidos : ''
      axios.get(apiUrl + `/consumos/cuentaParcial/${id}`)
        .then((response) => {
          this.generarPDF_CuentaParcial(response.data, `${nombres} ${apellidos}`, response.data.fechaFormateada)
        })
        .catch((error) => {
          console.error('Error al generar el detalle de gastos médicos:', error)
          this.alertVariant = 'danger'
          this.showAlert()
          this.alertText = 'Hubo un problema al generar el detalle. Intente nuevamente.'
        })
    },
    generarPDF_CuentaParcial (data, nombrePaciente, FechaIngreso) {
      // Fecha del informe: la del egreso (hora GT); si aun no egresa, la de hoy.
      const fechaActual = data.fechaEgreso ? new Date(`${data.fechaEgreso}T${data.horaEgreso || '00:00:00'}`) : new Date()
      const fechaFormateada = fechaActual.toLocaleDateString('es-ES')
      const opcionesHora = { hour: '2-digit', minute: '2-digit', hour12: true }
      const horaFormateada = fechaActual.toLocaleTimeString('es-ES', opcionesHora)

      let mensajeDias
      if (!FechaIngreso) {
        mensajeDias = 'NO ASIGNADA'
      } else {
        const fechaIngreso = new Date(FechaIngreso)
        const diferenciaMs = fechaActual - fechaIngreso
        mensajeDias = Math.max(1, Math.floor(diferenciaMs / (1000 * 60 * 60 * 24)))
      }
      // Dias cobrados por el backend (corte 2 PM): 46 horas son 2 dias, no 1 ni 3.
      if (data && data.diasEstancia) mensajeDias = data.diasEstancia
      const hospitalizacion = data.costoTotal ?? 0

      try {
        const ConsumoTotal = data.consumos.reduce((acc, item) => acc + parseFloat(item.subtotal), 0)
        const ConsumoComunTotal = data.consumosComunes.reduce((acc, item) => acc + parseFloat(item.total), 0)
        const ConsumoMedicamentosTotal = data.consumosMedicamentos.reduce((acc, item) => acc + parseFloat(item.total), 0)
        const ConsumoAnestesicosTotal = (data.consumosAnestesicos || []).reduce((acc, item) => acc + parseFloat(item.total), 0)
        const ConsumoQuirurgicosTotal = data.consumosQuirurgicos.reduce((acc, item) => acc + parseFloat(item.total), 0)
        // Los servicios se muestran sumados dentro de material médico quirúrgico.
        const OxigenoTotal = totalOxigeno(data.consumos)
        const MaterialQuirurgicoConServicios = ConsumoQuirurgicosTotal + ConsumoTotal - OxigenoTotal
        const ExamenesTotal = data.examenes.reduce((acc, item) => acc + parseFloat(item.total), 0)
        const ServicioSalaOperacionesTotal = data.salaOperaciones.reduce((acc, item) => acc + parseFloat(item.total), 0)
        const TotalHonorarios = data.honorarios.reduce((acc, item) => acc + parseFloat(item.total), 0)
        const EmergenciasMedicoInterno = Number(data.EmergenciasMedicoInterno) || 0
        const medicosOrdenados = data.honorarios.sort((a, b) => b.total - a.total)

        const TotalGeneral = ConsumoTotal + ConsumoComunTotal + ConsumoMedicamentosTotal + ConsumoAnestesicosTotal + ConsumoQuirurgicosTotal + ServicioSalaOperacionesTotal + EmergenciasMedicoInterno + hospitalizacion
        const TotalGeneral2 = ConsumoTotal + ConsumoComunTotal + ConsumoMedicamentosTotal + ConsumoAnestesicosTotal + ConsumoQuirurgicosTotal + ServicioSalaOperacionesTotal + EmergenciasMedicoInterno + hospitalizacion
        const TotalApagar = TotalGeneral2 + TotalHonorarios
        const doc = new JsPDF({ format: 'letter' })

        doc.setFontSize(10).setFont(undefined, 'bold')
        doc.text('HOSPITAL DE ESPECIALIDADES DE OCCIDENTE S.A. QUETZALTENANGO', 110, 10, { align: 'center' })
        doc.setFontSize(10).setFont(undefined, 'normal')
        doc.text('CUENTA TOTAL DE PACIENTE', 110, 14, { align: 'center' })
        doc.setFontSize(8).setFont(undefined, 'normal')
        doc.text('NOMBRE DEL PACIENTE:', 14, 20)
        doc.text(`${nombrePaciente}`, 50, 20)
        doc.text('CUARTO NO.:', 14, 27)
        doc.text(`${data.numerohabitacion}`, 40, 27)
        doc.text('TIPO DE SERVICIO:', 70, 27)
        doc.text(`${data.tipoServicio || ''}`, 100, 27)
        doc.text('D/ESTANCIA: ', 130, 27)
        doc.text(`${mensajeDias}`, 170, 27)
        doc.text('MD TRATANTE:', 14, 34)
        doc.text(`${data.nombremedico}`, 36, 34)
        autoTable(doc, {
          body: [
            ['HOSPITALIZACION', `Q${hospitalizacion.toFixed(2)}`],
            ['SALA DE OPERACIONES', `Q${ServicioSalaOperacionesTotal.toFixed(2)}`],
            ['CONSUMO MEDICAMENTOS', `Q${ConsumoMedicamentosTotal.toFixed(2)}`],
            ['MATERIAL MEDICO QUIRÚRGICO', `Q${MaterialQuirurgicoConServicios.toFixed(2)}`],
            ['ANESTESICOS', `Q${ConsumoAnestesicosTotal.toFixed(2)}`],
            ['MATERIAL COMÚN', `Q${ConsumoComunTotal.toFixed(2)}`],
            ['OXÍGENO', `Q${OxigenoTotal.toFixed(2)}`],
            ['INTENSIVO', 'Q 0.00'],
            [`EMERGENCIAS  Medico Interno${data.medicoInterno ? `: ${data.medicoInterno}` : ''}`, `Q${EmergenciasMedicoInterno.toFixed(2)}`],
            ['OTROS', ''],
            ['TOTAL HOSPITALIZACION =', `Q${TotalGeneral2.toFixed(2)}`],
            // Descuento aprobado: solo si la cuenta lo tiene (el laboratorio va en su caja).
            ...(Number(data.descuentoAplicado) > 0 ? [[`DESCUENTO APLICADO (${data.descuentoPorcentaje}%) =`, `-Q${Number(data.descuentoAplicado).toFixed(2)}`]] : []),
            ['TOTAL MENOS DESCUENTO =', `Q${(TotalGeneral - (Number(data.descuentoAplicado) || 0)).toFixed(2)}`]
          ],
          startY: 41,
          margin: { bottom: 25 }, // margen inferior en carta
          theme: 'grid',
          styles: { fontSize: 10, cellPadding: 2, textColor: [0, 0, 0] },
          columnStyles: { 0: { halign: 'left' }, 1: { halign: 'left' } }
        })

        const nextTableStartY = doc.lastAutoTable.finalY + 10
        doc.setFontSize(12).setFont(undefined, 'normal')
        doc.text(`FECHA ${fechaFormateada} ${horaFormateada}`, 14, nextTableStartY)
        doc.setFontSize(10).setFont(undefined, 'bold')
        doc.text('HONORARIOS MEDICOS Y OTROS SERVICIOS', 100, nextTableStartY + 15, { align: 'center' })

        const tableRows = medicosOrdenados.map((medico, index) => [
          index + 1,
          medico.medico.nombre,
          medico.descripcion,
          `Q${(Number(medico.total) || 0).toFixed(2)}`
        ])
        autoTable(doc, {
          head: [['#', 'MEDICO', 'DESCRIPCION', 'VALOR']],
          body: tableRows,
          startY: nextTableStartY + 20,
          margin: { bottom: 25 }, // margen inferior en carta
          theme: 'grid',
          styles: { fontSize: 10, cellPadding: 2, textColor: [0, 0, 0] },
          headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], fontStyle: 'bold' },
          alternateRowStyles: { fillColor: [240, 240, 240] }
        })

        const nextTableStartY2 = doc.lastAutoTable.finalY + 10
        doc.setFontSize(10).setFont(undefined, 'bold')
        doc.text('LIQUIDACION', 100, nextTableStartY2, { align: 'center' })
        autoTable(doc, {
          body: [
            ['TOTAL HOSPITALIZACION', `Q${TotalGeneral2.toFixed(2)}`],
            ['TOTAL LAB. BIOMEDICO E.O. S.A.', `Q${ExamenesTotal.toFixed(2)}`],
            ['TOTAL HONORARIOS MEDICOS Y OTROS SERVICIOS', `Q${TotalHonorarios.toFixed(2)}`],
            // Liquidacion para el paciente: incluye laboratorio (lo que se guarda en la cuenta, TotalApagar, no).
            ...(Number(data.descuentoAplicado) > 0 ? [['DESCUENTO VALIDADO', `-Q${Number(data.descuentoAplicado).toFixed(2)}`]] : []),
            ['TOTAL A PAGAR =', `Q${(TotalApagar + ExamenesTotal - (Number(data.descuentoAplicado) || 0)).toFixed(2)}`]
          ],
          startY: nextTableStartY2 + 5,
          margin: { bottom: 25 }, // margen inferior en carta
          theme: 'grid',
          styles: { fontSize: 10, cellPadding: 2, textColor: [0, 0, 0] },
          columnStyles: { 0: { halign: 'left' }, 1: { halign: 'left' } }
        })

        const nextTableStartY3 = doc.lastAutoTable.finalY + 10
        doc.setFontSize(10).setFont(undefined, 'normal')
        doc.text('_______________________________________', 110, nextTableStartY3, { align: 'center' })
        doc.text('Nombre y Firma del Cajero', 110, nextTableStartY3 + 5, { align: 'center' })

        this.pdf = doc
        this.pdfName = `Detalle_gastos_${nombrePaciente}.pdf`
        this.previewURL = URL.createObjectURL(doc.output('blob'))
        this.mostrarPdf()
      } catch (error) {
        console.error('Error al generar el reporte:', error)
      }
    },
    // Metodos de pago de la porcion `campo` (total_hospital o total_honorarios) de las
    // cuentas del corte. Los pagos del cobro por categoria traen `categoria` y se toman
    // exactos; los antiguos (sin categoria) se escalan por la razon campo/total pagado.
    metodosPagoPor (data, campo) {
      const categoria = campo === 'total_honorarios' ? 'honorarios' : 'hospital'
      const camposPago = ['efectivo', 'tarjeta', 'recargoTarjeta', 'deposito', 'cheque', 'seguro', 'transferencia']
      const etiquetasPago = ['Efectivo', 'Tarjeta', 'RecargoTarjeta', 'Deposito', 'Cheque', 'Seguro', 'Transferencia']
      const totalesPago = { efectivo: 0, tarjeta: 0, recargoTarjeta: 0, deposito: 0, cheque: 0, seguro: 0, transferencia: 0 }
      ;(data || []).forEach(item => {
        const pagado = parseFloat(item.total_pagado) || 0
        const razon = pagado > 0 ? (parseFloat(item[campo]) || 0) / pagado : 0
        ;(item.detalle_pago_cuentas || []).forEach(i => {
          const factor = i.categoria ? (i.categoria === categoria ? 1 : 0) : razon
          camposPago.forEach(c => { totalesPago[c] += (parseFloat(i[c]) || 0) * factor })
        })
      })
      const totalMetodosPago = camposPago.reduce((a, c) => a + totalesPago[c], 0)
      return { camposPago, etiquetasPago, totalesPago, totalMetodosPago }
    },
    // Cierre de caja del día seleccionado (quién hizo el corte y quién lo validó).
    // area: hospital | honorarios (se cierran y validan por separado).
    async cierreDelDia (area = 'hospital') {
      try {
        const { data } = await axios.get(apiUrl + '/cierresCaja/list', { params: { area, fecha: this.selectedDate } })
        return data[0] || null
      } catch (e) {
        console.error('Error cargando el cierre de caja:', e)
        return null
      }
    },
    // Escribe en el PDF quién hizo el corte y quién lo validó; devuelve la nueva altura.
    lineasCierre (doc, cierre, x, altura, paso = 0.5) {
      doc.setFontSize(10).setFont(undefined, 'bold')
      doc.text('Corte realizado por: ' + (cierre ? cierre.created_by : 'Caja sin cerrar'), x, altura)
      const validado = !cierre ? 'Pendiente' : !cierre.validado_por ? 'Pendiente de validación'
        : cierre.validado_por + (cierre.corregido_por ? ' (corregido por ' + cierre.corregido_por + ')' : '')
      doc.text('Validado por: ' + validado, x, altura + paso)
      return altura + 2 * paso
    },
    async getReport () {
      const [response, cierre, notas] = await Promise.all([
        axios.get(apiUrl + '/cuentas/listCortesPerDate', { params: { fecha_corte: this.selectedDate } }),
        this.cierreDelDia(),
        notasDelCorte('hospital', this.selectedDate)
      ])
      this.cierre = cierre
      this.notas = notas
      this.detalle = response.data
      this.printSale(response.data, 2)
    },
    async getMetodosPago () {
      const [response, cierre] = await Promise.all([
        axios.get(apiUrl + '/cuentas/listCortesPerDate', { params: { fecha_corte: this.selectedDate } }),
        this.cierreDelDia()
      ])
      this.cierre = cierre
      this.printMetodosPago(response.data)
    },
    printMetodosPago (data) {
      // Corte APARTE de métodos de pago: muestra el dinero real cobrado por método (sin
      // escalar), a diferencia del corte del día que refleja solo consumos de hospital.
      const campos = ['efectivo', 'tarjeta', 'recargoTarjeta', 'deposito', 'cheque', 'seguro', 'transferencia']
      const medioDePago = []
      const totales = { efectivo: 0, tarjeta: 0, recargoTarjeta: 0, deposito: 0, cheque: 0, seguro: 0, transferencia: 0 }
      data.forEach(item => {
        (item.detalle_pago_cuentas || []).forEach(i => {
          const fila = {
            paciente: item.expediente ? (item.expediente.nombres + ' ' + item.expediente.apellidos) : ''
          }
          campos.forEach(c => {
            const v = parseFloat(i[c]) || 0
            totales[c] += v
            fila[c] = 'Q' + v.toFixed(2)
          })
          medioDePago.push(fila)
        })
      })
      if (medioDePago.length === 0) {
        this.alertVariant = 'danger'
        this.showAlert()
        this.alertText = 'No se encontraron métodos de pago en el día.'
        return
      }
      const doc = new JsPDF({ unit: 'cm', format: 'letter' })
      let altura = 1
      doc.addImage(logo, 'PNG', 1.5, 0.2, 3, 3)
      doc.setFontSize(7).setFont(undefined, 'bold')
      doc.text('Hospital de Especialidades', 1.5, 3.3)
      doc.setFontSize(10).setFont(undefined, 'bold')
      doc.text('Corte de métodos de pago ' + this.fechaCorteTitulo, 5, altura)
      altura += 0.5
      doc.text('Fecha de generación: ' + moment(new Date()).format('DD/MM/YYYY'), 5, altura)
      altura += 0.5
      doc.text('Informe generado por: ' + this.currentUser.user, 5, altura)
      altura = this.lineasCierre(doc, this.cierre, 5, altura + 0.5) - 0.5
      autoTable(doc, {
        columns: [
          { header: 'Paciente', dataKey: 'paciente' },
          { header: 'Efectivo', dataKey: 'efectivo' },
          { header: 'Tarjeta', dataKey: 'tarjeta' },
          { header: 'Recargo', dataKey: 'recargoTarjeta' },
          { header: 'Depósito', dataKey: 'deposito' },
          { header: 'Cheque', dataKey: 'cheque' },
          { header: 'Seguro', dataKey: 'seguro' },
          { header: 'Transferencia', dataKey: 'transferencia' }
        ],
        body: medioDePago,
        startY: altura + 0.5,
        margin: { top: 5, bottom: 2.5, left: 1.5, right: 1.5 },
        headStyles: { fontSize: 9, fillColor: [21, 21, 21], textColor: [225, 225, 225], fontStyle: 'bold' },
        bodyStyles: { fontSize: 9 }
      })
      let y = doc.lastAutoTable.finalY + 1
      const totalGeneral = campos.reduce((a, c) => a + totales[c], 0)
      doc.setFontSize(11).setFont(undefined, 'bold')
      campos.forEach(c => {
        doc.text(c.charAt(0).toUpperCase() + c.slice(1) + ': Q.' + totales[c].toFixed(2), 1.5, y)
        y += 0.6
      })
      doc.text('Total métodos de pago: Q.' + totalGeneral.toFixed(2), 1.5, y + 0.2)
      this.pdf = doc
      this.pdfName = 'Corte metodos de pago ' + this.selectedDateFormatted + '.pdf'
      this.previewURL = URL.createObjectURL(doc.output('blob'))
      this.mostrarPdf()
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
      if (this.form.state === 1) {
        axios
          .put(apiUrl + '/banco/deactivate', {
            id: this.form.id
          })
          .then((response) => {
            me.alertVariant = 'warning'
            me.showAlert()
            me.alertText = 'Se ha desactivado el banco ' + me.form.name + ' exitosamente'
            me.$refs.vuetable.refresh()
            me.$refs['modal-3-bank'].hide()
          })
          .catch((error) => {
            me.alertVariant = 'danger'
            me.showAlertError()
            me.alertErrorText = 'Ha ocurrido un error, por favor intente más tarde'
            console.error('There was an error!', error)
          })
      } else {
        axios
          .put(apiUrl + '/banco/activate', {
            id: this.form.id
          })
          .then((response) => {
            me.alertVariant = 'info'
            me.showAlert()
            me.alertText = 'Se ha activado el banco ' + me.form.name + ' exitosamente'
            me.$refs.vuetable.refresh()
            me.$refs['modal-4-bank'].hide()
          })
          .catch((error) => {
            me.alertVariant = 'danger'
            me.showAlertError()
            me.alertErrorText = 'Ha ocurrido un error, por favor intente más tarde'
            console.error('There was an error!', error)
          })
      }
    },
    formatearFecha (fecha) {
      const f = moment(fecha)
      return f.isValid() ? f.format('DD/MM/YYYY') : fecha
    },
    verPacientes () {
      if (!this.selectedDate) {
        this.alertVariant = 'danger'
        this.showAlert()
        this.alertText = 'Seleccione una fecha primero.'
        return
      }
      this.tablaVisible = true
      this.$nextTick(() => {
        if (this.$refs.vuetable) this.$refs.vuetable.refresh()
      })
    },
    makeQueryParams (sortOrder, currentPage, perPage) {
      return {
        criterio: sortOrder[0] ? sortOrder[0].sortField : 'createdAt',
        order: sortOrder[0] ? sortOrder[0].direction : 'desc',
        page: currentPage,
        limit: this.perPage,
        search: this.search,
        fecha_egreso: this.selectedDate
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
    printSale (data, type) {
      this.arrayDetalles = type === 1 ? this.detalle
        : data.map(item => ({
          expediente: item.expediente.expediente,
          factura: item.numero_factura ? item.numero_factura : 'no hay numero de factura registrado',
          nombres: item.expediente.nombres,
          apellidos: item.expediente.apellidos,
          medico: item.expediente.medico ? item.expediente.medico.nombre : '',
          cobro: item.cobrado_por || 'Sin registro',
          numero: item.numero,
          total: item.total_hospital,
          totalPagado: 'Q' + (parseFloat(item.total_hospital) || 0).toFixed(2),
          totalHospital: parseFloat(item.total_hospital) || 0,
          totalDescuento: parseFloat(item.total_descuento) || 0,
          descuento: (parseFloat(item.total_descuento) || 0) > 0 ? 'Q' + parseFloat(item.total_descuento).toFixed(2) : '',
          totalHonorarios: parseFloat(item.total_honorarios) || 0,
          totalLaboratorio: parseFloat(item.total_laboratorio) || 0,
          totalFull: parseFloat(item.total_pagado) || 0,
          categoria: item.categoria || 'Hospitalización',
          // Fecha de cobro (UTC en la BD) en hora de Guatemala; createdAt era el ingreso de la cuenta.
          fecha: moment.utc(item.fecha_cobro || item.updatedAt).utcOffset(-360).format('DD/MM/YYYY'),
          tipo: item.tipo
        }))
      if (this.arrayDetalles.length > 0) {
        var altura = 1
        var ahora = new Date()
        this.encabezado.id = type === 1 ? data.id : null
        this.encabezado.fecha = new Date().toLocaleDateString('es-us', data.fecha)

        this.pdf = new JsPDF({
          unit: 'cm',
          format: 'letter'
        })
        var ingreso = moment(ahora).format('DD/MM/YYYY')
        var imgData = logo
        this.pdf.addImage(imgData, 'PNG', 1.5, 0.2, 3, 3)
        this.pdf.setFontSize(7).setFont(undefined, 'bold')
        this.pdf.text('Hospital de Especialidades', 1.5, 3.3)
        this.pdf.setFontSize(10).setFont(undefined, 'bold')
        if (type === 1) {
          this.pdf.text('Detalle de cuenta ' + data.numero + ' - Paciente: ' + data.expediente.nombres + ' ' + data.expediente.apellidos, 5, altura)
          this.pdfName = 'DetalleCuenta' + data.id + '.pdf'
          altura = altura + 0.5
          this.pdf.text('Total ingresado: Q' + (parseFloat(data.total_pagado) || 0).toFixed(2), 5, altura)
          altura = altura + 0.5
        } else {
          // Agrupar por categoría (5 de paciente + venta libre) y calcular los 4 totales.
          var categorias = ['Hospitalización', 'Emergencia', 'Quimioterapia', 'Estudio de sueño', 'Ambulatorio', 'Venta libre']
          var grupos = {}
          var subtotales = {}
          categorias.forEach(cat => { grupos[cat] = []; subtotales[cat] = 0 })
          var totalHospitalCorte = 0
          var totalDescuentoCorte = 0
          this.arrayDetalles.forEach(item => {
            var cat = categorias.indexOf(item.categoria) !== -1 ? item.categoria : 'Hospitalización'
            grupos[cat].push(item)
            subtotales[cat] += item.totalHospital
            totalHospitalCorte += item.totalHospital
            totalDescuentoCorte += item.totalDescuento
          })
          // Métodos de pago SOLO de la porción de hospital (los honorarios van en su
          // propio corte). Cada pago se escala por la razón hospital de su cuenta, así
          // el total de métodos de pago coincide con el total de hospital.
          var { camposPago, etiquetasPago, totalesPago, totalMetodosPago } = this.metodosPagoPor(data, 'total_hospital')
          this.pdf.text('Corte de hospital del día ' + this.fechaCorteTitulo, 5, altura)
          this.pdfName = 'Corte de hospital del día ' + this.selectedDateFormatted + '.pdf'
          altura = altura + 0.5
        }
        // Encabezado
        this.pdf.text('Fecha de generación: ' + ingreso, 5, altura)
        altura = altura + 0.5
        this.pdf.text('Informe generado por: ', 5, altura)
        this.pdf.setFontSize(10).setFont(undefined, 'normal')
        this.pdf.text(this.currentUser.user, 8.75, altura)
        altura = altura + 0.5
        if (type !== 1) altura = this.lineasCierre(this.pdf, this.cierre, 5, altura)
        // Tabla
        if (type === 1) {
          autoTable(this.pdf, {
            columns: [{ header: 'Descripción', dataKey: 'Descripcion' }, { header: 'Costo', dataKey: 'costo' }, { header: 'Fecha', dataKey: 'createdAt' }],
            body: (this.detalle || []).map(d => ({ ...d, costo: 'Q' + (parseFloat(d.costo) || 0).toFixed(2) })),
            margin: { top: 5, bottom: 2.5 },
            headStyles: {
              fontSize: 9,
              fillColor: [21, 21, 21],
              textColor: [225, 225, 225],
              fontStyle: 'bold'
            },
            bodyStyles: {
              fontSize: 9
            }
          })
          autoTable(this.pdf, {
            columns: [{ header: 'Efectivo', dataKey: 'efectivo' }, { header: 'Tarjeta', dataKey: 'tarjeta' }, { header: 'Recargo', dataKey: 'recargoTarjeta' }, { header: 'Depósito', dataKey: 'deposito' }, { header: 'Cheque', dataKey: 'cheque' }, { header: 'Seguro', dataKey: 'seguro' }, { header: 'Transferencia', dataKey: 'transferencia' }],
            body: (this.pagoCuentas || []).map(p => {
              const fila = { ...p }
              ;['efectivo', 'tarjeta', 'recargoTarjeta', 'deposito', 'cheque', 'seguro', 'transferencia'].forEach(c => { fila[c] = 'Q' + (parseFloat(p[c]) || 0).toFixed(2) })
              return fila
            }),
            margin: { top: 5, bottom: 2.5 },
            headStyles: {
              fontSize: 9,
              fillColor: [21, 21, 21],
              textColor: [225, 225, 225],
              fontStyle: 'bold'
            },
            bodyStyles: {
              fontSize: 9
            }
          })
        } else {
          // Una tabla por categoría con su subtotal; nada se dibuja encima de otra tabla.
          var finalY = altura + 0.5
          categorias.forEach(cat => {
            if (grupos[cat].length === 0) return
            this.pdf.setFontSize(11).setFont(undefined, 'bold')
            this.pdf.text(cat + ' — Q.' + subtotales[cat].toFixed(2), 1.5, finalY + 0.6)
            autoTable(this.pdf, {
              columns: [
                { header: 'Nombre del paciente', dataKey: 'paciente' },
                { header: 'Médico tratante', dataKey: 'medico' },
                { header: 'Cobró', dataKey: 'cobro' },
                { header: 'Factura', dataKey: 'factura' },
                { header: 'Descuento', dataKey: 'descuento' },
                { header: 'Total de la factura', dataKey: 'totalPagado' },
                { header: 'Fecha', dataKey: 'fecha' }
              ],
              body: grupos[cat].map(i => ({ ...i, paciente: `${i.nombres || ''} ${i.apellidos || ''}`.trim() })),
              startY: finalY + 0.8,
              margin: { top: 5, bottom: 2.5, left: 1.5, right: 1.5 },
              headStyles: { fontSize: 9, fillColor: [21, 21, 21], textColor: [225, 225, 225], fontStyle: 'bold' },
              bodyStyles: { fontSize: 9 }
            })
            finalY = this.pdf.lastAutoTable.finalY
          })
          // Solo el dinero de HOSPITAL (los honorarios van en su propio corte; no hay
          // gran total combinado). Debajo de la última tabla, sin solaparse.
          var yTot = (this.pdf.lastAutoTable ? this.pdf.lastAutoTable.finalY : finalY) + 1
          var pageH = this.pdf.internal.pageSize.getHeight()
          if (yTot > pageH - 9) { this.pdf.addPage(); yTot = 1.5 }
          this.pdf.setFontSize(11).setFont(undefined, 'bold')
          this.pdf.text('Total hospital: Q.' + totalHospitalCorte.toFixed(2), 1.5, yTot)
          yTot += 0.5
          if (totalDescuentoCorte > 0) {
            this.pdf.text('Total descuentos: Q.' + totalDescuentoCorte.toFixed(2), 1.5, yTot)
            yTot += 0.5
          }
          this.pdf.setFontSize(9).setFont(undefined, 'normal')
          this.pdf.text('Métodos de pago (hospital)', 1.5, yTot)
          // Métodos de pago en tabla (más estético).
          autoTable(this.pdf, {
            columns: [
              { header: 'Método', dataKey: 'metodo' },
              { header: 'Monto', dataKey: 'monto' }
            ],
            body: camposPago.map((c, idx) => ({ metodo: etiquetasPago[idx], monto: 'Q.' + totalesPago[c].toFixed(2) }))
              .concat([{ metodo: 'Total métodos de pago', monto: 'Q.' + totalMetodosPago.toFixed(2) }]),
            startY: yTot + 0.3,
            margin: { top: 5, bottom: 2.5, left: 1.5 },
            tableWidth: 10,
            theme: 'grid',
            headStyles: { fontSize: 10, fillColor: [21, 21, 21], textColor: [225, 225, 225], fontStyle: 'bold' },
            bodyStyles: { fontSize: 10 },
            didParseCell: (d) => {
              if (d.row.index === camposPago.length) { d.cell.styles.fontStyle = 'bold' }
            }
          })
          dibujarNotas(this.pdf, this.notas, this.pdf.lastAutoTable.finalY + 0.6, { top: 1.5, bottom: 1.5, left: 1.5, right: 1.5 })
        }
        var pdfData = this.pdf.output('blob')
        // Convert PDF to data URL
        var pdfURL = URL.createObjectURL(pdfData)
        this.previewURL = pdfURL
        this.mostrarPdf()
      } else {
        this.alertVariant = 'danger'
        this.showAlert()
        this.alertText = 'No se encontraron datos.'
      }
    },
    // Abre el PDF en una pestaña nueva; si el navegador bloquea la ventana, usa el modal.
    mostrarPdf () {
      if (!window.open(this.previewURL, '_blank')) this.$refs['modal-pdf'].show()
    },
    descargarpdf () {
      this.pdf.save(this.pdfName)
    },
    // VOUCHER HONORARIOS MEDICOS

    onSearchDatosMedicos (search, loading) {
      if (search.length) {
        loading(true)
        this.onSearchMedicos(search, loading)
      }
    },
    onSearchMedicos (search, loading) {
      const params = { search }
      // Solo agrega fecha si el médico ya fue seleccionado antes y hay una fecha de filtro
      if (this.medicoYaSeleccionado && this.fechaFiltro) {
        params.fecha = this.fechaFiltro
      }

      axios.get(apiUrl + '/voucher/getSearch', { params })
        .then((response) => {
          this.fechaActual = response.data.fechaActual
          this.fechaFiltro = this.fechaFiltro || this.fechaActual // solo la primera vez
          this.numero_voucher = response.data.numero
          this.medicos = response.data.Medicos
          loading(false)
        })
    },
    agregarPacientes (newValue) {
      this.formVoucher.medico = newValue
      const idMedico = newValue.id
      axios.get(apiUrl + '/reporte/medicos/optenerPacientes', {
        params: {
          idMedico: idMedico
        }
      })
        .then(response => {
          this.pacientes = response.data.pacientes
          this.formVoucher.cantidad = response.data.Total
          const idsPacientes = this.pacientes.map(paciente => paciente.id)
          this.formVoucher.id_paciente = idsPacientes
          console.log(response.data)
          if (response.data.Total === 0) {
            alert('El medico seleccionado no posee honorarios')
          }
        })
        .catch(error => {
          console.error('Error al obtener los pacientes:', error)
        })
    },
    crearVoucher () {
      const c = this.formVoucher.cantidad
      if (!this.honorariosElegidos.length || c === null || c === '' || isNaN(c)) {
        alert('Seleccione al menos un honorario a pagar.')
        return
      }
      if (Number(c) < 0) {
        alert('La cantidad no puede ser negativa.')
        return
      }
      if (this.manejoCuenta < 0 || this.manejoCuenta > Number(c)) {
        alert('El manejo de cuenta debe estar entre Q0 y la cantidad seleccionada.')
        return
      }
      if (!this.entregadoCuadra) {
        alert(`El total entregado (Q${this.totalEntregado.toFixed(2)}) debe ser igual al total a entregar (Q${this.totalAEntregar.toFixed(2)}).`)
        return
      }

      // La cantidad en letras sale del número: así no pueden diferir.
      if (this.formVoucher.cantidad >= 1000000) {
        alert('La cantidad excede Q999,999.99; no se puede escribir en letras.')
        return
      }
      this.formVoucher.cantidadEscrita = this.cantidadEnLetras

      // La cantidad entregada es la suma del desglose (efectivo + transferencias).
      this.formVoucher.total = this.totalEntregado

      axios.post(apiUrl + '/voucher/create', this.formVoucher)
        .then(response => {
          // Fecha de pago = dia en que se cobro la cuenta (la decide el backend), y el numero real.
          const v = response.data || {}
          const fecha = v.fecha_creacion ? moment.utc(v.fecha_creacion).format('YYYY-MM-DD') : null
          this.generarPDFMedicos3(undefined, undefined, v.id || this.numero_voucher, fecha ? moment(fecha, 'YYYY-MM-DD').toDate() : new Date())
          this.closeModal('save 2')
        })
        .catch(error => {
          console.error('Error al crear el voucher:', error)
          alert((error.response && error.response.data && error.response.data.msg) || 'No se pudo crear el voucher.')
        })
    },
    // Sin argumentos usa el voucher recién creado; reimprimirVoucher pasa los datos guardados.
    generarPDFMedicos3 (data = this.formVoucher, Pacientes = this.pacientes.filter(p => this.honorariosElegidos.includes(p.id)), numero = this.numero_voucher, hoy = new Date()) {
      const dd = String(hoy.getDate()).padStart(2, '0')
      const mm = String(hoy.getMonth() + 1).padStart(2, '0')
      const yyyy = hoy.getFullYear()
      const fechaInicio = `${dd}/${mm}/${yyyy}`

      try {
        const doc = new JsPDF({ format: 'letter' })

        doc.addImage(logo, 'JPEG', 14, 10, 30, 25)
        doc.setFontSize(16)
        doc.text(`VOUCHER DE PAGO No. ${numero}`, 65, 20)
        doc.setFontSize(12)
        doc.text('HOSPITAL DE ESPECIALIDADES DE OCCIDENTE S.A. QUETZALTENANGO', 50, 26)

        doc.setFontSize(10)
        doc.text('TIPO DE PAGO:     HONORARIOS.', 15, 50)
        doc.text(`FECHA DE PAGO:     ${fechaInicio}`, 140, 50)

        doc.setFontSize(10)
        doc.text('PROVEEDOR:      HOSPITAL DE ESPECIALIDADES DE OCCIDENTE S.A. QUETZALTENANGO', 15, 60)

        let currentY = 70

        // Honorarios de un mismo paciente juntos; dentro de cada paciente, por fecha.
        const ordenados = [...Pacientes].sort((a, b) => (a.paciente || '').localeCompare(b.paciente || '') || new Date(a.fecha) - new Date(b.fecha))
        const tableRows = ordenados.map((paciente, index) => [
          index + 1,
          paciente.paciente,
          paciente.expediente,
          paciente.tipoPago,
          new Date(paciente.fecha).toLocaleDateString(),
          `Q${(Number(paciente.total) || 0).toFixed(2)}`
        ])

        doc.autoTable({
          head: [['#', 'Nombre del Paciente', 'No. Expediente', 'Tipo pago', 'Fecha', 'Honorarios']],
          body: tableRows,
          startY: currentY + 5,
          margin: { bottom: 25 }, // margen inferior en carta
          theme: 'grid',
          styles: { fontSize: 10, cellPadding: 2 },
          headStyles: { fillColor: [22, 160, 133], textColor: 255, fontStyle: 'bold' },
          alternateRowStyles: { fillColor: [240, 240, 240] }
        })

        currentY = doc.lastAutoTable.finalY + 10

        doc.setFontSize(10).setFont(undefined, 'bold')
        doc.text(`TOTAL:             Q${(Number(data.cantidad) || 0).toFixed(2)}`, 143, currentY - 5)
        doc.text('__________________________', 143, currentY - 4)
        doc.text('__________________________', 143, currentY - 3)
        // Manejo de cuenta: se descuenta del total; lo que se paga al medico es el neto.
        const manejo = Number(data.manejo_cuenta) || 0
        if (manejo > 0) {
          doc.text(`MANEJO DE CUENTA: -Q${manejo.toFixed(2)}`, 143, currentY + 2)
          doc.text(`TOTAL A ENTREGAR: Q${((Number(data.cantidad) || 0) - manejo).toFixed(2)}`, 143, currentY + 8)
          currentY += 14
        }

        doc.setFontSize(10).setFont(undefined, 'normal')
        doc.text('F)._________________________________________', 20, currentY + 10)
        doc.text(`PAGUESE A: ${data.medico.nombre}.`, 20, currentY + 16)
        doc.text(`LA SUMA DE: ${data.cantidadEscrita}.`, 20, currentY + 22)

        if (data.observaciones != null) {
          doc.autoTable({
            body: [
              [{ content: 'Observaciones', styles: { halign: 'center' } }],
              [{ content: `${data.observaciones}`, styles: { halign: 'left' } }]
            ],
            startY: currentY + 28,
            margin: { bottom: 25 }, // margen inferior en carta
            theme: 'grid',
            styles: { fontSize: 10, cellPadding: 2, textColor: [0, 0, 0] }
          })

          currentY = doc.lastAutoTable.finalY
        } else {
          currentY += 18
        }

        if (data.total !== 0) {
          const ef = parseFloat(data.pago_efectivo) || 0
          const th = parseFloat(data.pago_transferencia_hospital) || 0
          const tp = parseFloat(data.pago_transferencia_paciente) || 0
          doc.autoTable({
            head: [['Desglose de lo entregado', 'Monto']],
            body: [
              ['Efectivo', `Q${ef.toFixed(2)}`],
              ['Depósito a médico', `Q${th.toFixed(2)}`],
              ['Transferencia del paciente', `Q${tp.toFixed(2)}`],
              ['Total entregado', `Q${(ef + th + tp).toFixed(2)}`]
            ],
            startY: currentY + 10,
            margin: { bottom: 25 }, // margen inferior en carta
            theme: 'grid',
            styles: { fontSize: 10, cellPadding: 2, textColor: [0, 0, 0] },
            headStyles: { fillColor: [22, 160, 133], textColor: 255, fontStyle: 'bold' }
          })

          currentY = doc.lastAutoTable.finalY
        }
        doc.save(`Voucher_Pago_Honorarios_${data.medico.nombre}_Fecha_${dd}-${mm}-${yyyy}.pdf`)
      } catch (error) {
        console.error('Error al generar el reporte:', error)
        this.$alert('Ocurrió un error al generar el reporte. Por favor, intente de nuevo.', 'Error')
      }
    },
    generarPDFMedicos () {
      const data = this.dataMedicos
      const fechaInicio = this.selectedDate
      const fechaFin = this.selectedDate
      console.log(data)
      try {
        const sinPagar = data.sinPagar
        const pagado = data.pagados

        // Agrupados por paciente (para revisar por cuenta); dentro de cada paciente, mayor total primero.
        const porPaciente = (a, b) => (a.paciente || '').localeCompare(b.paciente || '') || b.total_honorario - a.total_honorario
        const sinPagarOrdenados = sinPagar.sort(porPaciente)
        const pagadoOrdenados = pagado.sort(porPaciente)

        // Desglose por metodo de pago de los honorarios cobrados (como el corte de hospital).
        // "Por total" es lo cobrado: asi coincide con el total de metodos de pago.
        const mp = this.metodosPagoPor(this.cortesDia, 'total_honorarios')

        const doc = new JsPDF({ format: 'letter' })

        // Encabezado igual al corte de hospital (sin direccion), en mm.
        doc.addImage(logo, 'PNG', 15, 2, 30, 30)
        doc.setFontSize(7).setFont(undefined, 'bold')
        doc.text('Hospital de Especialidades', 15, 33)
        doc.setFontSize(10).setFont(undefined, 'bold')
        doc.text('Corte de honorarios del día ' + this.fechaCorteTitulo, 50, 10)
        doc.text('Fecha de generación: ' + moment(new Date()).format('DD/MM/YYYY'), 50, 15)
        doc.text('Informe generado por: ' + this.currentUser.user, 50, 20)
        this.lineasCierre(doc, this.cierre, 50, 25, 5)
        doc.setFontSize(12).setFont(undefined, 'bold')
        doc.text(`Por total: Q${mp.totalMetodosPago.toFixed(2)}`, 14, 42)

        // Cada seccion solo aparece si tiene informacion; se van apilando hacia abajo.
        let y = 52
        const seccion = (titulo, dibujar) => {
          if (y > doc.internal.pageSize.getHeight() - 70) { doc.addPage(); y = 20 }
          doc.setFontSize(14).setFont(undefined, 'bold')
          doc.text(titulo, 14, y)
          dibujar(y + 5)
          y = doc.lastAutoTable.finalY + 15
        }
        const filas = (lista, estado) => lista.map((medico, index) => [
          index + 1,
          medico.paciente || 'Desconocido',
          medico.nombre_medico,
          medico.cobrado_por,
          medico.lugar,
          medico.descripcion,
          `Q${(Number(medico.total_honorario) || 0).toFixed(2)}`,
          medico.fecha,
          estado
        ])
        const cabecera = [['#', 'Nombre del Paciente', 'Nombre del Medico', 'Cobró', 'Lugar', 'Descripción', 'Total Honorarios', 'Fecha', 'Estado']]

        if (sinPagarOrdenados.length > 0) {
          seccion('Honorarios Sin Pagar', startY => doc.autoTable({
            head: cabecera,
            body: filas(sinPagarOrdenados, 'Sin Pagar'),
            startY,
            margin: { bottom: 25 }, // margen inferior en carta
            theme: 'grid',
            styles: { fontSize: 10, cellPadding: 2 },
            headStyles: { fillColor: [255, 99, 71], textColor: 255, fontStyle: 'bold' },
            alternateRowStyles: { fillColor: [240, 240, 240] }
          }))
        }

        if (pagadoOrdenados.length > 0) {
          seccion('Honorarios Pagados', startY => doc.autoTable({
            head: cabecera,
            body: filas(pagadoOrdenados, 'Pagado'),
            startY,
            margin: { bottom: 25 }, // margen inferior en carta
            theme: 'grid',
            styles: { fontSize: 10, cellPadding: 2 },
            headStyles: { fillColor: [22, 160, 133], textColor: 255, fontStyle: 'bold' },
            alternateRowStyles: { fillColor: [240, 240, 240] }
          }))
        }

        // Resumen de pagos al medico del dia
        const resumen = data.resumenPagos || {}
        const efectivo = Number(resumen.efectivo) || 0
        const transferenciaMedico = Number(resumen.transferenciaMedico) || 0
        const transferenciaPaciente = Number(resumen.transferenciaPaciente) || 0
        const totalPendiente = Number(resumen.totalPendiente) || 0
        const manejoCuenta = Number(resumen.manejoCuenta) || 0
        if (efectivo + transferenciaMedico + transferenciaPaciente + totalPendiente + manejoCuenta > 0) {
          seccion('Resumen de pagos del día', startY => doc.autoTable({
            body: [
              ['Efectivo', `Q${efectivo.toFixed(2)}`],
              ['Depósito a médico', `Q${transferenciaMedico.toFixed(2)}`],
              ['Transferencia del paciente', `Q${transferenciaPaciente.toFixed(2)}`],
              ...(manejoCuenta > 0 ? [['Manejo de cuenta (retenido por el hospital)', `Q${manejoCuenta.toFixed(2)}`]] : []),
              ['Total entregado', `Q${(efectivo + transferenciaMedico + transferenciaPaciente).toFixed(2)}`],
              ['Total pendiente de pago', `Q${totalPendiente.toFixed(2)}`]
            ],
            startY,
            margin: { bottom: 25 }, // margen inferior en carta
            theme: 'grid',
            styles: { fontSize: 10, cellPadding: 2, textColor: [0, 0, 0] },
            columnStyles: { 0: { halign: 'left', fontStyle: 'bold' }, 1: { halign: 'right' } }
          }))
        }

        if (mp.totalMetodosPago > 0) {
          seccion('Métodos de pago (honorarios cobrados)', startY => doc.autoTable({
            head: [['Método', 'Monto']],
            body: mp.camposPago.map((c, idx) => [mp.etiquetasPago[idx], `Q${mp.totalesPago[c].toFixed(2)}`])
              .concat([['Total métodos de pago', `Q${mp.totalMetodosPago.toFixed(2)}`]]),
            startY,
            margin: { bottom: 25 }, // margen inferior en carta
            theme: 'grid',
            styles: { fontSize: 10, cellPadding: 2, textColor: [0, 0, 0] },
            headStyles: { fillColor: [21, 21, 21], textColor: 255, fontStyle: 'bold' },
            columnStyles: { 0: { halign: 'left', fontStyle: 'bold' }, 1: { halign: 'right' } }
          }))
        }

        if (!sinPagarOrdenados.length && !pagadoOrdenados.length && mp.totalMetodosPago <= 0) {
          doc.setFontSize(11).setFont(undefined, 'normal')
          doc.text('No hay honorarios registrados en este día.', 14, y)
          y += 10
        }
        dibujarNotas(doc, this.notas, y - 5, { top: 15, bottom: 15 })

        // Guardar el PDF
        doc.save(`Corte_de_honorarios_${fechaInicio}_a_${fechaFin}.pdf`)
      } catch (error) {
        console.error('Error al generar el reporte:', error)
        this.$alert('Ocurrió un error al generar el reporte. Por favor, intente de nuevo.', 'Error')
      }
    },
    primerReporteMedicos () {
      const fechaInicio = this.selectedDate
      const fechaFin = this.selectedDate
      Promise.all([
        this.cierreDelDia('honorarios'),
        notasDelCorte('honorarios', this.selectedDate),
        // porCobro: pagados el dia de su voucher; sin pagar, los de cuentas cobradas en el dia.
        axios.get(apiUrl + '/reporte/medicos/honorarios', { params: { fechaInicio: fechaInicio, fechaFin: fechaFin, porCobro: 1 } }),
        // Cuentas cobradas del dia: de aqui sale el desglose por metodo de pago de honorarios.
        axios.get(apiUrl + '/cuentas/listCortesPerDate', { params: { fecha_corte: this.selectedDate } })
      ])
        .then(([cierre, notas, response, cortes]) => {
          this.cierre = cierre
          this.notas = notas
          this.dataMedicos = response.data
          this.cortesDia = cortes.data
          this.generarPDFMedicos()
        })
        .catch((error) => {
          console.error('Error al generar el reporte de cuenta parcial:', error)
          this.alertErrorText = 'Hubo un problema al generar el reporte. Por favor, intente nuevamente.'
          this.showAlertError()
        })
    },
    abrirReimprimir () {
      this.fechaReimprimir = this.selectedDate || moment().format('YYYY-MM-DD')
      this.$bvModal.show('modal-reimprimir')
      this.cargarVouchers()
    },
    async cargarVouchers () {
      this.vouchersReimprimir = []
      if (!this.fechaReimprimir) return
      try {
        const r = await axios.get(apiUrl + '/voucher/listByFecha', { params: { fecha: this.fechaReimprimir } })
        this.vouchersReimprimir = r.data
      } catch (e) {
        this.$alert((e.response && e.response.data && e.response.data.msg) || 'No se pudieron cargar los vouchers', 'Error')
      }
    },
    async reimprimirVoucher (item) {
      try {
        const { data } = await axios.get(apiUrl + '/voucher/detalle', { params: { id: item.id } })
        const v = data.voucher
        if (!data.pacientes.length) {
          this.$alert('No se encontraron los honorarios de este voucher. Revise el reporte de honorarios del día.', 'Aviso')
          return
        }
        if (data.aproximado) {
          this.$alert('Voucher anterior a esta función: los pacientes se reconstruyeron por médico y hora de pago. Verifique antes de entregar.', 'Aviso')
        }
        const cantidad = Number(v.cantidad_pagada) || 0
        const formulario = {
          medico: { nombre: v.nombre_medico },
          cantidad,
          cantidadEscrita: numeroALetras(cantidad - (Number(v.manejo_cuenta) || 0)),
          manejo_cuenta: v.manejo_cuenta,
          observaciones: v.observaciones,
          total: Number(v.cantidad_entregada) || 0,
          pago_efectivo: v.pago_efectivo,
          pago_transferencia_hospital: v.pago_transferencia_hospital,
          pago_transferencia_paciente: v.pago_transferencia_paciente
        }
        this.generarPDFMedicos3(formulario, data.pacientes, v.id, moment(v.fecha_creacion, 'YYYY-MM-DD').toDate())
      } catch (e) {
        this.$alert((e.response && e.response.data && e.response.data.msg) || 'No se pudo reimprimir el voucher', 'Error')
      }
    },
    abrirModalVoucher () {
      // Fecha de hoy en formato YYYY-MM-DD (requerido por input type="date")
      const hoy = new Date()
      const yyyy = hoy.getFullYear()
      const mm = String(hoy.getMonth() + 1).padStart(2, '0')
      const dd = String(hoy.getDate()).padStart(2, '0')
      this.fechaFiltro = `${yyyy}-${mm}-${dd}`

      // Limpiar estado previo
      this.medicoYaSeleccionado = false
      this.selectedMedico = null
      this.pacientes = []
      this.honorariosElegidos = []
      this.soloHonorariosHoy = false
      this.medicos = []
      this.formVoucher.cantidad = null
      this.formVoucher.medico = null
      this.formVoucher.total = 0
      this.formVoucher.pago_efectivo = 0
      this.formVoucher.pago_transferencia_hospital = 0
      this.formVoucher.pago_transferencia_paciente = 0
      this.formVoucher.manejo_cuenta = null

      this.$bvModal.show('modal-voucher')
    },
    onMedicoSelected (medico) {
      if (!medico) return
      this.formVoucher.medico = medico
      if (!this.medicoYaSeleccionado) {
        this.medicoYaSeleccionado = true
        // fechaFiltro ya está inicializada con hoy desde abrirModalVoucher()
      }
      this.buscarPacientesPorFecha()
    },
    buscarPacientesPorFecha () {
      if (!this.selectedMedico) return
      axios.get(apiUrl + '/voucher/getPacientesHonorarios', {
        params: {
          idMedico: this.selectedMedico.id,
          todos: 1
        }
      }).then((response) => {
        this.pacientes = response.data.pacientes
        this.honorariosElegidos = []
      })
    }
  }
}
</script>
<style>
/* Vista previa del corte a pantalla completa (boton Maximizar). */
.modal-pdf-max { max-width: 98vw; margin: 1vh auto; }
</style>
