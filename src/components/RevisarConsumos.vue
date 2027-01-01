<template>
  <span v-if="puedeRevisar">
    <b-button variant="primary" size="sm" @click="abrir">Revisar consumos</b-button>

    <b-modal :id="modalId" :ref="modalId" title="Revisar consumos — confirmar cantidades" size="xl" hide-footer>
      <b-alert :show="!!alertText" variant="danger" dismissible @dismissed="alertText = ''">{{ alertText }}</b-alert>
      <p class="text-muted mb-2">
        Confirmá la cantidad realmente utilizada de cada consumo, uno por uno.
        Si difiere de lo registrado, se corrige el inventario y el cobro.
        Hay dos revisiones: enfermería y administración. Esta es la de <strong>{{ puedeModificar ? 'administración' : 'enfermería' }}</strong>.
        <span v-if="!puedeModificar">(Tu rol solo puede confirmar la cantidad tal cual está registrada.)</span>
      </p>

      <p v-if="rubro" class="mb-2"><strong>Rubro: {{ rubroLabels[rubro] || rubro }}</strong></p>

      <div v-if="cargando" class="text-center my-3"><b-spinner small></b-spinner> Cargando...</div>

      <div v-if="!cargando" class="d-flex flex-wrap align-items-center mb-2">
        <b-form-checkbox v-model="soloPendientes" switch class="mr-4">Solo pendientes</b-form-checkbox>
        <span class="mr-2">Ordenar por:</span>
        <b-form-radio-group v-model="orden" :options="ordenes" buttons button-variant="outline-primary" size="sm"></b-form-radio-group>
      </div>
      <div v-if="!cargando && !dias.length" class="text-muted mb-2">{{ soloPendientes ? 'No hay consumos pendientes de revisar.' : 'Sin consumos.' }}</div>
      <template v-for="d in (cargando ? [] : dias)">
      <h6 :key="d.dia + '-t'" class="mt-3 mb-1">
        {{ d.titulo }}
        <small :class="d.pendientes ? 'text-danger' : 'text-success'">— {{ d.pendientes ? d.pendientes + ' pendiente(s)' : 'todo revisado' }}</small>
      </h6>
      <b-table :key="d.dia" :items="d.grupos" :fields="fields" :tbody-tr-class="g => g && revisado(g) ? 'table-info' : ''" small responsive class="mb-2">
        <template #cell(cantidad)="row">{{ totalDe(row.item) }}<small v-if="row.item.items.length > 1" class="text-muted"> ({{ row.item.items.length }} registros)</small></template>
        <template #cell(ingresado_por)="row">{{ ingresadoPor(row.item) }}<div class="small text-muted">{{ row.item.ingresado | fechaHoraGT }}</div></template>
        <template #cell(cantidad_real)="row">
          <b-form-input
            v-if="!revisado(row.item)"
            type="number"
            min="0"
            size="sm"
            style="max-width: 90px"
            :disabled="!puedeModificar"
            v-model="row.item._real"
          ></b-form-input>
          <span v-else>{{ totalDe(row.item) }}</span>
        </template>
        <template #cell(enfermeria)="row">
          <b-badge v-if="revisado(row.item, 'reviewed')" variant="success">Confirmado</b-badge>
          <span v-else class="text-muted">Pendiente</span>
          <div class="small text-muted">{{ revisionDe(row.item, 'reviewed', 'revisado_por') }}</div>
        </template>
        <template #cell(administracion)="row">
          <b-badge v-if="revisado(row.item, 'admin_reviewed')" :variant="inconsistente(row.item) ? 'danger' : 'success'">
            {{ inconsistente(row.item) ? 'Inconsistencia' : 'Confirmado' }}
          </b-badge>
          <span v-else class="text-muted">Pendiente</span>
          <div class="small text-muted">{{ revisionDe(row.item, 'admin_reviewed', 'admin_revisado_por') }}</div>
        </template>
        <template #cell(accion)="row">
          <b-button
            v-if="!revisado(row.item)"
            size="sm"
            variant="success"
            :disabled="guardando"
            @click="confirmar(row.item)"
          >Confirmar</b-button>
        </template>
      </b-table>
      </template>

      <div class="d-flex justify-content-between align-items-center">
        <span>
          <strong>{{ confirmados }}/{{ gruposVisibles.length }}</strong> confirmados
          <span v-if="todosConfirmados" class="text-success ml-2">— revisión completada por: {{ revisadoPor }}</span>
        </span>
        <b-button variant="secondary" size="sm" @click="cerrar">Cerrar</b-button>
      </div>
    </b-modal>
  </span>
</template>

<script>
import axios from 'axios'
import { apiUrl } from '../config/constant'
import { mapGetters } from 'vuex'

const redondear = (n) => Math.round(n * 100) / 100
const ORDEN_RUBRO = ['medicamento', 'anestesico', 'quirurgico', 'comun']

// Dia (hora de Guatemala) en que se registro: 'YYYY-MM-DD'.
const diaGT = (f) => f ? new Date(f).toLocaleDateString('en-CA', { timeZone: 'America/Guatemala' }) : ''
const fechaHoraGT = (f) => new Date(f).toLocaleString('es-GT', { timeZone: 'America/Guatemala', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })

// Agrupa los consumos por dia de registro + rubro + producto, en orden alfabetico dentro
// de cada rubro: cada dia nuevo de hospitalizacion trae sus propios pendientes.
function agrupar (consumos, labels) {
  const mapa = {}
  for (const c of consumos) {
    const dia = diaGT(c.createdAt)
    const key = `${dia}|${c.rubro}|${c.tipo}|${c.nombre}`
    if (!mapa[key]) mapa[key] = { key, dia, rubro: c.rubro, rubro_label: labels[c.rubro] || c.rubro, nombre: c.nombre, items: [] }
    mapa[key].items.push(c)
  }
  const unicos = (arr) => [...new Set(arr.filter(Boolean))].join(', ')
  return Object.values(mapa)
    .map(g => ({
      ...g,
      items: g.items.sort((a, b) => a.id - b.id),
      administrado_en: unicos(g.items.map(c => c.administrado_en)),
      ingresado: g.items.map(c => c.createdAt).sort()[0], // el primer registro del grupo
      _real: redondear(g.items.reduce((a, c) => a + parseFloat(c.cantidad), 0))
    }))
    .sort((a, b) => (ORDEN_RUBRO.indexOf(a.rubro) - ORDEN_RUBRO.indexOf(b.rubro)) || a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }))
}

// Reparte `objetivo` entre las cantidades registradas: sobrante al ultimo registro,
// faltante se descuenta desde el mas reciente hacia atras.
function repartir (cantidades, objetivo) {
  const r = [...cantidades]
  let diff = redondear(objetivo - r.reduce((a, n) => a + n, 0))
  if (diff > 0) r[r.length - 1] = redondear(r[r.length - 1] + diff)
  for (let k = r.length - 1; diff < 0 && k >= 0; k--) {
    const quita = Math.min(r[k], -diff)
    r[k] = redondear(r[k] - quita)
    diff = redondear(diff + quita)
  }
  return r
}

export default {
  name: 'RevisarConsumos',
  props: {
    idCuenta: { type: [Number, String], default: null },
    movimiento: { type: String, required: true }, // SALIDAQ / SALIDAH / SALIDAI / SALIDAE
    rubro: { type: String, default: null } // medicamento | anestesico | quirurgico | comun (pestaña activa)
  },
  data () {
    return {
      consumos: [],
      grupos: [],
      cargando: false,
      guardando: false,
      alertText: '',
      soloPendientes: false,
      orden: 'alfabetico',
      ordenes: [{ value: 'alfabetico', text: 'Alfabético' }, { value: 'fecha', text: 'Fecha y hora de ingreso' }],
      fields: [
        { key: 'rubro_label', label: 'Rubro' },
        { key: 'nombre', label: 'Consumo' },
        { key: 'administrado_en', label: 'Administrado en' },
        { key: 'ingresado_por', label: 'Ingresado por' },
        { key: 'cantidad', label: 'Cant. registrada' },
        { key: 'cantidad_real', label: 'Cant. real usada' },
        { key: 'enfermeria', label: '1ª Enfermería' },
        { key: 'administracion', label: '2ª Administración' },
        { key: 'accion', label: '' }
      ],
      // movimiento (SALIDAX) -> nombre del area con el que se guarda en descripcion
      areasPorMovimiento: {
        SALIDAH: 'Hospitalizacion',
        SALIDAQ: 'Quirofano',
        SALIDAI: 'Intensivo',
        SALIDAE: 'Emergencia'
      },
      rubroLabels: {
        medicamento: 'Medicamentos',
        anestesico: 'Anestésicos',
        quirurgico: 'Material quirúrgico',
        comun: 'Material común'
      }
    }
  },
  filters: { fechaHoraGT: (f) => f ? fechaHoraGT(f) : '' },
  computed: {
    ...mapGetters(['currentUser']),
    modalId () { return 'modal-revisar-consumos-' + this.movimiento },
    areaActual () { return this.areasPorMovimiento[this.movimiento] || '' },
    puedeRevisar () { return [1, 3, 9, 11].includes(this.currentUser && this.currentUser.user_type) },
    puedeModificar () { return [1, 3].includes(this.currentUser && this.currentUser.user_type) },
    // Revision que marca este usuario: gerencia/administracion o enfermeria (campos <mia>_by / <mia>_at).
    mia () { return this.puedeModificar ? 'admin_reviewed' : 'reviewed' },
    // Si viene rubro (pestaña activa), se muestran solo los consumos de ese rubro.
    // Un renglon por producto (mismo rubro y nombre), en orden alfabetico.
    gruposVisibles () { return this.rubro ? this.grupos.filter(g => g.rubro === this.rubro) : this.grupos },
    // Grupos por dia: el mas reciente primero; ordenados por fecha y hora, del mas antiguo al mas reciente.
    dias () {
      const porDia = {}
      this.gruposVisibles
        .filter(g => !this.soloPendientes || !this.revisado(g))
        .forEach(g => { (porDia[g.dia] = porDia[g.dia] || []).push(g) })
      const porFecha = this.orden === 'fecha'
      const fechas = Object.keys(porDia).sort()
      return (porFecha ? fechas : fechas.reverse()).map(dia => {
        const [y, m, d] = dia.split('-').map(Number)
        const titulo = dia ? new Date(y, m - 1, d).toLocaleDateString('es-GT', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' }) : 'Sin fecha'
        return {
          dia,
          titulo: titulo.charAt(0).toUpperCase() + titulo.slice(1).replace(',', ''),
          // agrupar() ya los deja en orden alfabetico.
          grupos: porFecha ? [...porDia[dia]].sort((a, b) => new Date(a.ingresado) - new Date(b.ingresado)) : porDia[dia],
          pendientes: this.gruposVisibles.filter(g => g.dia === dia && !this.revisado(g)).length
        }
      })
    },
    confirmados () { return this.gruposVisibles.filter(g => this.revisado(g)).length },
    todosConfirmados () { return this.gruposVisibles.length > 0 && this.confirmados >= this.gruposVisibles.length },
    revisadoPor () { return [...new Set(this.gruposVisibles.flatMap(g => g.items).map(c => c[this.mia + '_by']).filter(Boolean))].join(', ') }
  },
  methods: {
    async abrir () {
      if (!this.idCuenta) {
        this.alertText = 'No hay una cuenta seleccionada.'
      }
      this.alertText = ''
      this.$bvModal.show(this.modalId)
      await this.cargar()
    },
    cerrar () { this.$bvModal.hide(this.modalId) },
    async cargar () {
      if (!this.idCuenta) return
      this.cargando = true
      try {
        const { data } = await axios.get(apiUrl + '/revisionConsumos/consumos/' + this.idCuenta, {
          params: { area: this.areaActual }
        })
        this.consumos = data || []
        this.grupos = agrupar(this.consumos, this.rubroLabels)
      } catch (error) {
        console.error(error)
        this.alertText = 'No se pudieron cargar los consumos.'
      } finally {
        this.cargando = false
      }
    },
    // Cantidad que ingresó cada persona: "Fabiola Mul (2), Lesly De Leon (1)".
    ingresadoPor (g) {
      const porPersona = new Map()
      g.items.forEach(c => {
        const quien = c.ingresado_por || 'Sin registro'
        porPersona.set(quien, redondear((porPersona.get(quien) || 0) + parseFloat(c.cantidad)))
      })
      return [...porPersona].map(([quien, cantidad]) => `${quien} (${cantidad})`).join(', ')
    },
    // "Revisado por Ana López el 08/12/2026 10:30" (la revision mas reciente del grupo).
    revisionDe (g, rev, nombre) {
      const [by, at] = [rev + '_by', rev + '_at']
      const ultima = g.items.filter(c => c[by]).sort((a, b) => new Date(b[at] || 0) - new Date(a[at] || 0))[0]
      if (!ultima) return ''
      return `Revisado por ${ultima[nombre] || ultima[by]}${ultima[at] ? ' el ' + fechaHoraGT(ultima[at]) : ''}`
    },
    totalDe (g) { return redondear(g.items.reduce((a, c) => a + parseFloat(c.cantidad), 0)) },
    revisado (g, rev = this.mia) { return g.items.every(c => c[rev + '_by']) },
    inconsistente (g) { return g.items.some(c => Number(c.inconsistente) === 1) },
    // Confirma todos los registros pendientes del grupo. Si la cantidad real del grupo
    // difiere (solo gerencia/admin), la diferencia se aplica a los registros mas recientes.
    async confirmar (g) {
      const real = parseFloat(g._real)
      if (isNaN(real) || real < 0) {
        this.alertText = 'Ingresá una cantidad real válida para ' + g.nombre + '.'
        return
      }
      if (real !== this.totalDe(g) && !this.puedeModificar) {
        this.alertText = 'Solo gerencia/administración puede modificar la cantidad.'
        return
      }
      const pendientes = g.items.filter(c => !c[this.mia + '_by'])
      const yaConfirmado = redondear(g.items.filter(c => c[this.mia + '_by']).reduce((a, c) => a + parseFloat(c.cantidad), 0))
      if (real < yaConfirmado) {
        this.alertText = `La cantidad real de ${g.nombre} no puede ser menor a lo ya confirmado (${yaConfirmado}).`
        return
      }
      const reales = repartir(pendientes.map(c => parseFloat(c.cantidad)), real - yaConfirmado)
      this.guardando = true
      try {
        for (let k = 0; k < pendientes.length; k++) {
          const item = pendientes[k]
          await axios.post(apiUrl + '/revisionConsumos/confirmarConsumo', {
            id_consumo: item.id,
            tipo: item.tipo,
            cantidad_real: reales[k],
            id_cuenta: this.idCuenta,
            movimiento: this.movimiento,
            user: this.currentUser.user,
            user_type: this.currentUser.user_type
          })
          if (reales[k] !== parseFloat(item.cantidad)) item.inconsistente = 1
          item.cantidad = reales[k].toFixed(2)
          item[this.mia + '_by'] = this.currentUser.user
          item[this.mia + '_at'] = new Date().toISOString()
        }
        this.$emit('finalizado')
      } catch (error) {
        this.alertText = (error.response && error.response.data && error.response.data.msg) ||
          'Ocurrió un error al confirmar el consumo.'
        console.error(error)
      } finally {
        this.guardando = false
      }
    }
  }
}
</script>
