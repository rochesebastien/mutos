<script setup>
import { computed, reactive, ref, watch } from 'vue';
import Grid from '../Grid.vue';
import Result from '../Result.vue';
import Repository from '../../data/Repository';
import { load, save } from '../../data/storage';
import { addDayResult, toEmojis } from '../../data/rules';

const puzzle = ref(null);
const error = ref(false);
const result = ref(null);
const stats = ref(load('stats'));
const game = reactive({ id: null, guesses: [], time: 0 });
const attempt = ref(0);

Repository.getDay()
  .then(day => {
    const saved = load('day');
    if (saved.id === day.id) Object.assign(game, saved);
    game.id = day.id;
    puzzle.value = day;
  })
  .catch(e => {
    console.error('Impossible de récupérer le mot du jour', e);
    error.value = true;
  });

watch(game, () => { if (game.id) save('day', game) });

const date = computed(() => game.id.split(':')[1]);

function finished(end) {
  result.value = end;
  stats.value = addDayResult(stats.value, date.value, end.status === 'won');
  save('stats', stats.value);
}

function restart() {
  game.guesses = [];
  attempt.value++;
}

const share = computed(() => {
  const score = result.value.status === 'won' ? game.guesses.length : 'X';
  const day = date.value.split('-').reverse().join('/');
  return `Mutos ${day} ${score}/${puzzle.value.tries}\n${toEmojis(result.value.marks)}\n${location.origin}`;
});
</script>

<template>
  <h1>Mot du jour</h1>
  <Grid v-if="puzzle" :key="attempt" :puzzle="puzzle" :saved="game.guesses" v-model:time="game.time"
    @guess="game.guesses = $event" @finished="finished" @expired="restart">
    <Result v-if="result" :won="result.status == 'won'" :solution="result.solution" :share="share"
      :title="result.status == 'won' ? `Bien joué, c'est gagné !` : `C'est perdu…`" :stats="[
        ['Parties', stats.played],
        ['Victoires', `${Math.round(100 * stats.won / stats.played)} %`],
        ['Série', stats.streak],
        ['Record', stats.best],
      ]">
      <p>Prochain mot à minuit !</p>
    </Result>
  </Grid>
  <h2 v-else>{{ error ? 'Le mot du jour est indisponible, réessayez plus tard' : 'Chargement' }}</h2>
</template>
