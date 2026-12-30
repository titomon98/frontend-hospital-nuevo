import Vue from 'vue'
import moment from 'moment'

Vue.filter('reverse', function (value) {
  // slice to make a copy of array, then reverse the copy
  return value.slice().reverse()
})

Vue.filter('formatDate', function (value) {
  if (value) {
    return moment(String(value)).fromNow()
  }
})

// Fecha/hora UTC de la BD -> hora local (GT) legible: 04/12/2026 4:09 PM
Vue.filter('fechaHora', function (value) {
  return value ? moment(value).utcOffset(-360).format('DD/MM/YYYY h:mm A') : ''
})

// 'AAAA-MM-DD' (solo dia, sin zona horaria) -> 30/12/2026
Vue.filter('fechaDia', function (value) {
  return value ? moment(value, 'YYYY-MM-DD').format('DD/MM/YYYY') : ''
})
