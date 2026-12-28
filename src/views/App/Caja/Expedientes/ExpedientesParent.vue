<template>
  <b-tabs content-class="mt-3" class="mx-3">
    <b-tab title="Expedientes" active><Expedientes/></b-tab>
    <b-tab title="Pacientes hospitalizados" lazy><PacientesInternados/></b-tab>
    <b-tab title="Pacientes en emergencia" lazy><PacientesInternados emergencia/></b-tab>
  </b-tabs>
</template>
<script>
import Expedientes from './Expedientes.vue'
import PacientesInternados from '../../../../components/PacientesInternados.vue'

export default {
  name: 'ExpedientesParent',
  components: { Expedientes, PacientesInternados }
}
</script>
