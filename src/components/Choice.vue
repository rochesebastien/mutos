<script setup>
defineProps({
  label: String,
  help: String,
  options: Array, // [[valeur, libellé], ...]
});
const model = defineModel({ required: true });
</script>

<template>
  <fieldset>
    <legend>{{ label }}</legend>
    <p v-if="help">{{ help }}</p>
    <div class="options">
      <label v-for="[value, text] in options" :key="text" :class="{ checked: model === value }">
        <input type="radio" :name="label" :value="value" v-model="model">
        {{ text }}
      </label>
    </div>
  </fieldset>
</template>

<style scoped>
fieldset{
  border: none;
  margin-bottom: 28px;
}
legend{
  font-size: 1.1rem;
}
p{
  font-size: 0.85rem;
  margin-top: 4px;
}
.options{
  display: flex;
  flex-wrap: wrap;
  gap: 14px 10px;
  margin-top: 10px;
}
label{
  position: relative;
  min-width: 52px;
  padding: 10px 14px;
  text-align: center;
  background: var(--surface);
  border-radius: 8px;
  box-shadow: 0 5px var(--shadow);
  cursor: pointer;
  transition: 0.1s ease-in;
}
.checked{
  background: #E95838;
  color: #000;
  transform: translateY(3px);
  box-shadow: 0 2px var(--shadow);
}
/* Toujours là pour le clavier et les lecteurs d'écran */
input{
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}
label:has(:focus-visible){
  outline: 3px solid var(--accent-text);
  outline-offset: 3px;
}
</style>
