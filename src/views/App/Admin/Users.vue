<template>
  <b-container fluid>
    <b-modal id="modal-1" ref="modal-1" title="Agregar usuario">
    <form>
      <!-- Usuario -->
      <div class="col-md-12 mb-3">
        <label for="user">Usuario</label>
        <input
          required
          type="text"
          class="form-control"
          id="user"
          v-model.trim="$v.form.user.$model"
          :state="!$v.form.user.$error"
          placeholder="Ingresar usuario"
        >
        <div class="valid-feedback">Looks good!</div>
        <div class="invalid-feedback">Usuario inválido</div>
      </div>

      <!-- Contraseña -->
      <div class="col-md-12 mb-3">
        <label for="password">Contraseña</label>
        <input
          required
          type="password"
          class="form-control"
          id="password"
          v-model.trim="$v.form.password.$model"
          :state="!$v.form.password.$error"
          placeholder="Ingresar contraseña"
        >
        <div class="valid-feedback">Looks good!</div>
        <div class="invalid-feedback">Contraseña inválida</div>
      </div>

      <!-- Nombre -->
      <div class="col-md-12 mb-3">
        <label for="nombre">Nombre</label>
        <input
          required
          type="text"
          class="form-control"
          id="nombre"
          v-model.trim="$v.form.nombre.$model"
          :state="!$v.form.nombre.$error"
          placeholder="Ingresar nombre"
        >
        <div class="valid-feedback">Looks good!</div>
        <div class="invalid-feedback">Nombre inválido</div>
      </div>

      <!-- Apellidos -->
      <div class="col-md-12 mb-3">
        <label for="apellidos">Apellidos</label>
        <input
          required
          type="text"
          class="form-control"
          id="apellidos"
          v-model.trim="$v.form.apellidos.$model"
          :state="!$v.form.apellidos.$error"
          placeholder="Ingresar apellidos"
        >
        <div class="valid-feedback">Looks good!</div>
        <div class="invalid-feedback">Apellidos inválidos</div>
      </div>

      <!-- Teléfono -->
      <div class="col-md-12 mb-3">
        <label for="telefono">Teléfono (opcional)</label>
        <input
          type="text"
          class="form-control"
          id="telefono"
          v-model.trim="$v.form.telefono.$model"
          :state="!$v.form.telefono.$error"
          placeholder="Ingresar teléfono"
        >
        <div class="valid-feedback">Looks good!</div>
        <div class="invalid-feedback">Teléfono inválido</div>
      </div>

      <!-- Correo -->
      <div class="col-md-12 mb-3">
        <label for="correo">Correo (opcional)</label>
        <input
          type="email"
          class="form-control"
          id="correo"
          v-model.trim="$v.form.correo.$model"
          :state="!$v.form.correo.$error"
          placeholder="Ingresar correo electrónico"
        >
        <div class="valid-feedback">Looks good!</div>
        <div class="invalid-feedback">Correo inválido</div>
      </div>

      <!-- Tipo de usuario -->
      <div class="col-md-12 mb-3">
        <label for="type">Tipo de usuario</label>
        <v-select
          name="type"
          v-model="$v.form.userType.$model"
          :state="!$v.form.userType.$error"
          :options="typeOptions"
          label="nombre"
          placeholder="Seleccione tipo de usuario"
        />
        <div class="valid-feedback">Looks good!</div>
        <div class="invalid-feedback">Tipo de usuario inválido</div>
      </div>
      <b-form-group
        v-if="form.userType && form.userType.id === 11"
        label="Seleccionar Médico"
      >
        <v-select
          v-model="form.medico"
          :options="medicos"
          item-text="nombre"
          item-value="id"
          label="nombre"
          :filterable="false"
          placeholder="Seleccione un médico"
          @search="onSearchMedicos"
          required
        >
          <template v-slot:option="option">
            {{ option.nombre }}
          </template>
          <template slot="selected-option" slot-scope="option">
            {{ option.nombre }}
          </template>
        </v-select>
    </b-form-group>
    </form>
    <template #modal-footer="{}">
      <b-button variant="primary" @click="onValidate('save')">Guardar</b-button>
      <b-button variant="danger" @click="closeModal('save')">Cancelar</b-button>
    </template>
    </b-modal>
    <b-modal id="modal-2" ref="modal-2" title="Editar especialidad">
      <form>
        <div class="col-md-12 mb-3">
          <label for="user">Usuario</label>
          <input
            required
            type="text"
            class="form-control"
            id="user"
            v-model.trim="$v.form.user.$model"
            :state="!$v.form.user.$error"
            placeholder="Ingresar usuario"
          >
          <div class="valid-feedback">
            Looks good!
          </div>
          <div class="invalid-feedback">Example invalid feedback text</div>
        </div>
        <div class="col-md-12 mb-3">
          <label for="password">Contraseña</label>
          <input
            required
            type="text"
            class="form-control"
            id="password"
            v-model.trim="$v.form.password.$model"
            :state="!$v.form.password.$error"
            placeholder="Ingresar contraseña"
          >
          <div class="valid-feedback">
            Looks good!
          </div>
          <div class="invalid-feedback">Example invalid feedback text</div>
        </div>
        <div class="col-md-12 mb-3">
          <label for="type">Tipo de usuario</label>
          <v-select
            name="type"
            v-model="$v.form.userType.$model"
            :state="!$v.form.userType.$error"
            :options="typeOptions"
            label="nombre"
            placeholder="Seleccione tipo de usuario"
          />
          <div class="valid-feedback">
            Looks good!
          </div>
          <div class="invalid-feedback">Example invalid feedback text</div>
        </div>
      </form>
      <template #modal-footer="{}">
        <b-button  variant="primary" @click="onValidate('update')"
          >Guardar</b-button
        >
        <b-button variant="danger" @click="closeModal('update')"
          >Cancelar</b-button
        >
      </template>
    </b-modal>
    <b-modal id="modal-3" ref="modal-3" title="Desactivar especialidad">
      <h6 class="my-4">
        ¿Desea desactivar el usuario: {{ form.user }} ?
      </h6>
      <template #modal-footer="{}">
        <b-button
          type="submit"
          variant="primary"
          @click="onState()
                  $bvModal.hide('modal-3')"
          >Desactivar</b-button
        >
        <b-button variant="danger" @click="$bvModal.hide('modal-3')"
          >Cancelar</b-button
        >
      </template>
    </b-modal>
    <b-modal id="modal-4" ref="modal-4" title="Activar especialidad">
      <h6 class="my-4">
        ¿Desea activar el usuario: {{ form.user }} ?
      </h6>
      <template #modal-footer="{}">
        <b-button
          type="submit"
          variant="primary"
          @click="onState()
                  $bvModal.hide('modal-4')"
          >Activar</b-button
        >
        <b-button variant="danger" @click="$bvModal.hide('modal-4')"
          >Cancelar</b-button
        >
      </template>
    </b-modal>
    <!-- Turnos 24x48: se configura una vez; luego se repite cada 3 dias (entran 7:00, salen 9:00 del dia siguiente). -->
    <b-modal id="modal-turnos" ref="modal-turnos" title="Turnos 24×48" size="lg" @show="cargarTurnos" @hidden="turnos = []">
      <p class="mb-2">¿Cuándo entró cada persona a su último turno? Entran a las 7:00 AM y salen a las 9:00 AM del día siguiente.</p>
      <table class="table">
        <thead><tr><th>Nombre</th><th>Tipo</th><th>Entró</th></tr></thead>
        <tbody>
          <tr v-for="t in turnos" :key="t.id">
            <td>{{ `${t.nombre || ''} ${t.apellidos || ''}`.trim() || t.user }}</td>
            <td>{{ t.tipo_usuario ? t.tipo_usuario.nombre : '' }}</td>
            <td><b-form-select v-model="t.grupo" :options="opcionesTurno" size="sm"></b-form-select></td>
          </tr>
        </tbody>
      </table>
      <template #modal-footer>
        <b-button variant="primary" @click="guardarTurnos()">Guardar</b-button>
        <b-button variant="danger" @click="$bvModal.hide('modal-turnos')">Cancelar</b-button>
      </template>
    </b-modal>
    <b-row>
      <b-col md="12">
        <iq-card>
            <template v-slot:headerTitle>
              <h4 class="card-title mt-3">Usuarios</h4>
              <div class="iq-search-bar mt-2">
                <div class="row">
                  <div class="col-sm">
                    <b-form action="#" class="searchbox">
                        <b-input id="search" placeholder="Buscar..." @input="(val) => searchChange(val)" />
                        <a class="search-link" href="#"><i class="ri-search-line"></i></a>
                    </b-form>
                  </div>
                  <div class="col-sm">
                    <b-dropdown
                      id="ddown1"
                      :text="columna.nombre"
                      variant="outline-dark"
                      class="mr-1 float-md-left btn-group"
                      size="xs"
                    >
                      <b-dropdown-item
                        v-for="(search, index) in options"
                        :key="index"
                        @click="changeTypeSearch(search)"
                        >{{ search.nombre }}</b-dropdown-item
                      >
                    </b-dropdown>
                  </div>
                </div>
              </div>
            </template>
            <template v-slot:headerAction>
            <b-button variant="primary"  v-b-modal.modal-1>AGREGAR NUEVO</b-button>
            <b-button variant="outline-primary" class="ml-2" v-b-modal.modal-turnos>TURNOS 24×48</b-button>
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
                <b-button-group>
                  <b-button
                    v-b-tooltip.top="'Editar'"
                    @click="setData(props.rowData)"
                    v-b-modal.modal-2
                    class="mb-2"
                    size="sm"
                    variant="outline-warning"
                    ><i :class="'fas fa-pencil-alt'"
                  /></b-button>
                  <b-button
                    v-b-tooltip.top="
                      props.rowData.estado == 1 ? 'Desactivar' : 'Activar'"
                    @click="
                      setData(props.rowData);
                      props.rowData.estado == 1
                        ? $bvModal.show('modal-3')
                        : $bvModal.show('modal-4');
                    "
                    class="mb-2"
                    size="sm"
                    :variant="
                      props.rowData.estado == 1 ? 'outline-danger' : 'outline-info'">
                    <i
                      :class="
                        props.rowData.estado == 1
                          ? 'fas fa-trash-alt'
                          : 'fas fa-check'"
                  /></b-button>
                </b-button-group>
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
import { xray } from '../../../config/pluginInit'
import DatatableHeading from '../../Tables/DatatableHeading'
import Vuetable from 'vuetable-2/src/components/Vuetable'
import VuetablePaginationBootstrap from '../../../components/common/VuetablePaginationBootstrap'
import useVuelidate from '@vuelidate/core'
import { required } from '@vuelidate/validators'
import axios from 'axios'
import { apiUrl } from '../../../config/constant'

export default {
  name: 'Users',
  components: {
    vuetable: Vuetable,
    'vuetable-pagination-bootstrap': VuetablePaginationBootstrap,
    'datatable-heading': DatatableHeading
    // 'vuetablePagination': VuetablePagination
  },
  setup () {
    return { $v: useVuelidate() }
  },
  mounted () {
    xray.index()
    axios.get(apiUrl + '/type/get').then((response) => {
      this.typeOptions = response.data
    })
  },
  data () {
    return {
      from: 0,
      to: 0,
      total: 0,
      perPage: 5,
      search: '',
      turnos: [],
      opcionesTurno: [
        { value: 'ayer', text: 'Ayer' },
        { value: 'hoy', text: 'Hoy' },
        { value: 'manana', text: 'Mañana' },
        { value: null, text: 'Sin turno (sin restricción)' }
      ],
      form: {
        id: 0,
        user: '',
        password: '',
        nombre: '',
        apellidos: '',
        telefono: '',
        correo: '',
        userType: [],
        medico: 0,
        state: 1
      },
      medicos: [],
      apiBase: apiUrl + '/user/list',
      typeOptions: [],
      options: [
        { value: '1', nombre: 'Usuario' },
        { value: '2', nombre: 'Tipo usuario' }
      ],
      columna: { value: '1', nombre: 'Usuario' },
      fields: [
        {
          name: '__slot:actions',
          title: 'Acciones',
          titleClass: '',
          dataClass: 'text-muted'
          // width: "15%",
        },
        {
          name: 'user',
          sortField: 'user',
          title: 'Usuario',
          dataClass: 'list-item-heading'
        },
        {
          name: 'nombre',
          sortField: 'nombre',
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
          name: 'tipo_usuario.nombre',
          sortField: 'user',
          title: 'Tipo de usuario',
          dataClass: 'list-item-heading'
        },
        {
          name: '__slot:estado',
          title: 'Estado',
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
        user: { required },
        password: { required },
        userType: { required },
        nombre: { required },
        apellidos: { required },
        telefono: {},
        correo: {}
      }
    }
  },
  methods: {
    cargarTurnos () {
      axios.get(apiUrl + '/user/turnos')
        .then(r => { this.turnos = r.data })
        .catch(() => alert('No se pudieron cargar los turnos.'))
    },
    guardarTurnos () {
      axios.put(apiUrl + '/user/turnos', { turnos: this.turnos.map(t => ({ id: t.id, grupo: t.grupo })) })
        .then(() => { alert('Turnos guardados.'); this.$bvModal.hide('modal-turnos') })
        .catch(() => alert('No se pudieron guardar los turnos.'))
    },
    openModal (modal, action) {
      switch (modal) {
        case 'save': {
          this.$v.$reset()
          this.form = {
            id: 0,
            user: '',
            password: '',
            nombre: '',
            apellidos: '',
            telefono: '',
            correo: '',
            userType: [],
            state: 1
          }
          break
        }
      }
    },
    closeModal (action) {
      switch (action) {
        case 'save': {
          this.$v.$reset()
          this.$refs['modal-1'].hide()
          this.form = {
            id: 0,
            user: '',
            password: '',
            nombre: '',
            apellidos: '',
            telefono: '',
            correo: '',
            userType: [],
            state: 1
          }
          break
        }
        case 'update': {
          this.$v.$reset()
          this.$refs['modal-2'].hide()
          this.form = {
            id: 0,
            user: '',
            password: '',
            nombre: '',
            apellidos: '',
            telefono: '',
            correo: '',
            userType: [],
            state: 1
          }
          break
        }
      }
    },
    onValidate (action) {
      // El modal de editar solo tiene usuario, contraseña y tipo: nombre/apellidos
      // (vacíos en usuarios antiguos) no deben bloquearlo.
      const campos = action === 'update' ? ['user', 'password', 'userType'] : Object.keys(this.$v.form).filter(k => !k.startsWith('$'))
      campos.forEach(c => this.$v.form[c].$touch())
      if (campos.some(c => this.$v.form[c].$invalid)) {
        this.$bvModal.msgBoxOk('Revise que todos los campos requeridos estén llenos.', { title: 'Campos requeridos', centered: true })
        return
      }
      if (action === 'save') {
        this.onSave()
      } else if (action === 'update') {
        this.onUpdate()
      }
    },
    setData (data) {
      this.form.user = data.user
      this.form.state = data.estado
      this.form.id = data.id
      this.form.userType = data.tipo_usuario
    },
    /* Guardar */
    onSave () {
      const me = this
      // this.$refs["modalSave"].hide();
      axios.post(apiUrl + '/user/create', {
        form: me.form })
        .then((response) => {
          me.$refs.vuetable.refresh()
          me.closeModal('save')
        })
        .catch((error) => {
          // this.errorMessage = error.message;
          console.error('Error!', error)
          alert((error.response && error.response.data && error.response.data.message) || 'Ha ocurrido un error, por favor intente más tarde')
        })
    },
    /* Guardar */
    onUpdate () {
      const me = this
      axios.put(apiUrl + '/user/update', {
        form: me.form })
        .then((response) => {
          me.$refs.vuetable.refresh()
          me.closeModal('update')
        })
        .catch((error) => {
          // this.errorMessage = error.message;
          console.error('Error!', error)
          alert((error.response && error.response.data && error.response.data.message) || 'Ha ocurrido un error, por favor intente más tarde')
        })
    },
    onState () {
      let me = this
      if (this.form.state === 1) {
        axios
          .put(apiUrl + '/user/deactivate', {
            id: this.form.id
          })
          .then((response) => {
            me.$refs.vuetable.refresh()
            me.$refs['modal-3'].hide()
          })
          .catch((error) => {
            // this.errorMessage = error.message;
            console.error('There was an error!', error)
          })
      } else {
        axios
          .put(apiUrl + '/user/activate', {
            id: this.form.id
          })
          .then((response) => {
            me.$refs.vuetable.refresh()
            me.$refs['modal-4'].hide()
          })
          .catch((error) => {
            // this.errorMessage = error.message;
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
          search: this.search,
          columna: this.columna.value
        }
        : {
          criterio: sortOrder[0] ? sortOrder[0].sortField : 'createdAt',
          order: sortOrder[0] ? sortOrder[0].direction : 'desc',
          page: currentPage,
          limit: this.perPage,
          search: this.search,
          columna: this.columna.value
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
    changeTypeSearch (columna) {
      this.columna = columna
    },
    searchingMedicos (search, loading) {
      axios.get(apiUrl + '/medicos/getSearch',
        {
          params: {
            search: search
          }
        }
      ).then((response) => {
        this.medicos = response.data
        loading(false)
      })
    },
    onSearchMedicos (search, loading) {
      if (search.length) {
        loading(true)
        this.searchingMedicos(search, loading)
      }
    }
  }
}
</script>
