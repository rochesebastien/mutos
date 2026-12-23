<script setup>
import NavBar from './components/NavBar.vue';
</script>

<template>
  <NavBar :class="{ in_game: $route.path.startsWith('/game') }" />
  <router-view></router-view>
</template>
