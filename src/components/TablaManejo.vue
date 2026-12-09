<template>
  <div>
    <p v-if="!filas.length" class="text-muted">Sin registros.</p>
    <template v-else>
      <p v-if="campoTotal" class="mb-1"><strong>Total (registros activos):</strong> Q{{ suma(filas, campoTotal).toFixed(2) }}</p>
      <b-table small striped bordered responsive sticky-header="400px" :items="filas" :fields="campos" :tbody-tr-class="claseFila"></b-table>
    </template>
  </div>
</template>

<script>
import { camposDe, suma } from '../Utils/manejo'

// Tabla con todas las columnas que trae cada registro (DetalleManejoModal), con el nombre
// (medicamento, servicio, examen...) y los montos primero. Sin columnas de descripción.
const PRIMERO = ['producto', 'servicio', 'examen', 'medico', 'sala', 'habitacion', 'tipo', 'presentacion', 'cantidad', 'precio_venta', 'precio', 'subtotal', 'total']
const orden = (k) => (PRIMERO.includes(k) ? PRIMERO.indexOf(k) : PRIMERO.length)

export default {
  name: 'TablaManejo',
  props: {
    filas: { type: Array, default: () => [] },
    campoTotal: { type: String, default: '' },
    // Opcional: solo estas columnas y en este orden, [[clave, etiqueta], ...].
    columnas: { type: Array, default: null }
  },
  computed: {
    campos () {
      if (this.columnas) {
        const base = Object.fromEntries(camposDe(this.filas).map(c => [c.key, c]))
        return this.columnas.map(([key, label]) => ({
          ...(base[key] || { key }),
          label,
          ...(key === 'inconsistente' ? { formatter: v => (Number(v) === 1 ? 'Sí' : 'No') } : {})
        }))
      }
      return camposDe(this.filas)
        .filter(c => !/(^|_)descripcion$/.test(c.key))
        .sort((a, b) => orden(a.key) - orden(b.key)) // sort estable: el resto conserva su orden
    }
  },
  methods: {
    suma,
    // Registros anulados (estado distinto de 1): tachados; no suman al total.
    claseFila (f) { return f && f.estado !== undefined && f.estado !== null && Number(f.estado) !== 1 ? 'text-muted tachado' : '' }
  }
}
</script>

<style scoped>
::v-deep .tachado td { text-decoration: line-through; }
</style>
