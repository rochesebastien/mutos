<script setup>
import Day from '../components/gamemode/Day.vue';
import DaySuite from '../components/gamemode/DaySuite.vue';
import Infinite from '../components/gamemode/Infinite.vue';

defineProps({
  mode: String
});
const modes = { day: Day, daysuite: DaySuite, infinite: Infinite };
</script>

<template>
  <main class="game_ctn">
    <component :is="modes[mode]" :key="mode" />
  </main>
</template>

<style>
.game_ctn{
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.game_ctn h1, .game_ctn > h2{
  text-align: center;
}
.game_ctn h1{
  font-size: 1.6rem;
}
</style>
