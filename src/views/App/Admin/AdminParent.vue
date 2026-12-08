<template>
  <b-container fluid>
    <b-row>
      <b-col md="12">
        <iq-card>
          <template v-slot:headerTitle>
            <h4 class="card-title mt-3">Gerencia</h4>
            <div class="iq-search-bar mt-2">
              <div class="row">
                <div class="col-sm">
                  <b-form action="#" class="searchbox">
                  </b-form>
                </div>
                <div class="col-sm">
                </div>
              </div>
            </div>
          </template>
          <template v-slot:body>
            <b-tabs>
              <b-tab title="Usuarios" active><Users/></b-tab>
              <b-tab title="Asuetos" lazy><Asuetos/></b-tab>
              <!-- <b-tab title="Efectivo" lazy><Efectivo/></b-tab> -->
              <b-tab title="Validar descuentos" lazy><ValidarDescuentos/></b-tab>
              <!-- Aqui meter un historial de pacientes hospitalizados actualmente-->
              <b-tab title="Pacientes hospitalizados" lazy><PacientesHospitalizados/></b-tab>
              <b-tab title="Historial de emergencias" lazy><EmergenciasHistorial/></b-tab>
              <b-tab title="Historial de egresos en hospital" lazy><PacientesHistorial/></b-tab>
              <b-tab title="Venta libre" lazy><VentaLibreLista/></b-tab>
              <b-tab title="Formas de pago" lazy><FormasPago/></b-tab>
              <b-tab title="Historial eliminaciones" lazy><EliminacionesHistorial/></b-tab>
              <b-tab title="Ajustes sala operaciones" lazy><AjustesSalaHistorial/></b-tab>
            </b-tabs>
          </template>
        </iq-card>
      </b-col>
    </b-row>
  </b-container>
</template>
<script>
import { xray } from '../../../config/pluginInit'
import axios from 'axios'
import { apiUrl } from '../../../config/constant'
import Users from './Users.vue'
import Asuetos from './Asuetos.vue'
import PacientesHospitalizados from './PacientesHospitalizados.vue'
import EmergenciasHistorial from './EmergenciasHistorial.vue'
import PacientesHistorial from './PacientesHistorial.vue'
import EliminacionesHistorial from './EliminacionesHistorial.vue'
import AjustesSalaHistorial from './AjustesSalaHistorial.vue'
import FormasPago from './FormasPago.vue'
import VentaLibreLista from '../../../components/VentaLibreLista.vue'

/* import Efectivo from './Efectivo.vue' */
import ValidarDescuentos from './Descuentos/ValidarDescuentos.vue'

export default {
  name: 'AdminParent',
  components: {
    Users,
    Asuetos,
    /* Efectivo, */
    ValidarDescuentos,
    PacientesHospitalizados,
    EmergenciasHistorial,
    PacientesHistorial,
    EliminacionesHistorial,
    AjustesSalaHistorial,
    FormasPago,
    VentaLibreLista
  },
  data () {
    return {
      patient: {},
      patientId: 0
    }
  },
  mounted () {
    xray.index()
  },
  beforeMount () {
    this.patientId = this.$route.params.id
    this.getPatient(this.patientId)
  },
  methods: {
    getPatient (id) {
      let me = this
      axios.get(apiUrl + `/paciente/get?id=${id}`)
        .then(response => {
          me.patient = response.data
        })
        .catch(error => {
          console.log(error)
        })
    },
    backToPatients () {
      this.$router.push({ name: 'patient.patients' })
    }
  }
}
</script>
