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
    <b-modal id="modal-1-createExamen" ref="modal-1-createExamen" title="Agregar Examen">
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
            v-model.trim="varNombreExamen"
            placeholder="Ingresar nombre del examen"
          ></b-form-input>
          <div v-if="varNombreExamen === ''" class="invalid-feedback">
            Debe ingresar el nombre
          </div>
        </b-form-group>
        <b-form-group label="Precio costo:">
          <b-form-input
            type="number"
            v-model.trim="varPrecioCosto"
            placeholder="Ingresar Precio costo"
          ></b-form-input>
          <div v-if="varPrecioCosto === 0 || varPrecioCosto === null" class="invalid-feedback">
            Debe ingresar el Precio costo
          </div>
        </b-form-group>
        <b-form-group label="Precio ordinario:">
          <b-form-input
            type="number"
            v-model.trim="varPrecioNormal"
            placeholder="Ingresar Precio ordinario"
          ></b-form-input>
          <div v-if="varPrecioNormal === 0 || varPrecioNormal === null" class="invalid-feedback">
            Debe ingresar el Precio ordinario
          </div>
        </b-form-group>
        <b-form-group label="Precio extraordinario:">
          <b-form-input
            type="number"
            v-model.trim="varPrecioSobrecargo"
            placeholder="Ingresar Precio extraordinario"
          ></b-form-input>
          <div v-if="varPrecioSobrecargo === 0 || varPrecioSobrecargo === null" class="invalid-feedback">
            Debe ingresar el Precio extraordinario
          </div>
        </b-form-group>
      </b-form>
      <b-form-group label="Tipo de examen:">
          <v-select
            name="tipo"
            v-model="varTipo"
            :options="tipos"
            :filterable="false"
            placeholder="Ingresar tipo del examen"
          >
            <template v-slot:option="option">
              {{ option.nombre }}
            </template>
            <template v-slot:selected-option="option">
              {{ option.nombre }}
            </template>
          </v-select>
          <div v-if="varTipo === ''" class="invalid-feedback">
            Debe ingresar el tipo
          </div>
      </b-form-group>
      <template #modal-footer="{}">
        <b-button variant="primary" @click="onCreateTest()"
          >Guardar</b-button
        >
        <b-button variant="danger" @click="$bvModal.hide('modal-1-createExamen')"
        >Cancelar</b-button
        >
      </template>
    </b-modal>
    <b-modal id="modal-2-updateExamen" ref="modal-2-updateExamen" title="Actualizar Examen">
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
            v-model.trim="varNombreExamen"
            placeholder="Ingresar nombre del examen"
          ></b-form-input>
          <div v-if="varNombreExamen === ''" class="invalid-feedback">
            Debe ingresar el nombre
          </div>
        </b-form-group>
        <b-form-group label="Precio costo:">
          <b-form-input
            type="number"
            v-model.trim="varPrecioCosto"
            placeholder="Ingresar Precio costo"
          ></b-form-input>
          <div v-if="varPrecioCosto === 0 || varPrecioCosto === null" class="invalid-feedback">
            Debe ingresar el Precio costo
          </div>
        </b-form-group>
        <b-form-group label="Precio ordinario:">
          <b-form-input
            type="number"
            v-model.trim="varPrecioNormal"
            placeholder="Ingresar Precio ordinario"
          ></b-form-input>
          <div v-if="varPrecioNormal === 0 || varPrecioNormal === null" class="invalid-feedback">
            Debe ingresar el Precio ordinario
          </div>
        </b-form-group>
        <b-form-group label="Precio extraordinario:">
          <b-form-input
            type="number"
            v-model.trim="varPrecioSobrecargo"
            placeholder="Ingresar Precio extraordinario"
          ></b-form-input>
          <div v-if="varPrecioSobrecargo === 0 || varPrecioSobrecargo === null" class="invalid-feedback">
            Debe ingresar el Precio extraordinario
          </div>
        </b-form-group>
      </b-form>
      <b-form-group label="Tipo de examen:">
          <v-select
            name="tipo"
            v-model="varTipo"
            :options="tipos"
            :filterable="false"
            placeholder="Ingresar tipo del examen"
          >
            <template v-slot:option="option">
              {{ option.nombre }}
            </template>
            <template v-slot:selected-option="option">
              {{ option.nombre }}
            </template>
          </v-select>
          <div v-if="varTipo === ''" class="invalid-feedback">
            Debe ingresar el tipo
          </div>
      </b-form-group>
      <template #modal-footer="{}">
        <b-button variant="primary" @click="onUpdateTest()"
          >Guardar</b-button
        >
        <b-button variant="danger" @click="$bvModal.hide('modal-2-updateExamen')"
          >Cancelar</b-button
        >
      </template>
    </b-modal>
    <b-modal id="modal-5-campos" ref="modal-5-campos" title="Campos" size="xl">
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
        Campos de {{ form.nombreExamen }}
      </h6>
      <b-table ref="table_campos"
        hover
        :items="campos"
        :fields="fieldsCampos"
        :select-mode="'single'"
        selectable
      >
        <template #cell(show_details)="row">
          <b-button size="sm" @click="()=>{
            setDataAttribute(row.item)
            row.toggleDetails()
          }
            " class="mr-2" @close="clearDataAttribute()">
            Editar
          </b-button>
        </template>

        <template #row-details="row">
          <b-card
            >
            <b-form @submit="$event.preventDefault()">
              <b-form-group label="Nombre:">
                <b-form-input
                  v-model.trim="varNombreCampoEdit"
                  :placeholder= row.item.nombre
                  default
                ></b-form-input>
                <div v-if="varNombreCampoEdit === ''" class="invalid-feedback">
                Debe ingresar el nombre
                </div>
              </b-form-group>
              <b-form-group label="Intervalo de referencia (tal como se imprime):">
                <b-form-textarea v-model="varReferenciaEdit" rows="2" placeholder="Ej. Mujeres: 0.6 - 1.2 mg/dl / Hombres: 0.7 - 1.4 mg/dl"></b-form-textarea>
              </b-form-group>
              <b-form-group label="Mínimo para alarma (opcional):">
                <b-form-input type="number" v-model.trim="varValorMinimoEdit"></b-form-input>
              </b-form-group>
              <b-form-group label="Máximo para alarma (opcional):">
                <b-form-input type="number" v-model.trim="varValorMaximoEdit"></b-form-input>
              </b-form-group>
            </b-form>
            <b-form-group label="Unidades:">
                <b-form-input
                  v-model.trim="varUnidadesEdit"
                  :placeholder=row.item.unidades
                ></b-form-input>
              </b-form-group>
              <b-button variant="primary" @click="onUpdateAttributes(row.item)">Guardar</b-button>
              <b-button variant="danger" @click="()=>{
                clearDataAttribute()
                row.toggleDetails()
              }
              ">Cancelar</b-button
          >
            </b-card>
        </template>
      </b-table>
      <b-card ref="newAttributeCard">
        AGREGAR CAMPO
        <b-form @submit="$event.preventDefault()">
          <b-form-group label="Nombre:">
            <b-form-input
              ref="input1"
              v-model="varNombreCampo"
              placeholder= "Ingresar nombre"
              default
            ></b-form-input>
            <div v-if="varNombreCampo === ''" class="invalid-feedback">
            Debe ingresar el nombre
            </div>
          </b-form-group>
          <b-form-group label="Intervalo de referencia (tal como se imprime):">
            <b-form-textarea v-model="varReferencia" rows="2" placeholder="Ej. Mujeres: 0.6 - 1.2 mg/dl / Hombres: 0.7 - 1.4 mg/dl"></b-form-textarea>
          </b-form-group>
          <b-form-group label="Mínimo para alarma (opcional):" description="Solo si hay un rango numérico único; fuera de rango se marca la alarma.">
            <b-form-input ref="input2" type="number" v-model="varValorMinimo"></b-form-input>
          </b-form-group>
          <b-form-group label="Máximo para alarma (opcional):">
            <b-form-input ref="input3" type="number" v-model="varValorMaximo"></b-form-input>
          </b-form-group>
        </b-form>
        <b-form-group label="Unidades:">
            <b-form-input
              ref="input4"
              v-model="varUnidades"
              placeholder="Ingresar unidades"
            ></b-form-input>
          </b-form-group>
          <b-button variant="primary" @click="onNewAttribute()">Guardar</b-button>
          <b-button variant="danger" @click="this.$refs['modal-5-campos'].hide()">Cancelar</b-button>
          <b-button @click="clearDataAttribute">Limpiar</b-button>
      </b-card>
      <template #modal-footer="{}">
        <b-button variant="danger" @click="$bvModal.hide('modal-5-campos')"
          >Cerrar</b-button
        >
      </template>
    </b-modal>
    <b-row>
      <b-col md="12">
        <iq-card>
            <template v-slot:headerTitle>
              <h4 class="card-title mt-3">Exámenes disponibles en laboratorio</h4>
               <div class="iq-search-bar mt-2">
                <b-form action="#" class="searchbox">
                    <b-input id="search" placeholder="Buscar..." :value="search" @input="(val) => searchChange(val)" />
                    <a class="search-link" href="#"><i class="ri-search-line"></i></a>
                </b-form>
              </div>
            </template>
            <template v-slot:headerAction>
            <b-button variant="primary"  v-b-modal.modal-1-createExamen>AGREGAR NUEVO</b-button>
            <b-button variant="success" class="ml-2" @click="descargarExcel()">DESCARGAR EXCEL</b-button>
          </template>
          <template v-slot:body>
            <!-- Inactivos aparte: la lista normal queda corta y antes de crear uno nuevo se busca aqui. -->
            <b-nav tabs class="mb-3">
              <b-nav-item :active="!verInactivos" @click="verEstado(false)">Activos</b-nav-item>
              <b-nav-item :active="verInactivos" @click="verEstado(true)">Inactivos</b-nav-item>
            </b-nav>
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
                    ><h6 class="success"><strong>ACTIVO</strong></h6></b-badge
                  >
                </h5>
                <h5 v-else>
                  <b-badge variant="light"
                    ><h6 class="danger"><strong>INACTIVO</strong></h6></b-badge
                  >
                </h5>
              </div>
              <!-- Botones -->
              <template slot="actions" slot-scope="props">
                <div class="button-container">
                  <b-button
                    @click="setDataEdit(props.rowData)"
                    v-b-modal.modal-2-updateExamen
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="dark"
                  >Actualizar examen</b-button>

                  <b-button
                    @click="setData(props.rowData)"
                    v-b-modal.modal-5-campos
                    class="mb-2 button-spacing"
                    size="sm"
                    variant="success"
                  >Verificar campos</b-button>

                  <b-button
                    @click="cambiarEstado(props.rowData)"
                    class="mb-2 button-spacing"
                    size="sm"
                    :variant="props.rowData.estado === 1 ? 'danger' : 'primary'"
                  >{{ props.rowData.estado === 1 ? 'Desactivar' : 'Activar' }}</b-button>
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
import { intervaloReferencia } from '../../../Utils/referenciaLab'
import { xray } from '../../../config/pluginInit'
import DatatableHeading from '../../Tables/DatatableHeading'
import Vuetable from 'vuetable-2/src/components/Vuetable'
import VuetablePaginationBootstrap from '../../../components/common/VuetablePaginationBootstrap'
import useVuelidate from '@vuelidate/core'
import { required } from '@vuelidate/validators'
import axios from 'axios'
import * as XLSX from 'xlsx'
import { apiUrl } from '../../../config/constant'

export default {
  name: 'ExamenesAlmacenados',
  components: {
    vuetable: Vuetable,
    'vuetable-pagination-bootstrap': VuetablePaginationBootstrap,
    'datatable-heading': DatatableHeading
  },
  setup () {
    return { $v: useVuelidate() }
  },
  mounted () {
    xray.index()
    this.getTipos()
  },
  data () {
    return {
      varTipo: '',
      varPrecioSobrecargo: 0,
      varPrecioNormal: 0,
      varPrecioCosto: 0,
      varNombreExamen: '',
      varNombreCampo: '',
      varValorMaximo: '',
      varValorMinimo: '',
      varUnidades: '',
      varReferencia: '',
      varReferenciaEdit: '',
      varNombreCampoEdit: '',
      varValorMinimoEdit: '',
      varValorMaximoEdit: '',
      varUnidadesEdit: '',
      from: 0,
      to: 0,
      total: 0,
      perPage: 5,
      search: '',
      verInactivos: false,
      campos: [],
      tipos: [],
      fieldsCampos: [
        {
          key: 'nombre',
          label: 'Campo',
          sortable: true
        },
        {
          key: 'referencia',
          label: 'Intervalo de referencia',
          formatter: (v, k, item) => intervaloReferencia(item)
        },
        {
          key: 'unidades',
          label: 'Unidades',
          sortable: true
        },
        {
          key: 'show_details',
          label: 'Acciones',
          sortable: true
        }
      ],
      form: {
        id: 0,
        nombreExamen: '',
        cantidad_usos: 0,
        precio_publico: 0.0,
        gasto_unico: 0.0,
        fecha_adquisicion: '',
        existencia: 0,
        state: 1
      },
      alertSecs: 5,
      alertCountDown: 0,
      alertCountDownError: 0,
      alertText: '',
      alertErrorText: '',
      alertVariant: '',
      apiBase: apiUrl + '/laboratoriosAlmacenados/list',
      fields: [
        {
          name: '__slot:actions',
          title: 'Acciones',
          titleClass: '',
          dataClass: 'text-muted'
        },
        {
          name: 'nombre',
          sortField: 'nombre',
          title: 'Nombre',
          dataClass: 'list-item-heading'
        },
        {
          name: 'precio_costo',
          sortField: 'precio_costo',
          title: 'Precio costo',
          dataClass: 'list-item-heading'
        },
        {
          name: 'precio_normal',
          sortField: 'precio_normal',
          title: 'Precio ordinario',
          dataClass: 'list-item-heading'
        },
        {
          name: 'precio_sobrecargo',
          sortField: 'precio_sobrecargo',
          title: 'Precio extraordinario',
          dataClass: 'list-item-heading'
        },
        {
          name: 'tipo_examen',
          sortField: 'tipo_examen',
          title: 'Tipo',
          dataClass: 'list-item-heading'
        },
        {
          name: '__slot:estado',
          title: 'Estado',
          titleClass: ''
        }
      ]
    }
  },
  validations () {
    return {
      form: {
        nombre: { required },
        cantidad_usos: { required },
        precio_publico: { required },
        gasto_unico: { required },
        fecha_adquisicion: { required },
        existencia: { required }
      }
    }
  },
  methods: {
    async descargarExcel () {
      const { data } = await axios.get(this.apiBase, { params: { page: 1, limit: 100000, criterio: 'nombre', order: 'ASC' } })
      const filas = [['Nombre', 'Tipo', 'Precio costo', 'Precio ordinario', 'Precio extraordinario', 'Estado']]
      data.data.forEach((e) => filas.push([e.nombre, e.tipo_examen, Number(e.precio_costo), Number(e.precio_normal), Number(e.precio_sobrecargo), e.estado === 1 ? 'Activo' : 'Inactivo']))
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(filas), 'Examenes')
      XLSX.writeFile(wb, `Examenes_${new Date().toLocaleDateString('en-CA', { timeZone: 'America/Guatemala' })}.xlsx`)
    },
    setData (data) {
      this.form.id = data.id
      this.form.nombreExamen = data.nombre
      this.getDetail(data.id)
    },
    setDataAttribute (data) {
      this.varNombreCampoEdit = data.nombre
      this.varValorMaximoEdit = data.valor_maximo
      this.varValorMinimoEdit = data.valor_minimo
      this.varUnidadesEdit = data.unidades
      this.varReferenciaEdit = data.referencia || ''
    },
    clearDataAttribute () {
      console.log(this.varNombreCampo)
      console.log('CLEAR')
      this.varNombreCampo = ''
      this.varValorMaximo = ''
      this.varValorMinimo = ''
      this.varUnidades = ''
      this.varReferencia = ''
      /* this.$refs['input3'].value = 0
      this.$refs['input4'].value = ' ' */
      console.log(this.varNombreCampo)
    },
    setDataEdit (data) {
      this.form.id = data.id
      this.form.nombreExamen = data.nombre
      this.varNombreExamen = data.nombre
      this.varPrecioNormal = data.precio_normal
      this.varPrecioCosto = data.precio_costo
      this.varPrecioSobrecargo = data.precio_sobrecargo
      // El select trabaja con el objeto del tipo ({ nombre }); si el tipo ya no esta en la
      // lista (desactivado) se conserva igual para no obligar a elegirlo de nuevo.
      this.varTipo = this.tipos.find((t) => t.nombre === data.tipo_examen) || (data.tipo_examen ? { nombre: data.tipo_examen } : '')
    },
    // Borrado lógico: inactivo ya no aparece al elegir exámenes, pero conserva su historial.
    async cambiarEstado (examen) {
      const activar = examen.estado !== 1
      const ok = await this.$bvModal.msgBoxConfirm(
        `¿Desea ${activar ? 'activar' : 'desactivar'} el examen ${examen.nombre}?`,
        { title: activar ? 'Activar examen' : 'Desactivar examen', okTitle: activar ? 'Activar' : 'Desactivar', cancelTitle: 'Cancelar', okVariant: activar ? 'success' : 'danger', centered: true }
      )
      if (!ok) return
      try {
        await axios.put(apiUrl + `/laboratoriosAlmacenados/${activar ? 'activate' : 'deactivate'}`, { id: examen.id })
        this.alertVariant = activar ? 'info' : 'warning'
        this.alertText = `Se ha ${activar ? 'activado' : 'desactivado'} el examen ${examen.nombre}`
        this.showAlert()
        this.$refs.vuetable.refresh()
      } catch (error) {
        this.alertErrorText = (error.response && error.response.data && error.response.data.msg) || 'Ha ocurrido un error, por favor intente más tarde'
        this.showAlertError()
      }
    },
    makeQueryParams (sortOrder, currentPage, perPage) {
      return {
        criterio: sortOrder[0] ? sortOrder[0].sortField : 'createdAt',
        order: sortOrder[0] ? sortOrder[0].direction : 'desc',
        page: currentPage,
        limit: this.perPage,
        search: this.search,
        estado: this.verInactivos ? 0 : 1
      }
    },
    verEstado (inactivos) {
      this.verInactivos = inactivos
      this.$nextTick(() => this.$refs.vuetable.refresh())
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
    getDetail (num) {
      axios.get(apiUrl + '/campoLaboratorio/getByExamen', {
        params: {
          id_examenes_almacenados: num
        }
      }).then((response) => {
        this.campos = response.data
      })
    },
    // Antes de crear, si hay un inactivo con nombre parecido se ofrece verlo para reactivarlo.
    async onCreateTest () {
      if (this.varNombreExamen) {
        const { data } = await axios.get(this.apiBase, { params: { page: 1, limit: 5, criterio: 'nombre', order: 'ASC', search: this.varNombreExamen, estado: 0 } })
        if (data.data.length) {
          const ver = await this.$bvModal.msgBoxConfirm(
            `Ya existe inactivo: ${data.data.map((e) => e.nombre).join(', ')}. ¿Desea verlo para activarlo en lugar de crear uno nuevo?`,
            { title: 'Examen inactivo', okTitle: 'Ver inactivos', cancelTitle: 'Crear nuevo', okVariant: 'success', centered: true }
          )
          if (ver === null) return
          if (ver) {
            this.$bvModal.hide('modal-1-createExamen')
            this.search = this.varNombreExamen.toLowerCase()
            this.verEstado(true)
            return
          }
        }
      }
      this.crearExamen()
    },
    crearExamen () {
      if (this.varTipo === '' || this.varNombreExamen === '' || this.varPrecioNormal === 0 || this.varPrecioNormal === null || this.varPrecioCosto === 0 || this.varPrecioCosto === null || this.varPrecioSobrecargo === 0 || this.varPrecioSobrecargo === null
      ) {
        this.alertErrorText = 'Verifique los datos ingresados'
        this.showAlertError()
      } else {
        let me = this
        axios.post(apiUrl + '/laboratoriosAlmacenados/create',
          {
            nombre: this.varNombreExamen,
            precio_normal: this.varPrecioNormal,
            precio_costo: this.varPrecioCosto,
            precio_sobrecargo: this.varPrecioSobrecargo,
            tipo_examen: this.varTipo.nombre
          })
          .then((res) => {
            me.alertVariant = 'info'
            me.showAlert()
            me.alertText = 'Se ha egresado el paciente ' + me.form.nombreExamen + ' exitosamente'
            me.$refs.vuetable.refresh()
            me.$refs['modal-1-createExamen'].hide()
            this.varNombreExamen = ''
            this.varPrecioNormal = 0
            this.varPrecioCosto = 0
            this.varPrecioSobrecargo = 0
            this.varTipo = ''
            this.form.nombreExamen = ''
          }
          )
          .catch((error) => {
            me.alertVariant = 'danger'
            me.showAlertError()
            me.alertErrorText = 'Ha ocurrido un error, por favor intente más tarde'
            console.error('There was an error!', error)
          })
      }
    },
    onUpdateTest () {
      if (this.varTipo === '' || this.varNombreExamen === '' || this.varPrecioNormal === 0 || this.varPrecioNormal === null || this.varPrecioCosto === 0 || this.varPrecioCosto === null || this.varPrecioSobrecargo === 0 || this.varPrecioSobrecargo === null
      ) {
        this.alertErrorText = 'Verifique los datos ingresados'
        this.showAlertError()
      } else {
        let me = this
        axios.put(apiUrl + '/laboratoriosAlmacenados/update',
          {
            id: this.form.id,
            nombre: this.varNombreExamen,
            precio_normal: this.varPrecioNormal,
            precio_costo: this.varPrecioCosto,
            precio_sobrecargo: this.varPrecioSobrecargo,
            tipo_examen: this.varTipo.nombre
          })
          .then((res) => {
            me.alertVariant = 'info'
            me.showAlert()
            me.alertText = 'Se ha modificado el examen exitosamente'
            me.$refs.vuetable.refresh()
            me.$refs['modal-2-updateExamen'].hide()
            this.varNombreExamen = ''
            this.varPrecioNormal = 0
            this.varPrecioCosto = 0
            this.varPrecioSobrecargo = 0
            this.varTipo = ''
            this.form.nombreExamen = ''
          }
          )
          .catch((error) => {
            me.alertVariant = 'danger'
            me.showAlertError()
            me.alertErrorText = 'Ha ocurrido un error, por favor intente más tarde'
            console.error('There was an error!', error)
          })
      }
    },
    onUpdateAttributes (num) {
      if (this.varNombreCampoEdit === '') {
        this.varNombreCampoEdit = num.nombre
      }
      axios.put(apiUrl + '/campoLaboratorio/update', {
        id: num.id,
        nombre: this.varNombreCampoEdit,
        valor_maximo: this.varValorMaximoEdit,
        valor_minimo: this.varValorMinimoEdit,
        unidades: this.varUnidadesEdit,
        referencia: this.varReferenciaEdit
      })
        .then((res) => {
          this.getDetail(num.id_examenes_almacenados)
          this.alertVariant = 'info'
          this.showAlertError()
          this.alertErrorText = 'Se ha modificado el campo ' + this.varNombreCampoEdit + ' exitosamente'
          this.$refs.table_campos.refresh()
          // this.$refs['modal-1-createExamen'].hide()
          this.varNombreCampoEdit = ''
          this.varValorMaximoEdit = ''
          this.varValorMinimoEdit = ''
          this.varUnidadesEdit = ''
          this.varReferenciaEdit = ''
        }
        )
        .catch((error) => {
          this.alertVariant = 'danger'
          this.showAlertError()
          this.alertErrorText = 'Ha ocurrido un error, por favor intente más tarde'
          console.error('There was an error!', error)
        })
    },
    onNewAttribute () {
      const min = parseFloat(this.varValorMinimo)
      const max = parseFloat(this.varValorMaximo)
      if (this.varNombreCampo === '' || (!isNaN(min) && !isNaN(max) && min > max)) {
        this.alertErrorText = 'Ingrese el nombre del campo (y si pone mínimo y máximo, el mínimo no puede ser mayor)'
        this.showAlertError()
      } else {
        axios.post(apiUrl + '/campoLaboratorio/create', {
          id_examenes_almacenados: this.form.id,
          nombre: this.varNombreCampo,
          valor_maximo: this.varValorMaximo,
          valor_minimo: this.varValorMinimo,
          unidades: this.varUnidades,
          referencia: this.varReferencia
        })
          .then((res) => {
            this.getDetail(this.form.id)
            this.alertVariant = 'info'
            this.alertText = 'Se ha añadido el campo ' + this.varNombreCampo + ' exitosamente'
            this.showAlert()
            this.$refs.table_campos.refresh()
            this.varNombreCampo = ''
            this.varValorMaximo = ''
            this.varValorMinimo = ''
            this.varUnidades = ''
            this.varReferencia = ''
          }
          )
          .catch((error) => {
            this.alertVariant = 'danger'
            this.showAlertError()
            this.alertErrorText = 'Ha ocurrido un error, por favor intente más tarde'
            console.error('There was an error!', error)
          })
      }
    },
    async getTipos () {
      await axios.get(apiUrl + '/tipos_examenes/get')
        .then((response) => {
          this.tipos = response.data.slice()
        })
    }
  }
}
</script>
