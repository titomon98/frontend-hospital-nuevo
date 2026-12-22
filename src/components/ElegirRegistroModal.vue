<template>
  <!-- Renglon de consumos con varios registros sin revisar: se elige cual eliminar. -->
  <b-modal ref="modal" title="Eliminar consumo" size="lg" @hidden="responder(null)">
    <p>"{{ nombre }}" tiene {{ registros.length }} registros sin revisar. Elija cuál desea eliminar (se repone al inventario):</p>
    <b-table :items="registros" :fields="campos" small bordered responsive>
      <template #cell(accion)="row">
        <b-button size="sm" variant="danger" @click="responder(row.item)">Eliminar</b-button>
      </template>
    </b-table>
    <template #modal-footer>
      <b-button variant="secondary" @click="$refs.modal.hide()">Cancelar</b-button>
    </template>
  </b-modal>
</template>

<script>
export default {
  name: 'ElegirRegistroModal',
  data () {
    return {
      nombre: '',
      registros: [],
      resolver: null,
      campos: [
        { key: 'created_by', label: 'Ingresado por' },
        { key: 'fecha', label: 'Fecha y hora' },
        { key: 'cantidad', label: 'Cantidad' },
        { key: 'accion', label: '' }
      ]
    }
  },
  methods: {
    // Devuelve el registro elegido ({ id, cantidad, ... }) o null si se cancela.
    elegir (nombre, registros) {
      this.nombre = nombre
      this.registros = registros || []
      this.$refs.modal.show()
      return new Promise((resolve) => { this.resolver = resolve })
    },
    responder (registro) {
      if (!this.resolver) return
      const r = this.resolver
      this.resolver = null
      r(registro)
      if (registro) this.$refs.modal.hide()
    }
  }
}
</script>
