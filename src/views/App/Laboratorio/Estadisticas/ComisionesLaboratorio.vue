<template>
  <b-container fluid>
    <b-row>
      <b-col sm="12">
        <iq-card>
          <template v-slot:body>
            <h4 class="card-title">COMISIONES A LABORATORIO</h4>
            <p>Exámenes enviados a laboratorios externos y ya cobrados al paciente (por fecha de cobro). Uso interno: no se muestra al paciente.</p>
            <b-row>
              <b-col md="3">
                <b-form-group label="Desde:"><b-form-input type="date" v-model="fechaInicio" /></b-form-group>
              </b-col>
              <b-col md="3">
                <b-form-group label="Hasta:"><b-form-input type="date" v-model="fechaFin" /></b-form-group>
              </b-col>
              <b-col md="6">
                <b-form-group label="Laboratorios (sin selección = todos):">
                  <b-form-checkbox-group v-model="seleccion" :options="laboratorios" value-field="id" text-field="texto" />
                </b-form-group>
              </b-col>
            </b-row>
            <b-button variant="primary" class="mr-2" @click="generar">Generar</b-button>
            <b-button variant="danger" :disabled="!resumen.length" @click="pdf">Descargar PDF</b-button>

            <template v-if="resumen.length">
              <h5 class="mt-4">Resumen por laboratorio</h5>
              <b-table :items="resumen" :fields="camposResumen" small bordered responsive foot-clone>
                <template #foot(laboratorio)>TOTAL</template>
                <template #foot(porcentaje_actual)>&nbsp;</template>
                <template #foot(examenes)>{{ suma('examenes') }}</template>
                <template #foot(cobrado)>Q{{ suma('cobrado').toFixed(2) }}</template>
                <template #foot(laboratorio_externo)>Q{{ suma('laboratorio_externo').toFixed(2) }}</template>
                <template #foot(comision)>Q{{ suma('comision').toFixed(2) }}</template>
              </b-table>
              <h5 class="mt-4">Detalle</h5>
              <b-table :items="detalle" :fields="camposDetalle" small striped responsive />
            </template>
          </template>
        </iq-card>
      </b-col>
    </b-row>
  </b-container>
</template>

<script>
import axios from 'axios'
import moment from 'moment'
import JsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { apiUrl } from '../../../../config/constant'

const quetzales = v => 'Q' + (Number(v) || 0).toFixed(2)

export default {
  name: 'ComisionesLaboratorio',
  data () {
    return {
      fechaInicio: moment().startOf('month').format('YYYY-MM-DD'),
      fechaFin: moment().format('YYYY-MM-DD'),
      laboratorios: [],
      seleccion: [],
      resumen: [],
      detalle: [],
      camposResumen: [
        { key: 'laboratorio', label: 'Laboratorio' },
        { key: 'porcentaje_actual', label: 'Comisión (%)' },
        { key: 'examenes', label: 'Exámenes' },
        { key: 'cobrado', label: 'Cobrado al paciente', formatter: quetzales },
        { key: 'laboratorio_externo', label: 'Para el laboratorio externo', formatter: quetzales },
        { key: 'comision', label: 'Comisión hospital', formatter: quetzales }
      ],
      camposDetalle: [
        { key: 'fecha_cobro', label: 'Fecha de cobro' },
        { key: 'laboratorio', label: 'Laboratorio' },
        { key: 'examen', label: 'Examen' },
        { key: 'paciente', label: 'Paciente' },
        { key: 'porcentaje', label: '%' },
        { key: 'cobrado', label: 'Cobrado', formatter: quetzales },
        { key: 'laboratorio_externo', label: 'Lab. externo', formatter: quetzales },
        { key: 'comision', label: 'Comisión', formatter: quetzales }
      ]
    }
  },
  async mounted () {
    try {
      const { data } = await axios.get(apiUrl + '/tipos_examenes/get')
      this.laboratorios = data.filter(t => parseFloat(t.comision) > 0)
        .map(t => ({ id: t.id, texto: `${t.nombre} (${parseFloat(t.comision)}%)` }))
    } catch (e) {
      console.error(e)
    }
  },
  methods: {
    suma (k) {
      return this.resumen.reduce((a, r) => a + (Number(r[k]) || 0), 0)
    },
    async generar () {
      if (!this.fechaInicio || !this.fechaFin) return
      try {
        const { data } = await axios.get(apiUrl + '/reporte/laboratorio/comisionesLaboratorios', {
          params: { fechaInicio: this.fechaInicio, fechaFin: this.fechaFin, tipos: this.seleccion.join(',') }
        })
        this.resumen = data.resumen
        this.detalle = data.detalle
        if (!this.resumen.length) this.$bvToast.toast('No hay laboratorios con comisión para mostrar', { variant: 'info' })
      } catch (e) {
        this.$bvToast.toast((e.response && e.response.data && e.response.data.msg) || 'Error al generar el reporte', { variant: 'danger' })
      }
    },
    pdf () {
      const doc = new JsPDF()
      const q = n => 'Q' + Number(n).toFixed(2)
      doc.setFontSize(13).text('COMISIONES A LABORATORIO', 105, 14, { align: 'center' })
      doc.setFontSize(9).text(`Del ${moment(this.fechaInicio).format('DD/MM/YYYY')} al ${moment(this.fechaFin).format('DD/MM/YYYY')}`, 105, 20, { align: 'center' })
      autoTable(doc, {
        startY: 26,
        head: [this.camposResumen.map(c => c.label)],
        body: this.resumen.map(r => [r.laboratorio, r.porcentaje_actual + '%', r.examenes, q(r.cobrado), q(r.laboratorio_externo), q(r.comision)]),
        foot: [['TOTAL', '', this.suma('examenes'), q(this.suma('cobrado')), q(this.suma('laboratorio_externo')), q(this.suma('comision'))]],
        styles: { fontSize: 8 }
      })
      if (this.detalle.length) {
        autoTable(doc, {
          startY: doc.lastAutoTable.finalY + 8,
          head: [this.camposDetalle.map(c => c.label)],
          body: this.detalle.map(d => [d.fecha_cobro, d.laboratorio, d.examen, d.paciente, d.porcentaje + '%', q(d.cobrado), q(d.laboratorio_externo), q(d.comision)]),
          styles: { fontSize: 7 }
        })
      }
      doc.save(`Comisiones_laboratorio_${this.fechaInicio}_${this.fechaFin}.pdf`)
    }
  }
}
</script>
