<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import Repository from '../data/Repository';
import { settings } from '../data/settings';
import { letterMarks, missingHint, normalize } from '../data/rules';
import Dialog from './Dialog.vue';
import Chrono from './Chrono.vue';
import Keyboard from './Keyboard.vue';

// Une grille = un mot : changer la :key du composant pour passer au mot suivant
const props = defineProps({
  puzzle: { type: Object, required: true }, // { id, length, first, tries, sealed }
  saved: { type: Array, default: () => [] }, // essais d'une partie à reprendre
});
const emit = defineEmits(['guess', 'finished', 'expired']);
const time = defineModel('time', { type: Number, default: 0 });

const { length, first, tries, sealed } = props.puzzle;
const guesses = ref([]);
const marks = ref([]);
const current = ref(first);
const status = ref('playing');
const busy = ref(false);
const message = ref('');

const keyboardMarks = computed(() => letterMarks(guesses.value, marks.value));

const LABELS = { found: 'bien placée', exist: 'mal placée', absent: 'absente' };
const cells = computed(() => Array.from({ length: tries }, (_, row) => {
  const word = guesses.value[row] ?? (row === guesses.value.length && status.value === 'playing' ? current.value : '');
  return Array.from({ length }, (_, i) => {
    const mark = marks.value[row]?.[i];
    return { letter: word[i] ?? '', mark, label: mark && `${word[i]}, ${LABELS[mark]}` };
  });
}));

let messageTimeout;
function showMessage(text) {
  message.value = text;
  clearTimeout(messageTimeout);
  messageTimeout = setTimeout(() => { message.value = '' }, 2000);
}

async function check(words) {
  busy.value = true;
  try {
    const result = await Repository.checkGuesses(sealed, words);
    if (result.valid) {
      guesses.value = words;
      marks.value = result.marks;
      status.value = result.status;
      current.value = first;
    }
    return result;
  } finally {
    busy.value = false;
  }
}

async function submit() {
  const word = current.value;
  if (word.length < length) return showMessage("Remplissez d'abord la ligne");
  if (guesses.value.includes(word)) return showMessage('Vous avez déjà essayé ce mot');
  const hint = settings.hard && missingHint(word, guesses.value, marks.value);
  if (hint) return showMessage(hint);

  try {
    const result = await check([...guesses.value, word]);
    if (!result.valid) {
      current.value = first;
      return showMessage("Le mot n'existe pas");
    }
    emit('guess', guesses.value);
    if (result.status !== 'playing') emit('finished', result);
  } catch (error) {
    console.error(error);
    showMessage('Connexion impossible, réessayez');
  }
}

function press(key) {
  if (busy.value || status.value !== 'playing') return;
  if (key === 'Enter') return submit();
  if (key === 'Backspace' || key === 'Delete') {
    // La première lettre est donnée, elle ne s'efface pas
    if (current.value.length > 1) current.value = current.value.slice(0, -1);
    return;
  }
  const letter = normalize(key);
  if (/^[a-z]$/.test(letter) && current.value.length < length) current.value += letter;
}

function onKeydown(event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  // Entrée sur un lien ou un bouton l'active, sans valider la ligne
  if (event.key === 'Enter' && event.target.closest?.('a, button')) return;
  press(event.key);
}

onMounted(async () => {
  window.addEventListener('keydown', onKeydown);
  if (!props.saved.length) return;
  try {
    const result = await check([...props.saved]);
    if (!result.valid) emit('expired');
    else if (result.status !== 'playing') emit('finished', result);
  } catch (error) {
    console.error(error);
    if (error.status < 500) emit('expired');
    else showMessage('Connexion impossible, rechargez la page');
  }
});
onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
  clearTimeout(messageTimeout);
});
</script>

<template>
  <Dialog :message="message" />
  <div class="grid" :class="{ busy }" :style="{ '--length': length, '--tries': tries }">
    <div v-for="(row, i) in cells" :key="i" class="row">
      <div v-for="(cell, j) in row" :key="j" class="cell" :class="cell.mark" :style="{ '--delay': `${j * 60}ms` }"
        :role="cell.label && 'img'" :aria-label="cell.label">
        <span>{{ cell.letter }}</span>
      </div>
    </div>
  </div>
  <Chrono v-model="time" :running="status == 'playing'" :visible="settings.chrono" />
  <Keyboard v-if="status == 'playing'" :marks="keyboardMarks" @press="press" />
  <slot v-else />
</template>


<style scoped>
.grid {
  /* Tient en largeur, et en hauteur tant que les cases restent lisibles */
  --size: min(75px, calc((100vw - 35px) / var(--length)), max(34px, calc((100dvh - 390px) / var(--tries))));
  width: fit-content;
  margin: 0 auto;
  font-size: calc(var(--size) * 0.75);
  line-height: 1;
  text-transform: uppercase;
  border-right: 3px solid var(--ink);
  border-top: 3px solid var(--ink);
}

.busy {
  opacity: 0.7;
}

.row {
  display: flex;
}

.cell {
  position: relative;
  border-left: 3px solid var(--ink);
  border-bottom: 3px solid var(--ink);
  width: var(--size);
  height: var(--size);
  display: flex;
  justify-content: center;
  align-items: center;
}

.cell span {
  position: relative;
}

.found, .exist {
  color: #000;
}

.found::before, .exist::before {
  content: "";
  position: absolute;
  inset: 0;
  animation: pop 0.25s var(--delay) ease-out backwards;
}

.exist::before {
  background: var(--exist);
  border-radius: 50%;
}

.found::before {
  background: var(--found);
  border-radius: 8px;
}

@keyframes pop {
  from { transform: scale(0); }
  70% { transform: scale(1.1); }
}
</style>
