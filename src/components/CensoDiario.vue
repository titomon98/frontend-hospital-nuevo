<template>
  <div>
    <b-alert :show="!!error" variant="danger" dismissible @dismissed="error = ''">{{ error }}</b-alert>
    <b-row>
      <b-col md="4">
        <b-form-group label="Día:">
          <b-form-input type="date" v-model="dia"></b-form-input>
        </b-form-group>
      </b-col>
      <b-col md="8" class="d-flex align-items-end mb-3">
        <b-button variant="primary" class="mr-2" :disabled="!dia || cargando" @click="cargar">Ver censo</b-button>
        <b-button variant="success" class="mr-2" :disabled="!censo" @click="pdf">PDF</b-button>
        <b-button variant="info" :disabled="!censo" @click="excel">Excel</b-button>
      </b-col>
    </b-row>
    <div v-if="cargando" class="text-center my-3"><b-spinner small></b-spinner> Cargando...</div>
    <template v-else-if="censo">
      <h6>{{ censo.fechaTitulo }}</h6>
      <p class="mb-2">
        <b-badge variant="primary" class="mr-2">Ingresados: {{ censo.resumen.ingresados }}</b-badge>
        <b-badge variant="warning" class="mr-2">Egresados: {{ censo.resumen.egresados }}</b-badge>
        <b-badge variant="success" class="mr-2">En el hospital al cierre: {{ censo.resumen.enHospital }}</b-badge>
        <b-badge variant="dark">Total del día: {{ censo.resumen.total }}</b-badge>
      </p>
      <b-table small bordered responsive :items="censo.data" :fields="campos" show-empty empty-text="No hubo pacientes ese día" />
    </template>
  </div>
</template>

<script>
import axios from 'axios'
import JsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import { apiUrl } from '../config/constant'

// Censo diario de hospitalizados, sin emergencias: quién ingresó, quién egresó y quién sigue en el hospital.
const COLUMNAS = [
  ['no', 'No.'], ['paciente', 'Paciente'], ['area', 'Área'], ['cuarto', 'Habitación'], ['edad', 'Edad'],
  ['medico', 'Médico tratante'], ['ingreso', 'Ingreso'], ['egreso', 'Egreso'], ['situacion', 'Situación']
]
// En el PDF, como el censo de papel.
const COLUMNAS_PDF = [
  ['no', 'No.'], ['paciente', 'Nombre paciente'], ['cuarto', 'No. cuarto'], ['edad', 'Edad'],
  ['medico', 'Médico tratante'], ['ingreso', 'Fecha ingreso'], ['egreso', 'Fecha egreso']
]

export default {
  name: 'CensoDiario',
  data () {
    return {
      dia: new Date(Date.now() - 6 * 3600 * 1000).toISOString().slice(0, 10), // hoy en GT
      censo: null,
      cargando: false,
      error: '',
      campos: COLUMNAS.map(([key, label]) => ({ key, label }))
    }
  },
  methods: {
    async cargar () {
      this.cargando = true
      this.error = ''
      try {
        const { data } = await axios.get(apiUrl + '/reporte/gerencia/censo', { params: { dia: this.dia } })
        this.censo = data
      } catch (e) {
        this.censo = null
        this.error = (e.response && e.response.data && e.response.data.msg) || 'No se pudo cargar el censo'
      } finally {
        this.cargando = false
      }
    },
    resumenTexto () {
      const r = this.censo.resumen
      return `Ingresados: ${r.ingresados}    Egresados: ${r.egresados}    En el hospital al cierre: ${r.enHospital}    Total del día: ${r.total}`
    },
    // Media hoja carta vertical, dos copias por hoja para cortar. Si los pacientes no caben
    // en la mitad, sale una copia por hoja completa.
    pdf () {
      const MITAD = 139.7
      const doc = new JsPDF({ orientation: 'portrait', format: 'letter' })
      const copia = (y) => {
        const centro = doc.internal.pageSize.getWidth() / 2
        doc.setFontSize(11).setFont(undefined, 'bold')
        doc.text('HOSPITAL DE ESPECIALIDADES DE OCCIDENTE S.A.', centro, y + 12, { align: 'center' })
        doc.setFontSize(10)
        doc.text('CENSO DE PACIENTES DEL ' + this.censo.fechaTitulo, centro, y + 17, { align: 'center' })
        doc.setFontSize(8).setFont(undefined, 'normal')
        doc.text(this.resumenTexto(), 14, y + 23)
        autoTable(doc, {
          startY: y + 25,
          head: [COLUMNAS_PDF.map(c => c[1])],
          body: this.censo.data.length
            ? this.censo.data.map(d => COLUMNAS_PDF.map(([k]) => d[k]))
            : [[{ content: 'No hubo pacientes ese día', colSpan: COLUMNAS_PDF.length, styles: { halign: 'center' } }]],
          theme: 'grid',
          margin: { left: 14, right: 14, bottom: 10 },
          styles: { fontSize: 8, cellPadding: 1, textColor: 20, lineColor: 60, lineWidth: 0.2 },
          headStyles: { fillColor: [230, 230, 230], textColor: 20 }
        })
        let firma = doc.lastAutoTable.finalY + 13
        if (firma + 5 > doc.internal.pageSize.getHeight() - 5) { doc.addPage(); firma = 25 }
        doc.setFontSize(9)
        doc.text('(f) _______________________________', centro, firma, { align: 'center' })
        doc.text('Enfermera que extiende', centro, firma + 4.5, { align: 'center' })
        return firma + 4.5
      }
      if (copia(0) < MITAD - 4 && doc.internal.getNumberOfPages() === 1) {
        doc.setLineDashPattern([2, 2], 0).setDrawColor(150).line(8, MITAD, 208, MITAD).setLineDashPattern([], 0)
        copia(MITAD)
      }
      doc.save(`Censo_${this.dia}.pdf`)
    },
    excel () {
      const filas = [
        ['CENSO DE PACIENTES DEL ' + this.censo.fechaTitulo],
        [this.resumenTexto()],
        [],
        COLUMNAS.map(c => c[1]),
        ...this.censo.data.map(d => COLUMNAS.map(([k]) => d[k]))
      ]
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(filas), 'Censo')
      XLSX.writeFile(wb, `Censo_${this.dia}.xlsx`)
    }
  }
}
</script>
