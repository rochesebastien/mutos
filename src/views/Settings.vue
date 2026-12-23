<script setup>
import { ref } from 'vue';
import Button from '../components/Button.vue';
import Choice from '../components/Choice.vue';
import { settings } from '../data/settings';
import { save } from '../data/storage';

const confirming = ref(false);
const resetLabel = ref('Effacer mes scores');

function reset() {
  if (!confirming.value) {
    confirming.value = true;
    resetLabel.value = 'Vraiment tout effacer ?';
    return;
  }
  // Les parties du jour restent : effacer ses scores ne permet pas de les rejouer
  save('stats', {});
  save('infinite', {});
  confirming.value = false;
  resetLabel.value = 'Scores effacés';
}
</script>

<template>
  <main class="settings_ctn">
    <h1>Paramètres</h1>

    <h2>Affichage</h2>
    <Choice v-model="settings.theme" label="Thème"
      :options="[['auto', 'Automatique'], ['light', 'Clair'], ['dark', 'Sombre']]" />
    <Choice v-model="settings.contrast" label="Couleurs pour daltoniens"
      help="Les lettres mal placées passent du rouge au bleu." :options="[[false, 'Non'], [true, 'Oui']]" />
    <Choice v-model="settings.keyboard" label="Clavier" :options="[['azerty', 'AZERTY'], ['qwerty', 'QWERTY']]" />
    <Choice v-model="settings.chrono" label="Chrono" :options="[[true, 'Affiché'], [false, 'Caché']]" />

    <h2>Difficulté</h2>
    <Choice v-model="settings.hard" label="Mode difficile"
      help="Chaque essai doit réutiliser tous les indices déjà trouvés." :options="[[false, 'Non'], [true, 'Oui']]" />

    <h2>Mots infinis</h2>
    <Choice v-model="settings.length" label="Nombre de lettres"
      :options="[[5, '5'], [6, '6'], [7, '7'], [8, '8'], [9, '9'], [0, 'Au hasard']]" />
    <Choice v-model="settings.tries" label="Nombre d'essais"
      help="Un mot déjà commencé garde ses réglages."
      :options="[[4, '4'], [5, '5'], [6, '6'], [7, '7'], [8, '8']]" />

    <Button :value="resetLabel" @click="reset" />
    <Button value="C'est réglé !" link="/" />
  </main>
</template>

<style scoped>
.settings_ctn{
  width: min(700px, 100%);
  background: var(--panel);
  border: 1px solid #E95838;
  padding: clamp(20px, 6vw, 50px);
  border-radius: 8px;
}
h1{
  text-align: center;
}
h2{
  color: var(--accent-text);
  margin: 20px 0 14px;
}
</style>
