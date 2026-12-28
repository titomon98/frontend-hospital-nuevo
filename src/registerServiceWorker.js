/* eslint-disable no-console */

import { register } from 'register-service-worker'

// Antes la versión nueva esperaba a que se cerraran TODAS las pestañas del sistema. Ahora se
// activa sola y se carga en el siguiente cambio de pantalla (router), sin cortar lo que se escribe.
let versionNueva = false
export const hayVersionNueva = () => versionNueva

if (process.env.NODE_ENV === 'production') {
  if (navigator.serviceWorker && navigator.serviceWorker.controller) {
    navigator.serviceWorker.addEventListener('controllerchange', () => { versionNueva = true })
  }
  register(`${process.env.BASE_URL}service-worker.js`, {
    ready () {
      console.log(
        'App is being served from cache by a service worker.\n' +
        'For more details, visit https://goo.gl/AFskqB'
      )
    },
    registered (registration) {
      // El sistema queda abierto todo el día: busca versión nueva cada 10 minutos.
      setInterval(() => registration.update().catch(() => {}), 10 * 60 * 1000)
    },
    cached () {
      console.log('Content has been cached for offline use.')
    },
    updatefound () {
      console.log('New content is downloading.')
    },
    updated (registration) {
      if (registration.waiting) registration.waiting.postMessage({ type: 'SKIP_WAITING' })
    },
    offline () {
      console.log('No internet connection found. App is running in offline mode.')
    },
    error (error) {
      console.error('Error during service worker registration:', error)
    }
  })
}
