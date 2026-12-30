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
    <b-row>
      <b-col md="12">
        <iq-card>
            <template v-slot:headerTitle>
              <h4 class="card-title mt-3">Cortes</h4>
               <div class="iq-search-bar mt-2">
                <b-form action="#" class="searchbox">
                    <b-form-group label="Fecha:">
                      <b-form-input type="date" v-model="selectedDate"></b-form-input>
                      <b-button
                        @click="getReport()"
                        class="mb-2 mt-2 button-spacing"
                        size="sm"
                        variant="dark"
                      >Ver reporte por día</b-button>
                      <b-button
                        @click="verPacientes()"
                        class="mb-2 mt-2 button-spacing"
                        size="sm"
                        variant="primary"
                      >Ver exámenes pagados</b-button>
                    </b-form-group>
                    <b-form action="#" class="searchbox">
                      <b-input id="search" placeholder="Buscar..." @input="(val) => searchChange(val)" />
                      <a class="search-link" href="#"><i class="ri-search-line"></i></a>
                    </b-form>
                </b-form>
              </div>
            </template>
            <template v-slot:headerAction>
          </template>
          <template v-slot:body>
            <cierre-caja area="laboratorio" :fecha="selectedDate" />
            <p v-if="!tablaVisible" class="text-muted mt-2">
              Seleccione una fecha y presione "Ver exámenes pagados" para ver los exámenes pagados ese día.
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
                    @click="setData(props.rowData)"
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
import { mapGetters } from 'vuex'
import CierreCaja from '../../../../components/CierreCaja'
import moment from 'moment'
import { fechaLarga } from '../../../../Utils'
import { notasDelCorte, dibujarNotas } from '../../../../Utils/notasCorte'
import logoLab from '../../../../../src/assets/images/logoLab.jpg'
// Grupos del corte (tipo_paciente lo calcula el backend; ambulatorios cuentan como hospitalizados).
// Orden del corte: externos primero y luego hospital (hospitalizados, emergencias).
const TIPOS_PACIENTE = [['Externo', 'PACIENTES EXTERNOS'], ['Hospitalizado', 'PACIENTES HOSPITALIZADOS'], ['Emergencia', 'EMERGENCIAS']]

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
      detalle: [],
      pdf: new JsPDF(),
      pdfName: '',
      previewURL: '',
      pdfMax: false,
      cierre: null,
      notas: '',
      selectedDate: null,
      medico: '',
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
      apiBase: apiUrl + '/lab_cuentas/list',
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
          name: 'total',
          sortField: 'total',
          title: 'total',
          dataClass: 'list-item-heading'
        },
        {
          name: 'total_pagado',
          sortField: 'total_pagado',
          title: 'Total pagado',
          dataClass: 'list-item-heading'
        },
        {
          name: 'pendiente_de_pago',
          sortField: 'pendiente_de_pago',
          title: 'Pendiente de pago',
          dataClass: 'list-item-heading'
        },
        {
          name: 'fecha_corte',
          sortField: 'fecha_corte',
          title: 'Fecha de corte',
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
      ]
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
    async getDetail (num, data) {
      await axios.get(apiUrl + '/detalle/getByAccount', {
        params: {
          id_lab_cuenta: num
        }
      }).then((response) => {
        this.detalle = response.data
        this.printSale(data, 1)
      })
    },
    // Cierre de caja del día seleccionado (quién hizo el corte y quién lo validó).
    async cierreDelDia () {
      try {
        const { data } = await axios.get(apiUrl + '/cierresCaja/list', { params: { area: 'laboratorio', fecha: this.selectedDate } })
        return data[0] || null
      } catch (e) {
        console.error('Error cargando el cierre de caja:', e)
        return null
      }
    },
    // Escribe en el PDF quién hizo el corte y quién lo validó; devuelve la nueva altura.
    lineasCierre (doc, cierre, x, altura) {
      doc.setFontSize(10).setFont(undefined, 'bold')
      doc.text('Corte realizado por: ' + (cierre ? cierre.created_by : 'Caja sin cerrar'), x, altura)
      const validado = !cierre ? 'Pendiente' : !cierre.validado_por ? 'Pendiente de validación'
        : cierre.validado_por + (cierre.corregido_por ? ' (corregido por ' + cierre.corregido_por + ')' : '')
      doc.text('Validado por: ' + validado, x, altura + 0.5)
      return altura + 1
    },
    async getReport () {
      const [response, cierre, notas] = await Promise.all([
        axios.get(apiUrl + '/detalle/listCortesPerDate', { params: { fecha_corte: this.selectedDate } }),
        this.cierreDelDia(),
        notasDelCorte('laboratorio', this.selectedDate)
      ])
      this.cierre = cierre
      this.notas = notas
      this.detalle = response.data
      this.printSale(response.data, 2)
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
        fecha_corte: this.selectedDate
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
        : data.map(item => {
          const examen = (item.examenes_realizados || [])[0] || {}
          // Valor original = total de la cuenta (suma de los examenes); descuento solo si se
          // aprobo (solicitud_descuento 1). Pagado = sus pagos en caja; sin pagos, original - descuento.
          const original = parseFloat(item.total) || 0
          const descuento = Number(item.solicitud_descuento) === 1 ? (parseFloat(item.descuento) || 0) : 0
          const pagos = item.detalle_pago || []
          const cobrado = pagos.length ? pagos.reduce((a, p) => a + (parseFloat(p.total) || 0), 0) : Math.max(0, original - descuento)
          return {
            paciente: `${item.expediente ? item.expediente.nombres : ''} ${item.expediente ? item.expediente.apellidos : ''}`.trim(),
            tipo: item.tipo_paciente || 'Externo',
            examenes: (item.examenes || []).join(', '),
            cantidadExamenes: (item.examenes || []).length,
            medico: item.medico || examen.referido || '',
            cobro: item.cobrado_por || 'Sin registro',
            factura: item.numero_factura || 'no hay numero de factura registrado',
            original,
            descuento,
            cobrado,
            valorOriginal: 'Q' + original.toFixed(2),
            valorDescuento: 'Q' + descuento.toFixed(2),
            total: 'Q' + cobrado.toFixed(2),
            // fecha_corte se guarda como hora GT sobre UTC: se lee con utc.
            fecha: (item.fecha_corte ? moment.utc(item.fecha_corte) : moment(item.createdAt)).format('DD/MM/YYYY'),
            id: item.id
          }
        })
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
        var imgData = logoLab
        this.pdf.addImage(imgData, 'PNG', 1.5, 0.2, 4.37, 4)
        this.pdf.setFontSize(10).setFont(undefined, 'bold')
        this.pdf.text('Laboratorio Biomédico S.A.', 1.5, 4)
        if (type === 1) {
          this.pdf.text('Detalle de cuenta ' + data.numero + ' - Paciente: ' + data.expediente.nombres + ' ' + data.expediente.apellidos, 7, altura)
          this.pdfName = 'DetalleCuenta' + data.id + '.pdf'
          altura = altura + 0.5
          this.pdf.text('Total: ' + data.total, 7, altura)
          altura = altura + 0.5
          this.pdf.text('Total pagado: ' + data.total_pagado, 7, altura)
          altura = altura + 0.5
          this.pdf.text('Pendiente de pago: ' + data.pendiente_de_pago, 7, altura)
          altura = altura + 0.5
          this.pdf.text('Médico: ' + (data.medico || 'Sin registro'), 7, altura)
          altura = altura + 0.5
          this.pdf.text('Cobró: ' + (data.cobrado_por || 'Sin registro'), 7, altura)
        } else {
          this.pdf.text('Corte de laboratorio del día ' + fechaLarga(this.selectedDate), 7, altura)
          this.pdfName = 'Corte de laboratorio del día ' + this.selectedDate + '.pdf'
        }
        // Encabezado
        altura = altura + 0.5
        this.pdf.text('Fecha de generación: ' + ingreso, 7, altura)
        altura = altura + 0.5
        this.pdf.text('Informe generado por: ', 7, altura)
        this.pdf.setFontSize(10).setFont(undefined, 'normal')
        this.pdf.text(this.currentUser.user, 10.75, altura)
        altura = altura + 0.5
        if (type !== 1) altura = this.lineasCierre(this.pdf, this.cierre, 7, altura)
        // Tabla
        if (type === 1) {
          autoTable(this.pdf, {
            columns: [{ header: 'Descripción', dataKey: 'Descripcion' }, { header: 'Costo', dataKey: 'costo' }, { header: 'Fecha', dataKey: 'createdAt' }],
            body: this.detalle,
            margin: { top: 5, bottom: 2.5 },
            headStyles: {
              fillColor: [21, 21, 21],
              textColor: [225, 225, 225],
              fontStyle: 'bold'
            }
          })
        } else {
          const suma = (k) => this.arrayDetalles.reduce((a, i) => a + i[k], 0)
          // Mismo orden que el corte del hospital.
          autoTable(this.pdf, {
            columns: [
              { header: 'Nombre del paciente', dataKey: 'paciente' },
              { header: 'Médico tratante', dataKey: 'medico' },
              { header: 'Cobró', dataKey: 'cobro' },
              { header: 'Factura', dataKey: 'factura' },
              { header: 'Valor original', dataKey: 'valorOriginal' },
              { header: 'Descuento', dataKey: 'valorDescuento' },
              { header: 'Pagado', dataKey: 'total' },
              { header: 'Fecha', dataKey: 'fecha' }
            ],
            // Separado por tipo de paciente, cada grupo con su subtotal.
            body: [...TIPOS_PACIENTE, []].flatMap(([tipo, titulo]) => {
              if (!tipo) return [{ subtotal: true, paciente: { content: 'TOTAL LABORATORIO', colSpan: 4 }, valorOriginal: 'Q' + suma('original').toFixed(2), valorDescuento: 'Q' + suma('descuento').toFixed(2), total: 'Q' + suma('cobrado').toFixed(2) }]
              const filas = this.arrayDetalles.filter(i => i.tipo === tipo)
              if (!filas.length) return []
              const sub = (k) => filas.reduce((a, i) => a + i[k], 0)
              const negrita = { fontStyle: 'bold', fillColor: [230, 230, 230] }
              return [
                { paciente: { content: `${titulo} (${filas.length})`, colSpan: 8, styles: negrita } },
                ...filas,
                { subtotal: true, paciente: { content: 'Subtotal ' + titulo.toLowerCase(), colSpan: 4 }, valorOriginal: 'Q' + sub('original').toFixed(2), valorDescuento: 'Q' + sub('descuento').toFixed(2), total: 'Q' + sub('cobrado').toFixed(2) }
              ]
            }),
            margin: { top: 5, bottom: 2.5, left: 1.5, right: 1.5 },
            styles: { fontSize: 8 },
            didParseCell: (d) => { if (d.section === 'body' && d.row.raw.subtotal) d.cell.styles.fontStyle = 'bold' },
            headStyles: {
              fillColor: [21, 21, 21],
              textColor: [225, 225, 225],
              fontStyle: 'bold'
            }
          })
          // Resumen por tipo de paciente.
          autoTable(this.pdf, {
            columns: [{ header: 'Tipo de paciente', dataKey: 'tipo' }, { header: 'Pacientes', dataKey: 'pacientes' }, { header: 'Exámenes', dataKey: 'examenes' }, { header: 'Pagado', dataKey: 'pagado' }],
            // Externos y su subtotal; hospitalizados, emergencias y subtotal hospital; gran total.
            body: (() => {
              const fila = (titulo, tipos) => {
                const filas = this.arrayDetalles.filter(i => tipos.includes(i.tipo))
                return { tipo: titulo, pacientes: filas.length, examenes: filas.reduce((a, i) => a + i.cantidadExamenes, 0), pagado: 'Q' + filas.reduce((a, i) => a + i.cobrado, 0).toFixed(2) }
              }
              return [
                fila('PACIENTES EXTERNOS', ['Externo']),
                { ...fila('SUBTOTAL PACIENTES EXTERNOS', ['Externo']), _negrita: true },
                fila('PACIENTES HOSPITALIZADOS', ['Hospitalizado']),
                fila('EMERGENCIAS', ['Emergencia']),
                { ...fila('SUBTOTAL HOSPITAL (hospitalizados + emergencias)', ['Hospitalizado', 'Emergencia']), _negrita: true },
                { ...fila('GRAN TOTAL', TIPOS_PACIENTE.map(t => t[0])), _negrita: true }
              ]
            })(),
            didParseCell: (d) => { if (d.section === 'body' && d.row.raw._negrita) d.cell.styles.fontStyle = 'bold' },
            startY: this.pdf.lastAutoTable.finalY + 0.6,
            margin: { top: 5, bottom: 2.5, left: 1.5 },
            tableWidth: 12,
            theme: 'grid',
            styles: { fontSize: 10 },
            headStyles: { fillColor: [21, 21, 21], textColor: [225, 225, 225], fontStyle: 'bold' }
          })
          // Total del corte y desglose por metodo de pago.
          const campos = ['efectivo', 'tarjeta', 'recargoTarjeta', 'deposito', 'cheque', 'seguro', 'transferencia']
          const etiquetas = ['Efectivo', 'Tarjeta', 'Recargo tarjeta', 'Depósito', 'Cheque', 'Seguro', 'Transferencia']
          const metodos = {}
          campos.forEach(c => { metodos[c] = 0 })
          data.forEach(item => (item.detalle_pago || []).forEach(p => campos.forEach(c => { metodos[c] += parseFloat(p[c]) || 0 })))
          const totalMetodos = campos.reduce((a, c) => a + metodos[c], 0)
          let y = this.pdf.lastAutoTable.finalY + 1
          // El total va pegado al resumen; antes saltaba a otra hoja junto con los metodos de pago.
          if (y > this.pdf.internal.pageSize.getHeight() - 1.5) { this.pdf.addPage(); y = 1.5 }
          // Igual que "Total hospital" en el corte de caja.
          this.pdf.setFontSize(11).setFont(undefined, 'bold')
          this.pdf.text('Total laboratorio: Q.' + suma('cobrado').toFixed(2), 1.5, y)
          y += 0.5
          if (suma('descuento') > 0) {
            this.pdf.text('Total descuentos: Q.' + suma('descuento').toFixed(2) + ' (valor original Q.' + suma('original').toFixed(2) + ')', 1.5, y)
            y += 0.5
          }
          autoTable(this.pdf, {
            columns: [{ header: 'Método de pago (laboratorio)', dataKey: 'metodo' }, { header: 'Monto', dataKey: 'monto' }],
            body: campos.map((c, i) => ({ metodo: etiquetas[i], monto: 'Q' + metodos[c].toFixed(2) }))
              .concat([{ metodo: 'Total métodos de pago', monto: 'Q' + totalMetodos.toFixed(2) }]),
            startY: y,
            pageBreak: 'avoid',
            margin: { top: 1.5, bottom: 1, left: 1.5 },
            tableWidth: 10,
            theme: 'grid',
            styles: { fontSize: 9, cellPadding: 0.12 },
            headStyles: { fillColor: [21, 21, 21], textColor: [225, 225, 225], fontStyle: 'bold' },
            didParseCell: (d) => { if (d.row.index === campos.length) d.cell.styles.fontStyle = 'bold' }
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
    }
  }
}
</script>
<style>
/* Vista previa del corte a pantalla completa (boton Maximizar). */
.modal-pdf-max { max-width: 98vw; margin: 1vh auto; }
</style>
