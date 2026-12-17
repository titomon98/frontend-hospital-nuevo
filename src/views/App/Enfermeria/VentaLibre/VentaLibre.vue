<template>
  <b-container fluid>
    <b-row>
      <b-col md="12">
        <iq-card>
          <template v-slot:headerTitle>
            <h4 class="card-title mt-3">Venta libre</h4>
          </template>
          <template v-slot:body>
            <b-alert :show="!!aviso" variant="success" dismissible @dismissed="aviso = ''">
              {{ aviso }}
              <b-button v-if="ultimaVenta && [1, 3, 11].includes(Number(currentUser.user_type))" size="sm" variant="light" class="ml-2" @click="$refs.reciboProvisional.imprimirVentaLibre(ultimaVenta)">Recibo provisional</b-button>
            </b-alert>
            <recibo-provisional ref="reciboProvisional" />
            <venta-libre-form @guardado="ultimaVenta = $event; aviso = `Venta libre No. ${$event.id} registrada por Q${Number($event.total).toFixed(2)}. Se cobra en Caja → Cuentas por cobrar → Venta libre.`" />
          </template>
        </iq-card>
      </b-col>
    </b-row>
  </b-container>
</template>
<script>
import { xray } from '../../../../config/pluginInit'
import { mapGetters } from 'vuex'
import VentaLibreForm from '../../../../components/VentaLibreForm.vue'
import ReciboProvisional from '../../../../components/ReciboProvisional'

export default {
  name: 'VentaLibre',
  components: { VentaLibreForm, ReciboProvisional },
  data () {
    return { aviso: '', ultimaVenta: null }
  },
  computed: {
    ...mapGetters({ currentUser: 'currentUser' })
  },
  mounted () {
    xray.index()
  }
}
</script>
