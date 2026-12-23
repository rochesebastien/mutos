<script setup>
import { computed } from 'vue';
import { settings } from '../data/settings';

defineProps({
  marks: Object, // { lettre: 'found' | 'exist' | 'absent' }
});
defineEmits(['press']);

const ROWS = {
  azerty: ['azertyuiop', 'qsdfghjklm', 'wxcvbn'],
  qwerty: ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'],
};
const rows = computed(() => ROWS[settings.keyboard]);
const LABELS = { found: 'bien placée', exist: 'mal placée', absent: 'absente' };
</script>

<template>
  <!-- mousedown.prevent : le focus ne reste pas sur la touche, sinon Entrée la presserait à nouveau -->
  <div class="keyboard" @mousedown.prevent>
    <div v-for="(row, i) in rows" :key="row" class="line">
      <button v-if="i == 2" type="button" class="key wide" @click="$emit('press', 'Enter')">Entrée</button>
      <button v-for="letter in row" :key="letter" type="button" class="key" :class="marks[letter]"
        :aria-label="marks[letter] ? `${letter}, ${LABELS[marks[letter]]}` : letter"
        @click="$emit('press', letter)">{{ letter.toUpperCase() }}</button>
      <button v-if="i == 2" type="button" class="key wide" aria-label="Effacer"
        @click="$emit('press', 'Backspace')">⌫</button>
    </div>
  </div>
</template>

<style scoped>
.keyboard{
  width: min(560px, 100%);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 11px;
  touch-action: manipulation;
}
.line{
  display: flex;
  justify-content: center;
  gap: 6px;
}
.key{
  flex: 0 1 50px;
  min-width: 0;
  height: 46px;
  border: none;
  border-radius: 8px;
  background: var(--surface);
  box-shadow: 0 5px var(--shadow);
  transition: 0.1s ease-in;
}
.key:active{
  transform: translateY(3px);
  box-shadow: 0 2px var(--shadow);
}
.wide{
  flex: 0 1 90px;
}
@media (max-width: 480px){
  .line{
    gap: 4px;
  }
  .wide{
    flex: 1 0 58px;
    font-size: 0.8rem;
  }
}
.found{
  background: var(--found);
  color: #000;
}
.exist{
  background: var(--exist);
  color: #000;
  border-radius: 23px;
}
.absent{
  background: var(--absent);
  opacity: 0.55;
}
</style>
