import axios from 'axios'
import { apiUrl } from '../config/constant'

// Editar / anular evoluciones y órdenes médicas desde sus modales (Hospitalización,
// Intensivo, Quirófano, Emergencia). Mismas reglas que el backend (utils/editarNota.js):
// Gerencia y Administración cualquier nota; médico interno solo las que registró.
// El componente debe tener form, avisoModal, alertErrorText, showAlertError y la
// tabla de notas con ref="vuetableRecetas".
export default {
  data () {
    return { notaEditando: null } // { ruta, campo, id }
  },
  methods: {
    puedeEditarNota (row) {
      const tipo = Number(this.currentUser && this.currentUser.user_type)
      return [1, 3].includes(tipo) || (tipo === 11 && row.created_by === this.currentUser.user)
    },
    editarNota (ruta, campo, row) {
      this.notaEditando = { ruta, campo, id: row.id }
      this.form[campo] = row.contenido
      this.avisoModal = ''
    },
    cancelarEdicionNota () {
      if (this.notaEditando) this.form[this.notaEditando.campo] = null
      this.notaEditando = null
    },
    async guardarEdicionNota () {
      const { ruta, campo, id } = this.notaEditando
      try {
        await axios.put(`${apiUrl}/${ruta}/update`, { form: { id, contenido: this.form[campo] } })
        this.cancelarEdicionNota()
        this.avisoModal = 'Nota actualizada.'
        this.refrescarNotas()
      } catch (e) {
        this.errorNota(e)
      }
    },
    async anularNota (ruta, row) {
      const ok = await this.$bvModal.msgBoxConfirm('¿Anular esta nota? Dejará de aparecer en el expediente del paciente.', {
        title: 'Anular nota', okTitle: 'Sí, anular', cancelTitle: 'No', okVariant: 'danger', centered: true
      })
      if (!ok) return
      try {
        await axios.put(`${apiUrl}/${ruta}/deactivate`, { id: row.id })
        if (this.notaEditando && this.notaEditando.id === row.id) this.cancelarEdicionNota()
        this.avisoModal = 'Nota anulada.'
        this.refrescarNotas()
      } catch (e) {
        this.errorNota(e)
      }
    },
    refrescarNotas () {
      if (this.$refs.vuetableRecetas) this.$refs.vuetableRecetas.refresh()
    },
    errorNota (e) {
      this.alertErrorText = (e.response && e.response.data && e.response.data.msg) || 'Ha ocurrido un error, por favor intente más tarde'
      this.showAlertError()
    }
  }
}
