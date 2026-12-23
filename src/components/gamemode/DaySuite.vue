<script setup>
import { computed, reactive, ref, watch } from 'vue';
import Button from '../Button.vue';
import Grid from '../Grid.vue';
import Result from '../Result.vue';
import Repository from '../../data/Repository';
import { load, save } from '../../data/storage';

const suite = ref(null);
const error = ref(false);
const result = ref(null);
// scores : nombre d'essais de chaque mot trouvé
const game = reactive({ id: null, step: 0, scores: [], guesses: [], time: 0 });
const attempt = ref(0);

Repository.getSuite()
  .then(puzzles => {
    const saved = load('suite');
    if (saved.id === puzzles[0].id && puzzles[saved.step]) Object.assign(game, saved);
    game.id = puzzles[0].id;
    suite.value = puzzles;
  })
  .catch(e => {
    console.error('Impossible de récupérer la suite du jour', e);
    error.value = true;
  });

watch(game, () => { if (game.id) save('suite', game) });

const isLast = computed(() => game.step === suite.value.length - 1);
const found = computed(() => game.scores.length + (result.value?.status === 'won' ? 1 : 0));

function next() {
  game.scores.push(game.guesses.length);
  game.guesses = [];
  game.step++;
  result.value = null;
}

function restart() {
  game.guesses = [];
  attempt.value++;
}

const title = computed(() => {
  if (result.value.status === 'lost') return "C'est perdu…";
  return isLast.value ? 'Bravo, suite terminée !' : 'Vous avez trouvé le mot !';
});
const over = computed(() => result.value.status === 'lost' || isLast.value);
const share = computed(() => {
  if (!over.value) return undefined;
  const day = game.id.split(':')[1].split('-').reverse().join('/');
  const steps = suite.value.map((_, i) => (i < found.value ? '🟧' : i === game.step ? '🔴' : '⬜')).join('');
  return `Mutos, suite du ${day} ${found.value}/${suite.value.length}\n${steps}\n${location.origin}`;
});
</script>

<template>
  <h1>Suite du jour</h1>
  <template v-if="suite">
    <ol class="steps" :aria-label="`Mot ${game.step + 1} sur ${suite.length}`">
      <li v-for="(puzzle, i) in suite" :key="puzzle.id" :class="{ done: i < found, now: i == game.step && !result }">
        {{ puzzle.length }}
      </li>
    </ol>
    <Grid :key="`${game.step}-${attempt}`" :puzzle="suite[game.step]" :saved="game.guesses" v-model:time="game.time"
      @guess="game.guesses = $event" @finished="result = $event" @expired="restart">
      <Result v-if="result" :won="result.status == 'won'" :title="title" :solution="result.solution" :share="share"
        :stats="over ? [['Mots trouvés', `${found}/${suite.length}`]] : undefined">
        <Button v-if="!over" value="Mot suivant" @click="next" />
        <p v-else>Prochaine suite à minuit !</p>
      </Result>
    </Grid>
  </template>
  <h2 v-else>{{ error ? 'La suite du jour est indisponible, réessayez plus tard' : 'Chargement' }}</h2>
</template>

<style scoped>
.steps{
  display: flex;
  justify-content: center;
  gap: 8px;
  list-style: none;
}
.steps li{
  width: 32px;
  height: 32px;
  display: flex;
  justify-content: center;
  align-items: center;
  border: 3px solid var(--ink);
  border-radius: 8px;
}
.done{
  background: var(--found);
  color: #000;
}
.now{
  background: var(--exist);
  color: #000;
  border-radius: 50% !important;
}
</style>
