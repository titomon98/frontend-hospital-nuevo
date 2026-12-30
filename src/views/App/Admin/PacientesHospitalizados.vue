<template>
  <b-container fluid>
    <!-- Solo Gerencia: elimina la cuenta actual del paciente (cualquier area) sin cobrar nada. -->
    <b-modal ref="modal-eliminar-reingreso" title="Eliminar reingreso">
      <b-alert :show="!!eliminar.error" variant="danger">{{ eliminar.error }}</b-alert>
      <p>
        Se eliminará la cuenta actual de <strong>{{ eliminar.nombre }}</strong>, sacando al paciente
        del hospital <strong>sin cobrar nada</strong>. Si hay consumos registrados, se repondrán al
        inventario y la habitación queda libre. Esta acción no se puede deshacer.
      </p>
      <b-form-group label="Motivo de la eliminación">
        <b-form-textarea v-model="eliminar.motivo" rows="2" placeholder="Ej. hora de ingreso mal registrada"></b-form-textarea>
      </b-form-group>
      <template #modal-footer>
        <b-button variant="danger" :disabled="eliminar.enviando" @click="confirmarEliminar()">Eliminar</b-button>
        <b-button variant="secondary" @click="$refs['modal-eliminar-reingreso'].hide()">Cancelar</b-button>
      </template>
    </b-modal>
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

    <!-- Ver receta / evolución / órdenes / notas de enfermería (modal reutilizado, solo lectura) -->
    <b-modal size="lg" id="modal-ver-receta" ref="modal-ver-receta" :title="tituloVer">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <vuetable
          ref="vuetableRecetas"
          class="table-divided table-responsive order-with-arrow"
          :api-url="apiBaseReceta"
          :query-params="makeQueryParamsReceta"
          :per-page="perPage"
          :reactive-api-url="true"
          :fields="fieldsReceta"
          pagination-path
          @vuetable:pagination-data="onPaginationDataReceta"
          :row-class="tituloVer === 'Ver notas de enfermería del paciente' ? getRowClass : () => ''"
        >
        </vuetable>
        <vuetable-pagination-bootstrap
          ref="paginationReceta"
          @vuetable-pagination:change-page="onChangePageReceta"
        />
      <template #modal-footer="{}">
        <b-button variant="secondary" @click="closeModal('ver-receta')"
          >Cerrar</b-button
        >
      </template>
    </b-modal>

    <!-- Ver servicios consumidos (cliente sin rol 9/10) -->
    <b-modal id="modal-ver-servicio" size="lg" ref="modal-ver-servicio" title="Ver servicio">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <vuetable
          ref="vuetableConsumos"
          class="table-divided table-responsive order-with-arrow"
          :api-url="apiBaseConsumo"
          :query-params="makeQueryParamsConsumo"
          :per-page="perPage"
          :reactive-api-url="true"
          :fields="fieldsConsumo"
          pagination-path
          @vuetable:pagination-data="onPaginationDataConsumo"
        >
        </vuetable>
        <vuetable-pagination-bootstrap
          ref="paginationConsumo"
          @vuetable-pagination:change-page="onChangePageConsumo"
        />
      <template #modal-footer="{}">
        <b-button variant="secondary" @click="closeModal('ver-servicio')"
          >Cerrar</b-button
        >
      </template>
    </b-modal>

    <!-- Ver servicios consumidos (todos menos Gerencia/Administración, sin columna subtotal) -->
    <b-modal id="modal-ver-servicio2" size="lg" ref="modal-ver-servicio2" title="Ver servicios">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <vuetable
          ref="vuetableConsumos"
          class="table-divided table-responsive order-with-arrow"
          :api-url="apiBaseConsumo"
          :query-params="makeQueryParamsConsumo"
          :per-page="perPage"
          :reactive-api-url="true"
          :fields="fieldsConsumo2"
          pagination-path
          @vuetable:pagination-data="onPaginationDataConsumo"
        >
        </vuetable>
        <vuetable-pagination-bootstrap
          ref="paginationConsumo"
          @vuetable-pagination:change-page="onChangePageConsumo"
        />
      <template #modal-footer="{}">
        <b-button variant="secondary" @click="closeModal('ver-servicio2')"
          >Cerrar</b-button
        >
      </template>
    </b-modal>

    <!-- Ver honorarios (solo lectura, sin edición inline) -->
    <b-modal id="modal-ver-honorarios" size="lg" ref="modal-ver-honorarios" title="Ver honorarios">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>

      <b-table striped hover :items="honorarios" :fields="fieldsHonorarios"></b-table>

      <h4>
        Total de honorarios: {{ honorarios.reduce((acc, item) => acc + parseFloat(item.total || 0), 0).toFixed(2) }}
      </h4>

      <b-pagination
        v-if="pagination.total > 0"
        v-model="pagination.currentPage"
        :total-rows="pagination.total"
        :per-page="pagination.perPage"
        @change="onChangePageHonorario"
      ></b-pagination>

      <template #modal-footer>
        <b-button variant="danger" @click="closeModal('ver-honorarios')">Cerrar</b-button>
      </template>
    </b-modal>

    <!-- Ver resultados de examen de laboratorio -->
    <b-modal size="lg" id="modal-ver-resultados" ref="modal-ver-resultados" title="Ver Resultados">
      <template v-if="resultados">
        <b-table small striped hover :items="resultados" :fields="campos">
          <template #cell(fecha_hora)="data">
            {{ new Date(data.item.fecha_hora).toLocaleString([], { timeZone: 'America/Guatemala' }) }}
          </template>
        </b-table>
      </template>
      <template v-else>
        <p class="text-center">No hay resultados para mostrar</p>
      </template>
    </b-modal>

    <!-- Ver exámenes realizados (sin formulario de agregar) -->
    <b-modal id="modal_ver_examenes" size="xl" ref="modal_ver_examenes" title="Exámenes realizados">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>
      <b-row>
        <b-col sm="12">
          <table class="table">
            <thead>
              <tr>
                <th>Acciones</th>
                <th>Nombre</th>
                <th>CUI</th>
                <th>Examen Realizado</th>
                <th>Fecha y Hora</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in item_examenes" :key="row.id">
                <td>
                  <b-button @click="verResultado(row.id)" variant="success">Ver resultado</b-button>
                </td>
                <td>{{ row.nombre }}</td>
                <td>{{ row.cui }}</td>
                <td>{{ row.nombre_examen }}</td>
                <td>{{ row.fecha_hora | fechaHora }}</td>
              </tr>
            </tbody>
          </table>
        </b-col>
      </b-row>
      <template #modal-footer="{}">
        <b-button variant="secondary" @click="closeModal('modal_ver_examenes')"
          >Cerrar</b-button
        >
      </template>
    </b-modal>

    <!-- Ver consumos de insumos (medicamentos/anestésicos/quirúrgico/común), repetido por cada cuenta -->
    <b-modal id="modal-ver-consumos-insumos" size="xl" ref="modal-ver-consumos-insumos" title="Consumos">
      <b-alert
        :show="alertCountDownError"
        dismissible
        fade
        @dismissed="alertCountDownError=0"
        class="text-white bg-danger"
      >
        <div class="iq-alert-text">{{ alertErrorText }}</div>
      </b-alert>

      <div v-if="cuentasConsumo.length === 0" class="text-center my-3">
        No hay cuentas registradas para este paciente.
      </div>

      <div v-for="cuenta in cuentasConsumo" :key="cuenta.id" class="mb-4">
        <h5 class="mt-3">Cuenta #{{ cuenta.numero }}</h5>
        <b-tabs content-class="mt-3">
          <b-tab title="Medicamento" active>
            <vuetable
              :ref="'vuetableMed_' + cuenta.id"
              class="table-divided table-responsive order-with-arrow"
              :api-url="apiUrl + '/detalle_consumo_medicamentos/listSinEmergencia/' + cuenta.id"
              :query-params="makeQueryParamsConsumoInsumo"
              data-path="data"
              pagination-path=""
              :per-page="perPage"
              :reactive-api-url="true"
              :fields="fieldsConsumoInsumoMedicamento"
              :row-class="getRowClass"
              @vuetable:load-success="sumarRubro(cuenta.id, 'med', $event)"
            ></vuetable>
            <h5 class="mt-2">Total de medicamentos: Q{{ totalRubro(cuenta.id, 'med') }}</h5>
          </b-tab>
          <b-tab title="Anestésicos">
            <vuetable
              :ref="'vuetableAnes_' + cuenta.id"
              class="table-divided table-responsive order-with-arrow"
              :api-url="apiUrl + '/detalle_consumo_medicamentos/listSinEmergenciaAnestesicos/' + cuenta.id"
              :query-params="makeQueryParamsConsumoInsumo"
              data-path="data"
              pagination-path=""
              :per-page="perPage"
              :reactive-api-url="true"
              :fields="fieldsConsumoInsumoMedicamento"
              :row-class="getRowClass"
              @vuetable:load-success="sumarRubro(cuenta.id, 'anes', $event)"
            ></vuetable>
            <h5 class="mt-2">Total de anestésicos: Q{{ totalRubro(cuenta.id, 'anes') }}</h5>
          </b-tab>
          <b-tab title="Quirúrgico">
            <vuetable
              :ref="'vuetableQui_' + cuenta.id"
              class="table-divided table-responsive order-with-arrow"
              :api-url="apiUrl + '/detalle_consumo_quirugicos/listSinEmergencia/' + cuenta.id"
              :query-params="makeQueryParamsConsumoInsumo"
              :per-page="perPage"
              :reactive-api-url="true"
              :fields="fieldsConsumoInsumoQuirurgico"
              :row-class="getRowClass"
              @vuetable:load-success="sumarRubro(cuenta.id, 'qui', $event)"
            ></vuetable>
            <h5 class="mt-2">Total de material quirúrgico: Q{{ totalRubro(cuenta.id, 'qui') }}</h5>
          </b-tab>
          <b-tab title="Común">
            <vuetable
              :ref="'vuetableCom_' + cuenta.id"
              class="table-divided table-responsive order-with-arrow"
              :api-url="apiUrl + '/detalle_consumo_comun/listSinEmergencia/' + cuenta.id"
              :query-params="makeQueryParamsConsumoInsumo"
              :per-page="perPage"
              :reactive-api-url="true"
              :fields="fieldsConsumoInsumo"
              :row-class="getRowClass"
              @vuetable:load-success="sumarRubro(cuenta.id, 'com', $event)"
            ></vuetable>
            <h5 class="mt-2">Total de material común: Q{{ totalRubro(cuenta.id, 'com') }}</h5>
          </b-tab>
        </b-tabs>
        <h4 class="mt-2">Total de consumos: Q{{ totalRubro(cuenta.id) }}</h4>
      </div>

      <template #modal-footer>
        <b-button variant="secondary" @click="closeModal('ver-consumos-insumos')">Cerrar</b-button>
      </template>
    </b-modal>

    <HistorialCuentaModal ref="historialCuenta" />
    <DetalleManejoModal ref="detalleManejo" @cuenta-detallada="generarHistorialCuentas" />

    <b-row>
      <b-col md="12">
        <iq-card>
          <template v-slot:headerTitle>
            <h4 class="card-title mt-3">Todos los Pacientes Hospitalizados</h4>
            <div class="iq-search-bar mt-2">
              <b-form action="#" class="searchbox">
                <b-input id="search" placeholder="Buscar..." @input="(val) => searchChange(val)" />
                <a class="search-link" href="#"><i class="ri-search-line"></i></a>
              </b-form>
            </div>
            <b-form-radio-group
              v-model="filtroTipo"
              :options="[{ value: '', text: 'TODOS' }, { value: 'hospitalizados', text: 'HOSPITALIZADOS' }, { value: 'ambulatorios', text: 'AMBULATORIOS' }]"
              buttons
              button-variant="outline-primary"
              size="sm"
              class="mt-2 mb-2"
              @change="$nextTick(() => $refs.vuetable.refresh())"
            ></b-form-radio-group>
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
              <template slot="actions" slot-scope="props">
                <div class="button-container">
                  <b-button
                    @click="verReceta(props.rowData.id)"
                    class="mb-2 button-spacing"
                    size="sm" variant="dark"
                  >Ver recetas</b-button>

                  <b-button @click="mostrarVerServicio(props.rowData.id)" class="mb-2 button-spacing" size="sm" variant="dark">Ver
                    servicios</b-button>

                  <b-button @click="verHonorarios(props.rowData.id)"
                    class="mb-2 button-spacing" size="sm" variant="dark">Ver honorarios</b-button>

                  <b-button
                    @click="verExamenes(props.rowData.id)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="dark"
                   >Ver Examen</b-button>

                  <b-button
                    @click="$refs.detalleManejo.abrir(props.rowData)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="primary"
                   >Detalle completo</b-button>

                  <b-button
                    v-b-tooltip.top="'Ver consumos'"
                    @click="mostrarModalConsumos(props.rowData.id)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="dark"
                   >Consumos</b-button>

                  <b-button
                    @click="generarReporteCuentaParcial(props.rowData.id, props.rowData.nombres, props.rowData.apellidos)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="dark"
                   >Cuenta parcial</b-button>

                  <b-button
                    @click="enviarCuentaParcial(props.rowData)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="danger"
                   >Enviar cuenta parcial a cobro</b-button>

                  <b-button
                    @click="verEvolucion(props.rowData.id)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="dark"
                  >Ver evolución</b-button>

                  <b-button
                    @click="verOrden(props.rowData.id)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="dark"
                  >Ver órdenes médicas</b-button>

                  <b-button
                    @click="verNotasEnfermeria(props.rowData.id)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="dark"
                  >Ver notas de enfermería</b-button>

                  <b-button
                    v-if="Number(currentUser.user_type) === 1"
                    @click="abrirEliminar(props.rowData)"
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="danger"
                  >Eliminar reingreso</b-button>
                </div>
              </template>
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
import { intervaloReferencia } from '../../../Utils/referenciaLab'
import { xray } from '../../../config/pluginInit'
import DatatableHeading from '../../Tables/DatatableHeading'
import Vuetable from 'vuetable-2/src/components/Vuetable'
import VuetablePaginationBootstrap from '../../../components/common/VuetablePaginationBootstrap'
import axios from 'axios'
import { apiUrl } from '../../../config/constant'
import moment from 'moment'
import { mapGetters } from 'vuex'
import 'jspdf-autotable'
import { claseFilaDiaNoche } from '../../../config/fechas'
import HistorialCuentaModal from '../../../components/HistorialCuentaModal'
import DetalleManejoModal from '../../../components/DetalleManejoModal'

import cuentaParcialPdfMixin from '../../../mixins/cuentaParcialPdfMixin'
export default {
  name: 'PacientesHospitalizados',
  mixins: [cuentaParcialPdfMixin],
  components: {
    HistorialCuentaModal,
    DetalleManejoModal,
    vuetable: Vuetable,
    'vuetable-pagination-bootstrap': VuetablePaginationBootstrap,
    'datatable-heading': DatatableHeading
  },
  mounted () {
    xray.index()
  },
  computed: {
    ...mapGetters({
      currentUser: 'currentUser'
    })
  },
  data () {
    return {
      apiUrl: apiUrl,
      from: 0,
      to: 0,
      total: 0,
      perPage: 25,
      search: '',
      filtroTipo: '',
      tituloVer: '',
      resultados: null,
      campos: [
        { key: 'campo', label: 'Campo' },
        { key: 'tipo_examen', label: 'Tipo de Examen' },
        { key: 'unidades', label: 'Unidades' },
        { key: 'resultado', label: 'Resultado' },
        { key: 'referencia', label: 'Intervalo de referencia', formatter: (v, k, item) => intervaloReferencia(item) },
        { key: 'alarma', label: 'Alarma' },
        { key: 'fecha_hora', label: 'Fecha/Hora' }
      ],
      item_examenes: [],
      apiBase: apiUrl + '/expedientes/listPacientesActivos',
      apiBaseReceta: '',
      apiBaseConsumo: '',
      idCuentaSeleccionada: null,
      cuentasConsumo: [],
      totalesRubro: {}, // { idCuenta: { med, anes, qui, com } }
      honorarios: [],
      currentExpedienteId: null,
      pagination: {
        currentPage: 1,
        perPage: 10,
        total: 0
      },
      alertSecs: 5,
      alertCountDown: 0,
      alertCountDownError: 0,
      alertText: '',
      alertErrorText: '',
      alertVariant: '',
      eliminar: { id: null, nombre: '', motivo: '', error: '', enviando: false },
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
          sortField: 'apellidos',
          title: 'Apellidos',
          dataClass: 'list-item-heading'
        },
        {
          name: 'expediente',
          sortField: 'expediente',
          title: 'Expediente',
          dataClass: 'list-item-heading'
        },
        {
          name: 'medico.nombre',
          sortField: 'medico.nombre',
          title: 'Médico tratante',
          dataClass: 'list-item-heading'
        },
        {
          name: 'fecha_ingreso_reciente',
          sortField: 'fecha_ingreso_reciente',
          title: 'Fecha de ingreso',
          dataClass: 'list-item-heading'
        },
        {
          name: 'hora_ingreso_reciente',
          sortField: 'hora_ingreso_reciente',
          title: 'Hora de ingreso',
          dataClass: 'list-item-heading',
          callback: (v) => (v ? moment(v, 'HH:mm:ss').format('h:mm A') : '')
        }
      ],
      fieldsReceta: [
        {
          name: 'contenido',
          sortField: 'contenido',
          title: 'Indicaciones',
          dataClass: 'list-item-heading'
        },
        {
          name: 'created_by',
          sortField: 'created_by',
          title: 'Creado por',
          dataClass: 'list-item-heading'
        },
        {
          name: 'createdAt',
          sortField: 'createdAt',
          title: 'Fecha y hora de creación',
          dataClass: 'list-item-heading'
        }
      ],
      fieldsConsumo: [
        {
          name: 'servicio.descripcion',
          sortField: 'servicio.descripcion',
          title: 'Nombre del servicio',
          dataClass: 'list-item-heading'
        },
        {
          name: 'cantidad',
          sortField: 'cantidad',
          title: 'Cantidad',
          dataClass: 'list-item-heading'
        },
        {
          name: 'subtotal',
          sortField: 'subtotal',
          title: 'Subtotal',
          dataClass: 'list-item-heading'
        },
        {
          name: 'descripcion',
          sortField: 'descripcion',
          title: 'Lugar de consumo',
          dataClass: 'list-item-heading'
        },
        {
          name: 'createdAt',
          sortField: 'createdAt',
          title: 'Creación',
          dataClass: 'list-item-heading'
        }
      ],
      fieldsConsumo2: [
        {
          name: 'servicio.descripcion',
          sortField: 'servicio.descripcion',
          title: 'Nombre del servicio',
          dataClass: 'list-item-heading'
        },
        {
          name: 'cantidad',
          sortField: 'cantidad',
          title: 'Cantidad',
          dataClass: 'list-item-heading'
        },
        {
          name: 'descripcion',
          sortField: 'descripcion',
          title: 'Lugar de consumo',
          dataClass: 'list-item-heading'
        },
        {
          name: 'createdAt',
          sortField: 'createdAt',
          title: 'Creación',
          dataClass: 'list-item-heading'
        }
      ],
      fieldsConsumoInsumo: [
        {
          name: 'comune.nombre',
          sortField: 'comune.nombre',
          title: 'Nombre del insumo',
          dataClass: 'list-item-heading'
        },
        {
          name: 'cantidad',
          sortField: 'cantidad',
          title: 'Cantidad',
          dataClass: 'list-item-heading'
        },
        {
          name: 'comune.presentacione.nombre',
          sortField: 'comune.presentacione.nombre',
          title: 'Presentación',
          dataClass: 'list-item-heading'
        },
        {
          name: 'precio_venta',
          sortField: 'precio_venta',
          title: 'Precio unitario',
          dataClass: 'list-item-heading'
        },
        {
          name: 'total',
          sortField: 'total',
          title: 'Subtotal',
          dataClass: 'list-item-heading'
        },
        {
          name: 'created_by',
          sortField: 'created_by',
          title: 'Administrado por',
          dataClass: 'list-item-heading'
        },
        {
          name: 'createdAt',
          sortField: 'createdAt',
          title: 'Fecha y hora',
          dataClass: 'list-item-heading'
        },
        {
          name: 'descripcion',
          sortField: 'descripcion',
          title: 'Lugar de distribución',
          dataClass: 'list-item-heading'
        }
      ],
      fieldsConsumoInsumoQuirurgico: [
        {
          name: 'quirurgico.nombre',
          sortField: 'quirurgico.nombre',
          title: 'Nombre del insumo',
          dataClass: 'list-item-heading'
        },
        {
          name: 'cantidad',
          sortField: 'cantidad',
          title: 'Cantidad',
          dataClass: 'list-item-heading'
        },
        {
          name: 'quirurgico.presentacione.nombre',
          sortField: 'quirurgico.presentacione.nombre',
          title: 'Presentación',
          dataClass: 'list-item-heading'
        },
        {
          name: 'precio_venta',
          sortField: 'precio_venta',
          title: 'Precio unitario',
          dataClass: 'list-item-heading'
        },
        {
          name: 'total',
          sortField: 'total',
          title: 'Subtotal',
          dataClass: 'list-item-heading'
        },
        {
          name: 'created_by',
          sortField: 'created_by',
          title: 'Administrado por',
          dataClass: 'list-item-heading'
        },
        {
          name: 'createdAt',
          sortField: 'createdAt',
          title: 'Fecha y hora',
          dataClass: 'list-item-heading'
        },
        {
          name: 'descripcion',
          sortField: 'descripcion',
          title: 'Lugar de distribución',
          dataClass: 'list-item-heading'
        }
      ],
      fieldsConsumoInsumoMedicamento: [
        {
          name: 'medicamento.nombre',
          sortField: 'medicamento.nombre',
          title: 'Nombre del insumo',
          dataClass: 'list-item-heading'
        },
        {
          name: 'cantidad',
          sortField: 'cantidad',
          title: 'Cantidad',
          dataClass: 'list-item-heading'
        },
        {
          name: 'medicamento.presentacione.nombre',
          sortField: 'medicamento.presentacione.nombre',
          title: 'Presentación',
          dataClass: 'list-item-heading'
        },
        {
          name: 'precio_venta',
          sortField: 'precio_venta',
          title: 'Precio unitario',
          dataClass: 'list-item-heading'
        },
        {
          name: 'total',
          sortField: 'total',
          title: 'Subtotal',
          dataClass: 'list-item-heading'
        },
        {
          name: 'created_by',
          sortField: 'created_by',
          title: 'Administrado por',
          dataClass: 'list-item-heading'
        },
        {
          name: 'createdAt',
          sortField: 'createdAt',
          title: 'Fecha y hora',
          dataClass: 'list-item-heading'
        },
        {
          name: 'descripcion',
          sortField: 'descripcion',
          title: 'Lugar de distribución',
          dataClass: 'list-item-heading'
        }
      ],
      fieldsHonorarios: [
        { key: 'medico', label: 'Nombre del Médico' },
        { key: 'descripcion', label: 'Descripción' },
        { key: 'total', label: 'Total' },
        { key: 'createdAt', label: 'Fecha y Hora' },
        { key: 'updated_by', label: 'Creado por' }
      ]
    }
  },
  methods: {
    showAlert () {
      this.alertCountDown = this.alertSecs
    },
    showAlertError () {
      this.alertCountDownError = this.alertSecs
    },
    abrirEliminar (row) {
      this.eliminar = { id: row.id, nombre: `${row.nombres} ${row.apellidos}`, motivo: '', error: '', enviando: false }
      this.$refs['modal-eliminar-reingreso'].show()
    },
    async confirmarEliminar () {
      this.eliminar.enviando = true
      try {
        await axios.delete(apiUrl + '/expedientes/eliminarCuentaActual', {
          data: {
            id_expediente: this.eliminar.id,
            user: this.currentUser.user,
            user_type: this.currentUser.user_type,
            motivo: this.eliminar.motivo || null
          }
        })
        this.$refs['modal-eliminar-reingreso'].hide()
        this.alertVariant = 'primary'
        this.alertText = 'La cuenta actual del paciente ha sido eliminada correctamente'
        this.showAlert()
        this.$refs.vuetable.refresh()
      } catch (e) {
        // Se muestra el detalle (codigo HTTP) para diagnosticar si falla.
        const r = e.response
        this.eliminar.error = (r && r.data && r.data.msg) || `No se pudo eliminar (${r ? 'error ' + r.status : e.message})`
      } finally {
        this.eliminar.enviando = false
      }
    },
    closeModal (modal) {
      this.$bvModal.hide('modal-' + modal)
      this.$bvModal.hide(modal)
    },
    getRowClass (rowData) {
      return claseFilaDiaNoche(rowData.createdAt)
    },
    calcularEdad (Fecha) {
      if (!Fecha) return ''
      const FECHA = moment(Fecha, 'DD-MM-YYYY').format('YYYY-MM-DD')
      const hoy = new Date()
      const nacimiento = new Date(FECHA)
      let edad = hoy.getFullYear() - nacimiento.getFullYear()
      const mesCumpleanos = nacimiento.getMonth()
      const diaCumpleanos = nacimiento.getDate()
      if (hoy.getMonth() < mesCumpleanos || (hoy.getMonth() === mesCumpleanos && hoy.getDate() < diaCumpleanos)) {
        edad--
      }
      return edad
    },
    formatearMonto (monto) {
      const montoNumerico = parseFloat(monto)
      if (isNaN(montoNumerico)) {
        return '0.00'
      }
      return montoNumerico.toFixed(2)
    },
    /* LISTADO PRINCIPAL */
    makeQueryParams (sortOrder, currentPage, perPage) {
      return {
        criterio: sortOrder[0] ? sortOrder[0].sortField : 'createdAt',
        order: sortOrder[0] ? sortOrder[0].direction : 'desc',
        page: currentPage,
        limit: this.perPage,
        search: this.search,
        tipo: this.filtroTipo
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
      this.items = paginationData.data.map(item => {
        item.nacimiento = moment(item.nacimiento).format('DD/MM/YYYY')
        item.edad = this.calcularEdad(item.nacimiento)
        item.fecha_ingreso_reciente = moment(item.fecha_ingreso_reciente).format('DD/MM/YYYY')
        return {
          nacimiento: item.nacimiento,
          edad: item.edad
        }
      })
      this.$refs.pagination.setPaginationData(paginationData)
    },
    onChangePage (page) {
      this.$refs.vuetable.changePage(page)
    },
    /* VER RECETA / EVOLUCION / ORDENES / NOTAS (filtran por id_expediente directo) */
    getDataRecetas (id) {
      this.apiBaseReceta = apiUrl + `/recetas/getId?id=${id}`
    },
    getDataEvoluciones (id) {
      this.apiBaseReceta = apiUrl + `/evoluciones/getId?id=${id}`
    },
    getDataOrdenes (id) {
      this.apiBaseReceta = apiUrl + `/ordenes/getId?id=${id}`
    },
    getDataNotas (id) {
      this.apiBaseReceta = apiUrl + `/notas/getId?id=${id}`
    },
    verReceta (id) {
      this.$refs['modal-ver-receta'].show()
      this.getDataRecetas(id)
      this.tituloVer = 'Ver receta'
    },
    verEvolucion (id) {
      this.$refs['modal-ver-receta'].show()
      this.getDataEvoluciones(id)
      this.tituloVer = 'Ver evolución del paciente'
    },
    verOrden (id) {
      this.$refs['modal-ver-receta'].show()
      this.getDataOrdenes(id)
      this.tituloVer = 'Ver órdenes del paciente'
    },
    verNotasEnfermeria (id) {
      this.$refs['modal-ver-receta'].show()
      this.getDataNotas(id)
      this.tituloVer = 'Ver notas de enfermería del paciente'
    },
    makeQueryParamsReceta (sortOrder, currentPage, perPage) {
      return {
        criterio: sortOrder[0] ? sortOrder[0].sortField : 'createdAt',
        order: sortOrder[0] ? sortOrder[0].direction : 'desc',
        page: currentPage,
        limit: this.perPage
      }
    },
    onPaginationDataReceta (paginationData) {
      this.$refs.paginationReceta.setPaginationData(paginationData)
    },
    onChangePageReceta (page) {
      this.$refs.vuetableRecetas.changePage(page)
    },
    /* VER SERVICIOS (consumos) - usa la cuenta activa/más reciente vía /consumos/getId */
    mostrarVerServicio (id) {
      // Subtotal de servicios: solo Gerencia (1) y Administración (3).
      if (![1, 3].includes(Number(this.currentUser.user_type))) {
        this.$refs['modal-ver-servicio2'].show()
      } else {
        this.$refs['modal-ver-servicio'].show()
      }
      this.getDataConsumos(id)
    },
    getDataConsumos (id) {
      this.apiBaseConsumo = apiUrl + `/consumos/getId?id=${id}`
    },
    makeQueryParamsConsumo (sortOrder, currentPage, perPage) {
      return {
        criterio: sortOrder[0] ? sortOrder[0].sortField : 'createdAt',
        order: sortOrder[0] ? sortOrder[0].direction : 'desc',
        page: currentPage,
        limit: this.perPage
      }
    },
    onPaginationDataConsumo (paginationData) {
      this.$refs.paginationConsumo.setPaginationData(paginationData)
    },
    onChangePageConsumo (page) {
      this.$refs.vuetableConsumos.changePage(page)
    },
    /* VER HONORARIOS (todas las cuentas, sin edición) */
    async verHonorarios (id) {
      this.currentExpedienteId = id
      this.pagination.currentPage = 1
      this.$refs['modal-ver-honorarios'].show()
      await this.getDataHonorarios(id)
    },
    async getDataHonorarios (idExpediente) {
      try {
        const response = await axios.get(apiUrl + `/expedientes/getCuentasExpediente/${idExpediente}`)
        const idsCuentas = (response.data.cuentas || []).map(c => c.id)

        if (idsCuentas.length === 0) {
          this.honorarios = []
          this.pagination.total = 0
          return
        }

        const resultados = await Promise.all(
          idsCuentas.map(idCuenta =>
            axios.get(apiUrl + `/detalle_honorarios/getSearch?search=${idCuenta}&page=1&limit=100`)
          )
        )

        const todos = resultados.flatMap(r => r.data.data || [])
        this.honorarios = todos.map(item => ({
          id: item.id,
          medico: item.medico ? item.medico.nombre : '',
          descripcion: item.descripcion,
          total: parseFloat(item.total).toFixed(2),
          createdAt: moment(item.createdAt).utcOffset(-360).format('DD/MM/YYYY h:mm A'),
          updated_by: item.updated_by
        }))
        this.pagination.total = this.honorarios.length
      } catch (error) {
        console.error('Error al obtener los honorarios:', error)
        this.alertErrorText = 'No se pudieron obtener los honorarios de este paciente'
        this.showAlertError()
      }
    },
    onChangePageHonorario (page) {
      this.pagination.currentPage = page
    },
    /* VER EXAMENES DE LABORATORIO (todas las cuentas de laboratorio del expediente) */
    async verExamenes (id) {
      try {
        const response = await axios.get(apiUrl + `/Examenes_realizados/listCui/${id}`)
        this.item_examenes = response.data
        this.$refs['modal_ver_examenes'].show()
      } catch (error) {
        console.error('Error al obtener los exámenes:', error)
        this.alertErrorText = 'No se pudieron obtener los exámenes de este paciente'
        this.showAlertError()
      }
    },
    async verResultado (id) {
      try {
        const response = await axios.get(apiUrl + `/detalleExamenRealizado/list?id=${id}`)
        if (response.data.data.length < 1) {
          this.alertVariant = 'danger'
          this.showAlertError()
          this.alertErrorText = 'El examen aun no posee resultados'
        } else {
          this.resultados = response.data.data
          this.$refs['modal-ver-resultados'].show()
        }
      } catch (error) {
        console.error('Error cargando resultados:', error)
      }
    },
    /* VER CONSUMOS DE INSUMOS, UNA SECCION POR CADA CUENTA */
    async mostrarModalConsumos (idExpediente) {
      try {
        const response = await axios.get(apiUrl + `/expedientes/getCuentasExpediente/${idExpediente}`)
        this.cuentasConsumo = response.data.cuentas || []
        this.$refs['modal-ver-consumos-insumos'].show()
      } catch (error) {
        console.error('Error al obtener las cuentas del paciente:', error)
        this.alertErrorText = 'No se pudieron obtener las cuentas de este paciente'
        this.showAlertError()
      }
    },
    makeQueryParamsConsumoInsumo (sortOrder) {
      return {
        criterio: sortOrder[0] ? sortOrder[0].sortField : 'createdAt',
        order: sortOrder[0] ? sortOrder[0].direction : 'desc',
        page: 1,
        limit: 1000 // el modal no pagina: se muestran y suman todos
      }
    },
    sumarRubro (idCuenta, rubro, response) {
      const total = (response.data.data || []).reduce((a, f) => a + (parseFloat(f.total) || 0), 0)
      this.$set(this.totalesRubro, idCuenta, { ...this.totalesRubro[idCuenta], [rubro]: total })
    },
    // Sin rubro: la suma de los cuatro.
    totalRubro (idCuenta, rubro) {
      const t = this.totalesRubro[idCuenta] || {}
      return (rubro ? (t[rubro] || 0) : Object.values(t).reduce((a, n) => a + n, 0)).toFixed(2)
    },
    async enviarCuentaParcial (row) {
      if (await this.$refs.detalleManejo.enviarCuentaParcial(row)) this.$refs.vuetable.refresh()
    },
    generarHistorialCuentas (id) {
      this.$refs.historialCuenta.abrir(id)
    }
  }
}
</script>
