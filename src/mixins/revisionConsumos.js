import axios from 'axios'
import { apiUrl } from '../config/constant'

// Mixin para las dos revisiones de consumos de una cuenta (medicamentos, anestésicos,
// quirúrgico y común) en Intensivo, Emergencia, Quirófano y Hospitalización:
// enfermería (rol 9) y gerencia/administración (roles 1 y 3).
// Uso en el componente:
//  - mixins: [revisionConsumosMixin]
//  - al cargar los consumos de una cuenta: this.cargarRevisionConsumos(idCuenta)
//  - en el template (al final de la tabla de consumos): resumenRevisiones + el botón.
const vacia = (idCuenta) => ({ idCuenta, total: 0, corregidos: 0, enfermeria: { revisados: 0, por: '' }, admin: { revisados: 0, por: '' } })

export default {
  data () {
    return {
      revisionConsumos: vacia(null)
    }
  },
  computed: {
    // Roles autorizados a revisar consumos.
    puedeRevisarConsumos () {
      return [1, 3, 9].includes(this.currentUser && this.currentUser.user_type)
    },
    resumenRevisiones () {
      const { total, corregidos, enfermeria, admin } = this.revisionConsumos
      const fila = (titulo, r, nota = '') => ({
        titulo,
        por: r.por,
        texto: (!r.revisados ? 'sin revisar' : r.revisados >= total ? 'completada' : `${r.revisados} de ${total} consumos`) + nota,
        variante: !r.revisados ? 'secondary' : r.revisados >= total ? 'success' : 'warning'
      })
      return [
        fila('1ª revisión (enfermería)', enfermeria),
        fila('2ª revisión (administración)', admin, corregidos ? ` - ${corregidos} con cantidad corregida` : '')
      ]
    }
  },
  methods: {
    async cargarRevisionConsumos (idCuenta) {
      this.revisionConsumos = vacia(idCuenta)
      if (!idCuenta) return
      try {
        const { data } = await axios.get(apiUrl + '/revisionConsumos/get/' + idCuenta)
        this.revisionConsumos = { ...data, idCuenta }
      } catch (error) {
        console.error('Error cargando revisión de consumos:', error)
      }
    },
    // Se dispara al confirmar consumos en RevisarConsumos: recarga el avance de la cuenta
    // y las tablas de consumos (columnas de revisión).
    async onRevisionFinalizada () {
      this.refrescarConsumos()
      await this.cargarRevisionConsumos(this.revisionConsumos.idCuenta)
    }
  }
}
