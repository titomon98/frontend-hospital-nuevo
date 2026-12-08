<template>
  <router-view/>
</template>
<script>
import { xray } from './config/pluginInit'

export default {
  name: 'App',
  components: {
  },
  mounted () {
    xray.mainIndex()
  }
}
</script>
<style lang="scss">
  @import "assets/scss/style.scss";

  /* El tema quita pointer-events a los botones deshabilitados: el cursor caia en el texto
     de atras (barrita de texto) y no se veia por que no responde. Un <button disabled> no
     recibe clic de todos modos: asi muestra el cursor de bloqueado y su title. */
  [dir] .btn:disabled { pointer-events: auto; }
</style>
