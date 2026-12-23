<script setup>
import { computed, onMounted, onUnmounted } from 'vue';

const props = defineProps({
  running: Boolean,
  visible: Boolean,
});
const time = defineModel({ type: Number, default: 0 });

const formatTime = computed(() => {
  const minutes = Math.floor(time.value / 60);
  const seconds = time.value % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
});

let intervalId;
onMounted(() => {
  intervalId = setInterval(() => {
    if (props.running && !document.hidden) time.value++;
  }, 1000);
});
onUnmounted(() => clearInterval(intervalId));
</script>

<template>
  <h2 v-if="visible" class="chrono"><span>Temps écoulé : </span>{{ formatTime }}</h2>
</template>

<style scoped>
.chrono{
  font-size: 1.1rem;
  text-align: center;
}
.chrono > span{
  color: var(--accent-text);
}
</style>
