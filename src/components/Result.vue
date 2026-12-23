<script setup>
import { ref } from 'vue';
import Button from './Button.vue';

const props = defineProps({
  won: Boolean,
  title: String,
  solution: String,
  stats: Array, // [[libellé, valeur], ...]
  share: String,
});

const shareLabel = ref('Partager');
async function copy() {
  try {
    await navigator.clipboard.writeText(props.share);
    shareLabel.value = 'Copié !';
  } catch {
    shareLabel.value = 'Copie impossible';
  }
  setTimeout(() => { shareLabel.value = 'Partager' }, 2000);
}
</script>

<template>
  <section class="result" role="status">
    <h2>{{ title }}</h2>
    <p v-if="!won && solution">Le mot était <b>{{ solution }}</b></p>
    <dl v-if="stats">
      <div v-for="[label, value] in stats" :key="label">
        <dt>{{ label }}</dt>
        <dd>{{ value }}</dd>
      </div>
    </dl>
    <slot />
    <Button v-if="share" :value="shareLabel" @click="copy" />
  </section>
</template>

<style scoped>
.result{
  width: min(560px, 100%);
  margin: 0 auto;
  padding: 20px;
  text-align: center;
  background: var(--panel);
  border: 1px solid #E95838;
  border-radius: 8px;
}
:slotted(p), p{
  margin-top: 14px;
}
b{
  color: var(--accent-text);
  text-transform: uppercase;
}
dl{
  display: flex;
  justify-content: space-around;
  margin-top: 16px;
}
dl > div{
  display: flex;
  flex-direction: column-reverse;
}
dt{
  font-size: 0.8rem;
}
dd{
  font-size: 1.8rem;
  color: var(--accent-text);
}
</style>
