<template>
  <b-container fluid>
    <b-row>
      <b-col md="12">
        <iq-card>
          <template v-slot:headerTitle>
            <h4 class="card-title mt-3">Censo diario</h4>
          </template>
          <template v-slot:body>
            <censo-diario />
          </template>
        </iq-card>
      </b-col>
    </b-row>
  </b-container>
</template>
<script>
import { xray } from '../../../../config/pluginInit'
import CensoDiario from '../../../../components/CensoDiario.vue'

export default {
  name: 'Censo',
  components: { CensoDiario },
  mounted () {
    xray.index()
  }
}
</script>
