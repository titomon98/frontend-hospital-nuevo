<template>
  <b-container fluid>
    <b-alert :variant="alertVariant" :show="alertCountDown" dismissible fade @dismissed="alertCountDown = 0" class="bg-white">
      <div class="iq-alert-text">{{ alertText }}</div>
    </b-alert>
    <b-modal id="modal-2-account" ref="modal-2-account" :title-html="tituloModal" size="xl" @hidden="limpiar">
      <b-alert :show="!!error" dismissible @dismissed="error = ''" class="text-white bg-danger">
        <div class="iq-alert-text">{{ error }}</div>
      </b-alert>
      <div v-if="cargando" class="text-center my-3"><b-spinner small></b-spinner> Cargando...</div>
      <template v-else>
        <h6>{{ factura ? 'Verificar factura' : 'Generar factura' }}</h6>
        <b-table small hover :items="cuenta ? [cuenta] : []" :fields="fieldsAccounts"></b-table>
        <p v-if="cuenta" class="mb-1"><strong>Médico:</strong> {{ medicoCuenta || 'Sin registro' }}</p>
        <p v-if="cuenta" class="mb-1"><strong>Fecha y hora de cobro:</strong> {{ fechaHoraGT(cuenta.fecha_cobro) }}</p>
        <!-- Solo Gerencia/Administración: mover el cobro a otro corte (hora de Guatemala). -->
        <b-form v-if="cuenta && puedeCambiarCobro && !ventaLibre" inline class="mb-2" @submit.prevent="cambiarFechaCobro()">
          <b-form-input v-model="cobro.fecha" type="date" size="sm" class="mr-2 mb-1"></b-form-input>
          <b-form-input v-model="cobro.hora" type="time" size="sm" class="mr-2 mb-1"></b-form-input>
          <b-button type="submit" size="sm" variant="warning" class="mb-1" :disabled="guardando || !cobro.fecha || !cobro.hora">Cambiar fecha de cobro</b-button>
        </b-form>
        <template v-if="laboratorio && cuenta">
          <p class="mb-1"><strong>Cobró:</strong> {{ cuenta.cobrado_por || 'Sin registro' }}</p>
          <h6 class="mt-2">Exámenes de la factura ({{ cuenta.cantidad_examenes || 0 }})</h6>
          <b-table small bordered :items="cuenta.examenes_detalle || []" :fields="fieldsExamenes" show-empty empty-text="Sin exámenes">
            <template #cell(nombre)="row">
              {{ row.item.nombre }} <b-badge v-if="row.item.externo" variant="info">Externo</b-badge>
            </template>
          </b-table>
        </template>
        <b-row>
          <b-col md="6">
            <b-form-group label="Nombre de factura">
              <b-input v-model="form.nombre" :disabled="bloqueado('nombre')" @input="form.nombre = $event.toUpperCase()" />
            </b-form-group>
          </b-col>
          <b-col md="6">
            <b-form-group label="NIT">
              <b-input v-model="form.nit" :disabled="bloqueado('nit')" @input="form.nit = $event.toUpperCase()" />
            </b-form-group>
          </b-col>
          <b-col md="6">
            <b-form-group label="Número">
              <b-input v-model="form.numero" :disabled="bloqueado('numero')" />
            </b-form-group>
          </b-col>
          <b-col md="6">
            <b-form-group label="Referencia">
              <b-input v-model="form.referencia" :disabled="bloqueado('referencia_factura')" />
            </b-form-group>
          </b-col>
        </b-row>
        <b-form-group v-if="!imagenGuardada" label="Archivo de la factura (imagen o PDF, máximo 5MB)">
          <b-form-file v-model="archivo" accept="image/*,application/pdf" placeholder="Subir un archivo..." drop-placeholder="Suelta el archivo aquí..."></b-form-file>
        </b-form-group>
        <div v-if="imagenVista" class="text-center">
          <iframe :src="imagenVista" width="100%" height="600px"></iframe>
          <b-button variant="primary" @click="descargar">Descargar factura</b-button>
        </div>
      </template>
      <template #modal-footer>
        <b-button v-if="!factura" variant="primary" :disabled="guardando || cargando" @click="guardar">Guardar factura</b-button>
        <b-button v-if="factura && hayEditable" variant="primary" :disabled="guardando" @click="guardar">Guardar cambios</b-button>
        <b-button v-if="factura" variant="warning" :disabled="guardando" @click="cancelarFactura">Cancelar factura</b-button>
        <b-button variant="danger" @click="$bvModal.hide('modal-2-account')">Cerrar</b-button>
      </template>
    </b-modal>
    <b-row>
      <b-col md="12">
        <iq-card>
          <template v-slot:headerTitle>
            <h4 class="card-title mt-3">Mostrar facturas</h4>
            <div class="iq-search-bar mt-2">
              <b-form action="#" class="searchbox" @submit.prevent>
                <b-input id="search" :placeholder="laboratorio ? 'Buscar por nombre, número de cuenta o número de factura...' : 'Buscar por nombre o número de cuenta...'" debounce="400" @update="searchChange" />
                <a class="search-link" href="#"><i class="ri-search-line"></i></a>
              </b-form>
            </div>
          </template>
          <template v-slot:body>
            <!-- Hospital: cuentas de pacientes o ventas libres cobradas. -->
            <b-nav v-if="!laboratorio" tabs class="mb-3">
              <b-nav-item :active="!ventaLibre" @click="cambiarTipo(false)">Cuentas</b-nav-item>
              <b-nav-item :active="ventaLibre" @click="cambiarTipo(true)">Venta libre</b-nav-item>
            </b-nav>
            <datatable-heading :changePageSize="changePageSizes" :searchChange="searchChange" :from="from" :to="to" :total="total" :perPage="perPage"></datatable-heading>
            <vuetable
              ref="vuetable"
              :key="ventaLibre ? 'venta-libre' : 'cuentas'"
              class="table-divided order-with-arrow"
              :api-url="apiBase"
              :query-params="makeQueryParams"
              :per-page="perPage"
              :reactive-api-url="true"
              :fields="ventaLibre ? fieldsVentaLibre : fields"
              pagination-path
              @vuetable:pagination-data="onPaginationData"
            >
              <template slot="actions" slot-scope="props">
                <b-button class="mb-2" size="sm" variant="dark" @click="abrir(props.rowData)">Mostrar factura</b-button>
              </template>
              <template slot="examenes" slot-scope="props">
                <strong>{{ props.rowData.cantidad_examenes || 0 }}</strong>
                <div class="small text-muted">{{ (props.rowData.examenes || []).join(', ') }}</div>
              </template>
              <template slot="factura" slot-scope="props">
                <b-badge v-if="facturaDe(props.rowData.id)" variant="success">No. {{ facturaDe(props.rowData.id).numero }}</b-badge>
                <b-badge v-else variant="light">Sin factura</b-badge>
              </template>
            </vuetable>
            <vuetable-pagination-bootstrap ref="pagination" @vuetable-pagination:change-page="onChangePage" />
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
import axios from 'axios'
import { apiUrl } from '../../../config/constant'
import { mapGetters } from 'vuex'

// Fecha UTC -> 'dd/mm/aaaa hh:mm a. m.' en hora de Guatemala (GMT-6).
const fechaHoraGT = (v) => v ? new Date(v).toLocaleString('es-GT', { timeZone: 'America/Guatemala', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }) : 'Sin registro'

const MAX_ARCHIVO = 5 * 1024 * 1024
const formVacio = () => ({ nombre: '', nit: '', numero: '', referencia: '' })

// Facturas de cuentas cerradas. laboratorio: cuentas del laboratorio (lab_cuentas) en vez de las del hospital.
export default {
  name: 'Facturacion',
  components: {
    vuetable: Vuetable,
    'vuetable-pagination-bootstrap': VuetablePaginationBootstrap,
    'datatable-heading': DatatableHeading
  },
  props: { laboratorio: { type: Boolean, default: false } },
  data () {
    return {
      cobro: { fecha: '', hora: '' },
      from: 0,
      to: 0,
      total: 0,
      perPage: 5,
      search: '',
      alertSecs: 5,
      alertCountDown: 0,
      alertText: '',
      alertVariant: '',
      error: '',
      cargando: false,
      guardando: false,
      factsList: [],
      cuenta: null,
      factura: null,
      pacienteActual: '',
      form: formVacio(),
      archivo: null,
      imagenNueva: '',
      ventaLibre: false,
      fieldsVentaLibre: [
        { name: '__slot:actions', title: 'Acciones', dataClass: 'text-muted' },
        { name: 'id', title: 'No. venta', dataClass: 'list-item-heading', callback: id => `VL-${id}` },
        { name: 'comprador', title: 'Comprador', dataClass: 'list-item-heading' },
        { name: 'tipo_comprador', title: 'Tipo', dataClass: 'list-item-heading' },
        { name: 'total', title: 'Total', dataClass: 'list-item-heading' },
        { name: 'fecha_cobro', title: 'Fecha de cobro', dataClass: 'list-item-heading', callback: fechaHoraGT },
        { name: '__slot:factura', title: 'Factura', dataClass: 'list-item-heading' }
      ],
      fields: [
        { name: '__slot:actions', title: 'Acciones', dataClass: 'text-muted' },
        { name: 'expediente.nombres', sortField: 'expediente.nombres', title: 'Nombres', dataClass: 'list-item-heading' },
        { name: 'expediente.apellidos', sortField: 'expediente.apellidos', title: 'Apellidos', dataClass: 'list-item-heading' },
        { name: 'numero', sortField: 'numero', title: 'Número de cuenta', dataClass: 'list-item-heading' },
        // Las cuentas del laboratorio no llevan motivo.
        ...(this.laboratorio ? [] : [{ name: 'motivo', sortField: 'motivo', title: 'Motivo', dataClass: 'list-item-heading' }]),
        { name: 'total', sortField: 'total', title: 'Total', dataClass: 'list-item-heading' },
        // Laboratorio: exámenes de la cuenta y quién la cobró (historial por factura).
        ...(this.laboratorio ? [
          { name: '__slot:examenes', title: 'Exámenes', dataClass: 'list-item-heading' },
          { name: 'cobrado_por', title: 'Cobró', dataClass: 'list-item-heading' },
          { name: 'fecha_cobro', title: 'Fecha de cobro', dataClass: 'list-item-heading', callback: fechaHoraGT }
        ] : []),
        { name: '__slot:factura', title: 'Factura', dataClass: 'list-item-heading' }
      ],
      fieldsAccounts: [
        { key: 'numero', label: 'Número' },
        ...(this.laboratorio ? [] : [{ key: 'motivo', label: 'Motivo' }]),
        { key: 'total_pagado', label: 'Total pagado' },
        { key: 'total', label: 'Total' }
      ],
      fieldsExamenes: [
        { key: 'nombre', label: 'Examen' },
        { key: 'total', label: 'Precio', formatter: v => 'Q' + (parseFloat(v) || 0).toFixed(2) }
      ]
    }
  },
  computed: {
    ...mapGetters(['currentUser']),
    // Nombre del paciente en negrita (escapado: se usa con title-html).
    tituloModal () {
      const e = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
      const base = this.factura ? 'Factura' : 'Guardar Factura'
      return this.pacienteActual ? `${base} - <strong>${e(this.pacienteActual)}</strong>` : base
    },
    // Laboratorio: el del examen; hospital: el médico tratante del expediente.
    medicoCuenta () {
      const c = this.cuenta || {}
      return this.laboratorio ? c.medico : ((c.expediente || {}).medico || {}).nombre
    },
    // Gerencia/Administración del área pueden cambiar la fecha y hora de cobro.
    puedeCambiarCobro () {
      return (this.laboratorio ? [2, 4] : [1, 3]).includes(this.currentUser && this.currentUser.user_type)
    },
    campoCuenta () {
      return this.laboratorio ? 'id_cuenta_laboratorio' : this.ventaLibre ? 'id_venta_libre' : 'id_cuenta_hospital'
    },
    apiBase () {
      return apiUrl + (this.laboratorio ? '/lab_cuentas/payList' : this.ventaLibre ? '/venta_libre/list' : '/cuentas/payList')
    },
    imagenGuardada () {
      const img = this.factura && this.factura.imagen
      return img && img.trim() ? img : ''
    },
    imagenVista () {
      return this.imagenGuardada || this.imagenNueva
    },
    // En una factura ya guardada solo se completa lo que quedó vacío.
    hayEditable () {
      return ['nombre', 'nit', 'numero', 'referencia_factura'].some(c => !this.bloqueado(c)) || !this.imagenGuardada
    }
  },
  watch: {
    archivo (file) {
      this.imagenNueva = ''
      if (!file) return
      if (file.size > MAX_ARCHIVO) {
        this.error = 'El tamaño máximo del archivo es de 5MB'
        this.archivo = null
        return
      }
      const reader = new FileReader()
      reader.onload = (e) => { this.imagenNueva = e.target.result }
      reader.readAsDataURL(file)
    }
  },
  mounted () {
    xray.index()
    this.getFacts()
  },
  methods: {
    fechaHoraGT,
    facturaDe (idCuenta) {
      return this.factsList.find(f => f[this.campoCuenta] === idCuenta && f.estado === 1)
    },
    // Lo ya guardado queda bloqueado, salvo para Gerencia/Administración/Contabilidad
    // del área, que pueden corregir la factura aunque el corte ya esté cerrado.
    bloqueado (campo) {
      if ((this.laboratorio ? [2, 4, 6] : [1, 3, 5]).includes(this.currentUser && this.currentUser.user_type)) return false
      return !!(this.factura && this.factura[campo] && String(this.factura[campo]).trim())
    },
    limpiar () {
      this.cuenta = null
      this.factura = null
      this.form = formVacio()
      this.archivo = null
      this.imagenNueva = ''
      this.error = ''
    },
    mensajeError (e) {
      return (e.response && e.response.data && e.response.data.msg) || 'Ha ocurrido un error, por favor intente más tarde'
    },
    async abrir (row) {
      this.limpiar()
      const exp = row.expediente || {}
      this.pacienteActual = this.ventaLibre ? row.comprador : `${exp.nombres || ''} ${exp.apellidos || ''}`.trim()
      this.cuenta = this.ventaLibre ? { ...row, numero: `VL-${row.id}`, total_pagado: row.total } : row
      // Fecha de cobro (UTC) en hora de Guatemala para editarla.
      const gt = row.fecha_cobro ? new Date(new Date(row.fecha_cobro).getTime() - 6 * 3600 * 1000).toISOString() : ''
      this.cobro = { fecha: gt.slice(0, 10), hora: gt.slice(11, 16) }
      this.cargando = true
      this.$bvModal.show('modal-2-account')
      try {
        const { data } = await axios.get(apiUrl + '/facturas/get', { params: { [this.campoCuenta]: row.id } })
        this.factura = data || null
        const f = this.factura
        // Nombre y NIT: los de la factura; si no hay (o quedaron vacíos), los ya ingresados
        // en los exámenes (laboratorio) o en el ingreso (expediente). Si no hay, se piden.
        const dato = (factura, ...otros) => String([factura, ...otros].find(v => v && String(v).trim()) || '').trim().toUpperCase()
        this.form = {
          nombre: dato(f && f.nombre, row.nombre_factura, exp.nombre_factura, this.ventaLibre && row.comprador),
          nit: dato(f && f.nit, row.nit_factura, exp.nit_factura),
          numero: (f && f.numero) || '',
          referencia: (f && f.referencia_factura) || ''
        }
      } catch (e) {
        this.error = this.mensajeError(e)
      } finally {
        this.cargando = false
      }
    },
    cuerpo () {
      return {
        id_cuenta_hospital: this.laboratorio || this.ventaLibre ? 0 : this.cuenta.id,
        id_cuenta_laboratoio: this.laboratorio ? this.cuenta.id : 0,
        id_venta_libre: this.ventaLibre ? this.cuenta.id : 0,
        nombre: this.form.nombre,
        nit: this.form.nit,
        numero: this.form.numero,
        referencia_factura: this.form.referencia,
        imagen: this.imagenNueva || null
      }
    },
    async guardar () {
      const faltan = [['nombre', 'nombre'], ['nit', 'NIT'], ['numero', 'número']].filter(([c]) => !String(this.form[c] || '').trim()).map(([, t]) => t)
      if (faltan.length) {
        this.error = `Ingrese ${faltan.join(', ')} de la factura`
        return
      }
      this.guardando = true
      try {
        if (this.factura) {
          await axios.post(apiUrl + '/facturas/update', this.cuerpo())
        } else {
          await axios.post(apiUrl + '/facturas/create', { ...this.cuerpo(), total: this.cuenta.total_pagado, id_usuario: this.cuenta.id_expediente })
        }
        this.terminar(this.factura ? 'Se han guardado los cambios de la factura' : 'Se ha guardado la factura exitosamente')
      } catch (e) {
        this.error = this.mensajeError(e)
      } finally {
        this.guardando = false
      }
    },
    async cancelarFactura () {
      const ok = await this.$bvModal.msgBoxConfirm(`¿Cancelar la factura No. ${this.factura.numero} de ${this.pacienteActual}? Esta acción no se puede deshacer.`, {
        title: 'Cancelar factura', okTitle: 'Sí, cancelar', cancelTitle: 'No', okVariant: 'danger', centered: true
      })
      if (!ok) return
      this.guardando = true
      try {
        await axios.post(apiUrl + '/facturas/deactivate', this.cuerpo())
        this.terminar('Se ha cancelado la factura exitosamente')
      } catch (e) {
        this.error = this.mensajeError(e)
      } finally {
        this.guardando = false
      }
    },
    async cambiarFechaCobro () {
      const ok = await this.$bvModal.msgBoxConfirm(`¿Cambiar la fecha de cobro de ${this.pacienteActual} al ${this.cobro.fecha.split('-').reverse().join('/')} ${this.cobro.hora}? Si el corte de origen o de destino ya estaba cerrado, su cierre se eliminará para hacerlo de nuevo.`, {
        title: 'Cambiar fecha de cobro', okTitle: 'Sí, cambiar', cancelTitle: 'No', okVariant: 'warning', centered: true
      })
      if (!ok) return
      this.guardando = true
      try {
        const { data } = await axios.put(apiUrl + '/cierresCaja/fechaCobro', {
          area: this.laboratorio ? 'laboratorio' : 'hospital',
          id_cuenta: this.cuenta.id,
          fecha: this.cobro.fecha,
          hora: this.cobro.hora
        })
        const dia = d => d.split('-').reverse().join('/')
        const borrados = data.cierres_eliminados.length ? ` Se eliminó el cierre de: ${data.cierres_eliminados.map(dia).join(', ')}.` : ''
        this.terminar(`Fecha de cobro actualizada: entra en el corte del ${dia(data.dia_corte)}.${borrados}`)
      } catch (e) {
        this.error = this.mensajeError(e)
      } finally {
        this.guardando = false
      }
    },
    terminar (texto) {
      this.alertVariant = 'info'
      this.alertText = texto
      this.alertCountDown = this.alertSecs
      this.$bvModal.hide('modal-2-account')
      this.getFacts()
      this.$refs.vuetable.refresh()
    },
    async getFacts () {
      try {
        const { data } = await axios.get(apiUrl + '/facturas/getList')
        this.factsList = data
      } catch (e) {
        console.error(e)
      }
    },
    descargar () {
      const a = document.createElement('a')
      a.href = this.imagenVista
      a.download = `factura-${this.form.numero || 'sin-numero'}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    },
    makeQueryParams (sortOrder, currentPage) {
      return {
        criterio: sortOrder[0] ? sortOrder[0].sortField : 'createdAt',
        order: sortOrder[0] ? sortOrder[0].direction : 'desc',
        page: currentPage,
        limit: this.perPage,
        search: this.search,
        ...(this.ventaLibre ? { estado: 2 } : {}) // solo ventas libres cobradas
      }
    },
    cambiarTipo (ventaLibre) {
      this.ventaLibre = ventaLibre
    },
    changePageSizes (perPage) {
      this.perPage = perPage
      this.$refs.vuetable.refresh()
    },
    searchChange (val) {
      this.search = String(val || '').toLowerCase()
      this.$refs.vuetable.refresh()
    },
    onPaginationData (paginationData) {
      this.from = paginationData.from
      this.to = paginationData.to
      this.total = paginationData.total
      this.$refs.pagination.setPaginationData(paginationData)
    },
    onChangePage (page) {
      this.$refs.vuetable.changePage(page)
    }
  }
}
</script>
