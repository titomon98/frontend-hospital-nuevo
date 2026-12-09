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
    <b-modal id="modal-reingreso" ref="modal-reingreso" title="Reingresar paciente">
      <h6 class="my-4">
        ¿Desea reingresar al paciente <strong>{{ form.nombres }} {{ form.apellidos }}</strong> al hospital?
      </h6>
      <p class="text-muted">Se creará una nueva cuenta activa y el paciente podrá recibir consumos, honorarios y exámenes nuevamente.</p>
      <template #modal-footer="{}">
        <b-button variant="warning" @click="reingresar()">Confirmar reingreso</b-button>
        <b-button variant="danger" @click="$bvModal.hide('modal-reingreso')">Cancelar</b-button>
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
          <h6>Cuentas activas para {{ form.nombres }} {{ form.apellidos }}</h6>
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
              <div v-if="desgloseCobro" class="mb-3">
                <h6>Cobro de hospital y honorarios</h6>
                <p class="text-muted mb-2">El laboratorio se cobra en la caja del laboratorio. La cuenta se cierra cuando hospital, honorarios y laboratorio están pagados.</p>
                <b-table small bordered :items="filasDesglose" :fields="fieldsDesglose"></b-table>
                <p v-if="desgloseCobro.descuento > 0" class="mb-2">
                  <strong>Descuento validado:</strong> <b-badge variant="success">-Q{{ desgloseCobro.descuento.toFixed(2) }}</b-badge>
                  <small class="text-muted">(ya restado de hospital)</small>
                </p>
                <p class="mb-2">
                  <strong>Laboratorio:</strong>
                  <b-badge v-if="desgloseCobro.laboratorio.pendiente > 0" variant="info">PENDIENTE Q{{ desgloseCobro.laboratorio.pendiente.toFixed(2) }} (caja del laboratorio)</b-badge>
                  <b-badge v-else variant="success">{{ desgloseCobro.laboratorio.total > 0 ? 'PAGADO' : 'SIN EXÁMENES' }}</b-badge>
                </p>
              </div>
              <b-form-group label="Seleccione métodos para pagar:" v-slot="{ ariaDescribedby }">
                <b-form-checkbox-group
                  id="checkbox-group-1"
                  v-model="selectedPayment"
                  :options="paymentOptions"
                  :aria-describedby="ariaDescribedby"
                  name="flavour-1"
                ></b-form-checkbox-group>
              </b-form-group>
              <!-- Montos por método y por rubro: así el corte de hospital y el de honorarios
                   reflejan exactamente cómo se pagó cada uno. -->
              <template v-if="metodosElegidos.length && rubrosACobrar.length">
                <b-row class="font-weight-bold mb-1">
                  <b-col cols="3"></b-col>
                  <b-col v-for="r in rubrosACobrar" :key="r">{{ ETIQUETA_RUBRO[r] }} (Q{{ desgloseCobro[r].pendiente.toFixed(2) }})</b-col>
                </b-row>
                <b-row v-for="m in metodosElegidos" :key="m.value" class="mb-1 align-items-center">
                  <b-col cols="3">{{ m.text }}</b-col>
                  <b-col v-for="r in rubrosACobrar" :key="r">
                    <b-input type="number" min="0" step="0.01" v-model="porRubro[r][CAMPO_METODO[m.value]]" />
                  </b-col>
                </b-row>
                <b-row class="mb-2">
                  <b-col cols="3"><strong>Suma</strong></b-col>
                  <b-col v-for="r in rubrosACobrar" :key="r">
                    <b-badge :variant="cuadraRubro(r) ? 'success' : 'danger'">Q{{ sumaRubro(r).toFixed(2) }} de Q{{ desgloseCobro[r].pendiente.toFixed(2) }}</b-badge>
                  </b-col>
                </b-row>
              </template>
              <div v-if="selectedPayment.indexOf(2) !== -1">
                Recargo de tarjeta (%)
                <b-input :type="'number'" id="CardRechargeTypeInput" ref="CardRechargeTypeInput" v-model="paymentType.Recargo" />
              </div>
              <div v-if="selectedPayment.indexOf(5) !== -1">
                Seleccione un seguro
                <v-select
                  ref="selectAssurance"
                  v-model="selectAssurance"
                  :options="assurances"
                  label="no_poliza"
                  value="id"></v-select>
              </div>
              <div>
                <strong> TOTAL INGRESADO: {{ (totalIngresado + recargoTarjeta).toFixed(2) }}</strong>
              </div>
              <div>
                <strong> TOTAL A PAGAR: {{ desgloseCobro ? (desgloseCobro.hospital.pendiente + desgloseCobro.honorarios.pendiente).toFixed(2) : totalPayment }}</strong>
              </div>
            </b-card-body>
            <div>

            </div>
          </b-card>
        </div>
      </template>
      <template #modal-footer="{}">
        <b-button variant="primary" :disabled="!desgloseCobro" @click="onCobrarCuenta()"
          >Cobrar</b-button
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
      <b-form-radio-group v-model="tipoDescuento" :options="tiposDescuento" class="mb-2"></b-form-radio-group>
      <b-input
        type="number"
        id="discountAmount"
        ref="discountAmount"
        v-model="discountAmount"
        min="0"
        :placeholder="tipoDescuento === 1 ? 'Monto del descuento en Q' : 'Porcentaje de descuento'"
      />
      <h6 class="mt-3">Total de la cuenta: Q{{ (parseFloat(form.total) || 0).toFixed(2) }}</h6>
      <h6><strong>Descuento solicitado: Q{{ montoDescuentoModal.toFixed(2) }}</strong></h6>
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
            <!-- Scroll horizontal: la tabla no se sale de la pantalla -->
            <div style="overflow-x: auto; max-width: 100%;">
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
              <!-- Ingreso / Egreso -->
              <div slot="ingresoEgreso" slot-scope="props" style="white-space: nowrap;">
                <div><small class="text-muted">Ingreso:</small> {{ props.rowData.fecha_ingreso ? fechaHora(props.rowData.fecha_ingreso, props.rowData.hora_ingreso) : fechaHora(props.rowData.expediente && props.rowData.expediente.fecha_ingreso_reciente, props.rowData.expediente && props.rowData.expediente.hora_ingreso_reciente) }}</div>
                <div><small class="text-muted">Egreso:</small> {{ props.rowData.fecha_egreso ? fechaHora(props.rowData.fecha_egreso, props.rowData.hora_egreso) : 'Sin egreso' }}</div>
              </div>
              <!-- Estado -->
              <div slot="estado" slot-scope="props">
                <!-- Que falta pagar: la cuenta solo se cierra cuando hospital, honorarios y laboratorio estan pagados. -->
                <div v-if="(props.rowData.estado === 1 || props.rowData.estado === 10) && props.rowData.pendientes_pago">
                  <h6 v-for="p in props.rowData.pendientes_pago" :key="p" class="mb-1">
                    <b-badge :variant="p === 'laboratorio' ? 'info' : 'warning'">PENDIENTE DE PAGO DE {{ p.toUpperCase() }}</b-badge>
                  </h6>
                  <h6 v-if="!props.rowData.pendientes_pago.length"><b-badge variant="success">PAGADO</b-badge></h6>
                </div>
                <h5 v-else-if="props.rowData.estado === 1 || props.rowData.estado === 10">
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
                    ><h6 class="danger"><strong>SIN DESCUENTO</strong></h6></b-badge
                  >
                </h5>
              </div>
              <!-- Botones -->
              <template slot="actions" slot-scope="props">
                <b-button
                  v-if="[1, 3].includes(currentUser.user_type) && String(props.rowData.tipo_paciente || '').toLowerCase().includes('emergencia')"
                  @click="anularDerechoEmergencia(props.rowData)"
                  class="mb-2 button-spacing"
                  size="sm"
                  variant="danger"
                >Anular derecho de emergencia</b-button>
                <h5 v-if="props.rowData.expediente.estado == 1 || props.rowData.expediente.estado == 3 || props.rowData.expediente.estado == 4 || props.rowData.expediente.estado == 5">
                  <b-badge variant="light"
                    ><h6 class="success"><strong>PACIENTE NO EGRESADO</strong></h6></b-badge
                  >
                </h5>
                <div v-else>
                  <div class="button-container" v-if="props.rowData.solicitud_descuento == 3">
                    <b-button
                      @click="
                        setData(props.rowData)
                        $bvModal.show('modal-reingreso')
                      "
                      class="mb-2 button-spacing"
                      size="sm"
                      variant="warning"
                    >Reingresar a hospital</b-button>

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
                      v-if="props.rowData.solicitud_descuento != 1"
                      @click="
                        setData(props.rowData)
                        $bvModal.show('modal-3-discount')
                      "
                      class="mb-2 button-spacing"
                      size="sm"
                      variant="success"
                    >Solicitar descuento</b-button>

                    <b-button
                    @click="verCuentaOHoja(props.rowData)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="dark"
                   >Cuenta Total</b-button>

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
                    <b-button
                      v-if="props.rowData.solicitud_descuento != 1"
                      @click="
                        setData(props.rowData)
                        $bvModal.show('modal-3-discount')
                      "
                      class="mb-2 button-spacing"
                      size="sm"
                      variant="success"
                    >Solicitar descuento</b-button>
                  </div>
                </div>
              </template>
              <!-- Paginacion -->
            </vuetable>
            </div>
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
import { mapGetters } from 'vuex'
import JsPDF from 'jspdf'
import logoHospital from '@/assets/images/logo.png'
import 'jspdf-autotable'

import cuentaParcialPdfMixin from '../../../../mixins/cuentaParcialPdfMixin'
// Metodo de pago (valor del checkbox) -> campo que espera el backend.
const CAMPO_METODO = { 1: 'efectivo', 2: 'tarjeta', 3: 'deposito', 4: 'cheque', 5: 'seguro', 6: 'transferencia' }
const ETIQUETA_RUBRO = { hospital: 'Hospital', honorarios: 'Honorarios' }
const metodosEnCero = () => Object.fromEntries(Object.values(CAMPO_METODO).map(c => [c, 0]))

export default {
  name: 'CuentasPorCobrarHospital',
  mixins: [cuentaParcialPdfMixin],
  props: { emergencia: { type: Boolean, default: false } },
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
    montoDescuentoModal () {
      return montoDescuento(this.form.total, this.tipoDescuento, this.discountAmount)
    },
    ...mapGetters([
      'currentUser'
    ]),
    metodosElegidos () {
      return this.paymentOptions.filter(o => this.selectedPayment.includes(o.value))
    },
    // Rubros con saldo pendiente: solo esos se cobran.
    rubrosACobrar () {
      return this.desgloseCobro ? ['hospital', 'honorarios'].filter(r => this.desgloseCobro[r].pendiente > 0) : []
    },
    totalIngresado () {
      return this.rubrosACobrar.reduce((a, r) => a + this.sumaRubro(r), 0)
    },
    recargoTarjeta () {
      const tarjeta = this.rubrosACobrar.reduce((a, r) => a + this.montoDe(r, 'tarjeta'), 0)
      return this.selectedPayment.includes(2) ? +((parseFloat(this.paymentType.Recargo) || 0) * tarjeta / 100).toFixed(2) : 0
    },
    filasDesglose () {
      if (!this.desgloseCobro) return []
      const d = this.desgloseCobro
      return [
        { categoria: 'Hospital', total: d.hospital.total, pagado: d.hospital.pagado, pendiente: d.hospital.pendiente },
        { categoria: 'Honorarios', total: d.honorarios.total, pagado: d.honorarios.pagado, pendiente: d.honorarios.pendiente }
      ]
    }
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
      porRubro: { hospital: metodosEnCero(), honorarios: metodosEnCero() },
      CAMPO_METODO,
      ETIQUETA_RUBRO,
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
      // Cobro separado: hospital y honorarios (el laboratorio se cobra en su caja)
      desgloseCobro: null,
      fieldsDesglose: [
        { key: 'categoria', label: 'Categoría' },
        { key: 'total', label: 'Total' },
        { key: 'pagado', label: 'Pagado' },
        { key: 'pendiente', label: 'Pendiente' }
      ],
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
      apiBase: apiUrl + '/cuentas/debtList' + (this.emergencia ? '?emergencia=1' : ''),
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
          name: '__slot:ingresoEgreso',
          title: 'Ingreso / Egreso',
          titleClass: '',
          dataClass: 'text-muted'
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
  methods: {
    // 'AAAA-MM-DD' + 'HH:MM[:SS]' (hora GT) -> 'DD/MM/AAAA hh:mm a. m.'
    fechaHora (fecha, hora) {
      if (!fecha) return '—'
      const [a, m, d] = String(fecha).slice(0, 10).split('-')
      if (!hora) return `${d}/${m}/${a}`
      const [h, min] = String(hora).split(':').map(Number)
      const ampm = h >= 12 ? 'p. m.' : 'a. m.'
      const h12 = h % 12 === 0 ? 12 : h % 12
      return `${d}/${m}/${a} ${h12}:${String(min).padStart(2, '0')} ${ampm}`
    },
    onRowSelected (items) {
      this.selectedAccount = items[0].id
      this.totalPayment = items[0].pendiente_de_pago
      this.totPagado = items[0].total_pagado
      this.cargarDesgloseCobro(items[0].id)
    },
    async cargarDesgloseCobro (idCuenta) {
      if (!idCuenta) { this.desgloseCobro = null; return }
      try {
        const { data } = await axios.get(apiUrl + `/cuentas/desgloseCobro/${idCuenta}`)
        this.desgloseCobro = data
      } catch (error) {
        console.error('Error al cargar el desglose de cobro:', error)
        this.desgloseCobro = null
      }
    },
    // Monto de un metodo en un rubro (0 si el metodo no esta elegido).
    montoDe (rubro, campo) {
      const metodo = Object.keys(CAMPO_METODO).find(k => CAMPO_METODO[k] === campo)
      return this.selectedPayment.includes(Number(metodo)) ? (parseFloat(this.porRubro[rubro][campo]) || 0) : 0
    },
    sumaRubro (rubro) {
      return Math.round(Object.values(CAMPO_METODO).reduce((a, c) => a + this.montoDe(rubro, c), 0) * 100) / 100
    },
    cuadraRubro (rubro) {
      return Math.abs(this.sumaRubro(rubro) - this.desgloseCobro[rubro].pendiente) < 0.01
    },
    resetPaymentInputs () {
      this.selectedPayment = []
      this.porRubro = { hospital: metodosEnCero(), honorarios: metodosEnCero() }
      this.paymentType.Efectivo = 0
      this.paymentType.Tarjeta = 0
      this.paymentType.Recargo = 0
      this.paymentType.Deposito = 0
      this.paymentType.Cheque = 0
      this.paymentType.Seguro = 0
      this.paymentType.Transferencia = 0
      this.selectAssurance = null
    },
    async onCobrarCuenta () {
      // Sin abonos: cada rubro pendiente se paga completo, con los metodos que indico la cajera.
      const falta = this.rubrosACobrar.find(r => !this.cuadraRubro(r))
      if (!this.rubrosACobrar.length || falta) {
        this.alertErrorText = falta
          ? `Los métodos de ${ETIQUETA_RUBRO[falta]} suman Q${this.sumaRubro(falta).toFixed(2)} y deben sumar Q${this.desgloseCobro[falta].pendiente.toFixed(2)}.`
          : 'No hay saldo pendiente de hospital ni de honorarios.'
        this.showAlertError()
        return
      }
      const porCategoria = Object.fromEntries(this.rubrosACobrar.map(r => [r, Object.fromEntries(Object.values(CAMPO_METODO).map(c => [c, this.montoDe(r, c)]))]))
      const total = (campo) => this.rubrosACobrar.reduce((a, r) => a + this.montoDe(r, campo), 0)
      const paymentSum = this.totalIngresado
      try {
        const { data } = await axios.put(apiUrl + '/cuentas/cobrarCategoria', {
          id: this.selectedAccount,
          monto: paymentSum,
          efectivo: total('efectivo'),
          tarjeta: total('tarjeta'),
          recargoTarjeta: this.recargoTarjeta,
          deposito: total('deposito'),
          cheque: total('cheque'),
          seguro: total('seguro'),
          transferencia: total('transferencia'),
          por_categoria: porCategoria,
          id_seguro: total('seguro') > 0 && this.selectAssurance ? this.selectAssurance.id : 0,
          id_expediente: this.expediente
        })
        this.resetPaymentInputs()
        if (data.desglose) {
          this.desgloseCobro = data.desglose
        }
        this.alertVariant = data.solvente ? 'info' : 'primary'
        this.showAlert()
        const faltan = (data.desglose && data.desglose.pendientes) || []
        this.alertText = data.solvente
          ? 'La cuenta quedó solventada por completo'
          : `Pago registrado. Pendiente de pago de: ${faltan.join(', ')}`
        this.$refs.vuetable.refresh()
        if (data.solvente) {
          this.$refs['modal-2-account'].hide()
        }
      } catch (error) {
        this.alertErrorText = (error.response && error.response.data && error.response.data.msg) ||
          'Ha ocurrido un error al registrar el pago'
        this.showAlertError()
      }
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
      // Cada apertura del cobro empieza en 0 (no arrastra la transaccion anterior).
      this.resetPaymentInputs()
      this.form.nombres = data.expediente.nombres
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
      this.cargarDesgloseCobro(data.id)
      this.onLoadAssurances(data.id_expediente)
      // this.getCuentas(data.id)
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
          solicitud_descuento: 2,
          descuento: parseFloat(this.discountAmount),
          tipo_descuento: this.tipoDescuento
        }
      })
        .then(() => {
          this.discountAmount = 0
          this.tipoDescuento = 0
          this.$bvModal.hide('modal-3-discount')
          this.$refs.vuetable.refresh()
        })
        .catch((error) => {
          console.error(error)
          this.alertErrorText = (error.response && error.response.data && error.response.data.msg) || 'No se pudo solicitar el descuento'
          this.showAlertError()
        })
    },
    etiquetaDescuento,
    onPatientQuit () {
      this.paymentSum = parseFloat(this.paymentType.Efectivo) + parseFloat(this.paymentType.Tarjeta) + parseFloat(this.paymentType.Deposito) + parseFloat(this.paymentType.Cheque) + parseFloat(this.paymentType.Seguro) + parseFloat(this.paymentType.Transferencia)
      if (this.paymentSum !== parseFloat(this.totalPayment)) {
        this.alertErrorText = 'El total a pagar neto no concuerda con el total ingresado'
        this.showAlertError()
      } else {
        let me = this
        axios.put(apiUrl + '/cuentas/deactivate',
          {
            id: this.selectedAccount,
            total_pagado: parseFloat(this.totPagado) + parseFloat(this.paymentSum),
            pendiente_de_pago: parseFloat(parseFloat(this.totalPayment) - parseFloat(this.paymentSum)),
            efectivo: this.paymentType.Efectivo,
            tarjeta: this.paymentType.Tarjeta,
            recargoTarjeta: +((parseFloat(this.paymentType.Recargo) || 0) * (parseFloat(this.paymentType.Tarjeta) || 0) / 100).toFixed(2),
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
            this.paymentType.Recargo = 0,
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
    },

    // Para pacientes de emergencia se muestra la Hoja de Emergencias; para el resto, el
    // detalle de hospitalización (cuenta total).
    // Gerencia, Administración y médicos internos: anula el derecho de emergencia (Q250 + horas extra).
    async anularDerechoEmergencia (row) {
      const nombre = `${row.nombres || (row.expediente && row.expediente.nombres) || ''} ${row.apellidos || (row.expediente && row.expediente.apellidos) || ''}`.trim()
      const ok = await this.$bvModal.msgBoxConfirm(`¿Anular el derecho de emergencia de ${nombre}? Ya no se le cobrará.`, {
        title: 'Anular derecho de emergencia', okVariant: 'danger', okTitle: 'Anular', cancelTitle: 'Cancelar', centered: true
      })
      if (!ok) return
      try {
        const r = await axios.put(apiUrl + '/consumos/anularDerechoEmergencia', { id_expediente: row.id_expediente || (row.expediente && row.expediente.id) || row.id })
        this.$bvToast.toast(r.data.msg, { title: 'Emergencia', variant: 'success', solid: true })
        this.$refs.vuetable.refresh()
      } catch (e) {
        this.$bvToast.toast((e.response && e.response.data && e.response.data.msg) || 'Ha ocurrido un error, por favor intente más tarde', { title: 'Emergencia', variant: 'danger', solid: true })
      }
    },
    verCuentaOHoja (rowData) {
      const tipo = (rowData.tipo_paciente || '').toString().toLowerCase()
      if (tipo.includes('emergencia')) {
        this.generarReporteHojaEmergenciaPDF(rowData.expediente.id)
      } else {
        this.generarReporteCuentaParcial(rowData.expediente.id, rowData.expediente.nombres, rowData.expediente.apellidos)
      }
    },
    generarReporteHojaEmergenciaPDF (id) {
      axios.get(apiUrl + `/consumos/hojaEmergencia/${id}`)
        .then((response) => {
          this.generarHojaEmergenciaPDF(response.data)
        })
        .catch((error) => {
          console.error('Error al generar la hoja de emergencia:', error)
          this.alertErrorText = 'Hubo un problema al generar el reporte. Por favor, intente nuevamente.'
          this.showAlertError()
        })
    },
    generarHojaEmergenciaPDF (data) {
      const doc = new JsPDF()
      doc.setFontSize(12)
      doc.setFont('times', 'normal')

      const anchoPagina = doc.internal.pageSize.getWidth()
      try { doc.addImage(logoHospital, 'PNG', 14, 8, 28, 28) } catch (e) { console.error('logo hoja emergencia:', e) }
      doc.setFont(undefined, 'bold')
      doc.text('HOSPITAL DE ESPECIALIDADES', 46, 18)
      doc.text('DE OCCIDENTE S.A. QUETZALTENANGO', 46, 25)
      doc.setTextColor(255, 0, 0)
      doc.text(`No. ${data.numeroHoja || ''}`, 160, 18)
      doc.setTextColor(0, 0, 0)
      doc.setFontSize(14)
      doc.text('HOJA DE EMERGENCIAS', anchoPagina / 2, 38, { align: 'center' })
      doc.setFontSize(12)
      doc.setFont(undefined, 'normal')

      const fechaObj = new Date(data.fechaIngreso + 'T' + (data.horaIngreso || '00:00'))
      const fechaFormateada = fechaObj.toLocaleDateString('es-ES')
      const horaFormateada = fechaObj.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: true })

      doc.text(`FECHA: ${fechaFormateada}`, 20, 45)
      doc.text(`HORA: ${horaFormateada}`, 120, 45)
      doc.text(`NOMBRE DEL PACIENTE: ${data.nombre}`, 20, 55)
      doc.text(`EDAD: ${data.edad}`, 20, 65)
      doc.text(`TELÉFONO: ${data.telefono}`, 150, 65)
      doc.text(`DIRECCIÓN: ${data.direccion}`, 20, 75)
      let y = 85
      const anchoTexto = anchoPagina - 40
      const escribirLargo = (texto) => {
        const lineas = doc.splitTextToSize(texto, anchoTexto)
        doc.text(lineas, 20, y)
        y += lineas.length * 7
      }
      // Sin nota de ingreso (motivo) ni de egreso (observaciones): cortaban la hoja.
      escribirLargo(`DIAGNÓSTICO: ${data.diagnostico || ''}`)
      escribirLargo(`TRATAMIENTO: ${data.tratamiento || ''}`)
      doc.text(`MÉDICO TRATANTE: ${data.medico}`, 20, y)
      doc.text(`SE HOSPITALIZA: ${data.seHospitaliza ? 'Sí' : 'No'}`, 130, y)
      y += 7
      doc.text(`MÉDICO INTERNO: ${data.medicoInterno || ''}`, 20, y)
      y += 10

      doc.text('EXÁMENES DE LABORATORIO:', 20, y)
      y += 7
      doc.text(data.examenes || '', 20, y)
      y += 13

      doc.text('MEDICINA Y MATERIAL MÉDICO QUIRÚRGICO:', 20, y)

      let totalY = y
      doc.text('MEDICINA', 20, totalY += 7)
      doc.text('___________________________', 20, totalY += 1)
      doc.text(`Q. ${data.totalMedicamentos.toFixed(2)}`, 150, totalY -= 1)
      doc.text('_________________', 150, totalY += 1)
      totalY -= 1

      doc.text('MATERIAL QUIRÚRGICO', 20, totalY += 7)
      doc.text('___________________________', 20, totalY += 1)
      doc.text(`Q. ${data.totalQuirurgico.toFixed(2)}`, 150, totalY -= 1)
      doc.text('_________________', 150, totalY += 1)
      totalY -= 1

      doc.text('ANESTÉSICOS', 20, totalY += 7)
      doc.text('___________________________', 20, totalY += 1)
      doc.text(`Q. ${data.totalAnestesicos.toFixed(2)}`, 150, totalY -= 1)
      doc.text('_________________', 150, totalY += 1)
      totalY -= 1

      doc.text('MATERIAL COMÚN', 20, totalY += 7)
      doc.text('___________________________', 20, totalY += 1)
      doc.text(`Q. ${data.totalComun.toFixed(2)}`, 150, totalY -= 1)
      doc.text('_________________', 150, totalY += 1)
      totalY -= 1

      const totalOxigeno = parseFloat(data.totalOxigeno) || 0
      doc.text('OXÍGENO', 20, totalY += 7)
      doc.text('___________________________', 20, totalY += 1)
      doc.text(`Q. ${totalOxigeno.toFixed(2)}`, 150, totalY -= 1)
      doc.text('_________________', 150, totalY += 1)
      totalY -= 1

      doc.text('OTROS', 20, totalY += 7)
      doc.text('___________________________', 20, totalY += 1)
      doc.text(`Q. ${data.totalOtros.toFixed(2)}`, 150, totalY -= 1)
      doc.text('_________________', 150, totalY += 1)
      totalY -= 1

      const subtotalConsumos = data.totalMedicamentos + data.totalQuirurgico + data.totalAnestesicos + data.totalComun + totalOxigeno + data.totalOtros

      doc.text('TOTAL ............................................................................................................', 20, totalY += 7)
      doc.text(`Q. ${subtotalConsumos.toFixed(2)}`, 150, totalY -= 1)
      doc.text('_________________', 150, totalY += 1)
      totalY += 3

      doc.text('DERECHO DE EMERGENCIA .....................................................................', 20, totalY += 7)
      doc.text(`Q. ${data.totalDerechoEmergencia.toFixed(2)}`, 150, totalY -= 1)
      doc.text('_________________', 150, totalY += 1)
      totalY -= 1

      // Para el paciente la hoja suma todo; el laboratorio se cobra en su caja.
      doc.text('LABORATORIOS ....................................................................................', 20, totalY += 7)
      // El % de laboratorios externos es honorario, pero al paciente se le muestra con laboratorio.
      const labExterno = Number(data.totalLabExterno) || 0
      doc.text(`Q. ${(data.totalExamenes + labExterno).toFixed(2)}`, 150, totalY -= 1)
      doc.text('_________________', 150, totalY += 1)
      totalY -= 1

      const subtotal = subtotalConsumos + data.totalDerechoEmergencia + (Number(data.totalExamenes) || 0) + labExterno

      doc.text('SUBTOTAL ....................................................................................................', 20, totalY += 7)
      doc.text(`Q. ${subtotal.toFixed(2)}`, 150, totalY -= 1)
      doc.text('_________________', 150, totalY += 1)
      totalY -= 1

      doc.text('RX ...................................................................................................................', 20, totalY += 7)
      doc.text(`Q. 0.00`, 150, totalY -= 1)
      doc.text('_________________', 150, totalY += 1)
      totalY -= 1

      doc.text('HONORARIOS ...............................................................................................', 20, totalY += 7)
      doc.text(`Q. ${(data.totalHonorarios - labExterno).toFixed(2)}`, 150, totalY -= 1)
      doc.text('_________________', 150, totalY += 1)
      totalY -= 1

      doc.text('TOTAL A PAGAR: .........................................................................................', 20, totalY += 7)
      doc.text(`Q. ${((Number(data.totalAPagar) || 0) + (Number(data.totalExamenes) || 0)).toFixed(2)}`, 150, totalY -= 1)
      doc.text('_________________', 150, totalY += 1)
      totalY -= 1

      doc.text('NOMBRE Y FIRMA MÉDICO INTERNO:', 20, totalY += 50)

      const nombreArchivo = (data.nombre || 'paciente').trim().replace(/\s+/g, '_').replace(/[\\/:*?"<>|]/g, '')
      doc.save(`hoja_emergencia_${nombreArchivo}.pdf`)
    },
    reingresar () {
      const me = this
      axios.post(apiUrl + '/expedientes/reingresoNormal', {
        id: this.expediente,
        user: me.currentUser.user
      })
        .then(() => {
          me.alertVariant = 'info'
          me.alertText = 'El paciente ' + me.form.nombres + ' ha sido reingresado exitosamente'
          me.showAlert()
          me.$bvModal.hide('modal-reingreso')
          me.$refs.vuetable.refresh()
        })
        .catch((error) => {
          me.alertErrorText = 'Ha ocurrido un error al reingresar al paciente'
          me.showAlertError()
          console.error(error)
        })
    }
  }
}
</script>
