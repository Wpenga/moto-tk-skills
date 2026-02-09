<template>
  <div class="app">
    <router-view v-if="$route.meta.requiresAuth" />
    <router-view v-else />
  </div>
</template>

<script setup>
// App 组件
</script>

<style scoped>
.app {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}
</style>