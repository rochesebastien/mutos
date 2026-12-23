<script setup>
import { computed, reactive, ref, watch } from 'vue';
import Button from '../Button.vue';
import Grid from '../Grid.vue';
import Result from '../Result.vue';
import Repository from '../../data/Repository';
import { settings } from '../../data/settings';
import { load, save } from '../../data/storage';

const error = ref(false);
const loading = ref(false);
const result = ref(null);
const best = ref(load('infinite').best ?? 0);
// score : mots trouvés d'affilée ; counted : le mot en cours est déjà dans le score
const game = reactive({ puzzle: null, guesses: [], time: 0, score: 0, counted: false, ...load('infinite').game });

watch([game, best], () => save('infinite', { game, best: best.value }));

async function next() {
  if (loading.value) return;
  loading.value = true;
  error.value = false;
  try {
    const length = settings.length || 5 + Math.floor(Math.random() * 5);
    const puzzle = await Repository.getInfinite(length, settings.tries);
    const lost = result.value?.status === 'lost';
    Object.assign(game, { puzzle, guesses: [], time: 0, counted: false }, lost && { score: 0 });
    result.value = null;
  } catch (e) {
    console.error('Impossible de récupérer un mot', e);
    error.value = true;
  } finally {
    loading.value = false;
  }
}

function finished(end) {
  result.value = end;
  if (end.status !== 'won' || game.counted) return;
  game.counted = true;
  game.score++;
  best.value = Math.max(best.value, game.score);
}

// Un mot déjà commencé se termine avec ses propres réglages, sinon on applique les nouveaux
const outdated = !game.puzzle || (!game.guesses.length
  && (game.puzzle.tries !== settings.tries || (settings.length && game.puzzle.length !== settings.length)));
if (outdated) {
  game.puzzle = null;
  next();
}

const won = computed(() => result.value.status === 'won');
</script>

<template>
  <h1>Mots infinis</h1>
  <template v-if="game.puzzle">
    <p class="score">Mots d'affilée : <b>{{ game.score }}</b> — Record : <b>{{ best }}</b></p>
    <Grid :key="game.puzzle.id" :puzzle="game.puzzle" :saved="game.guesses" v-model:time="game.time"
      @guess="game.guesses = $event" @finished="finished" @expired="next">
      <Result v-if="result" :won="won" :solution="result.solution" :title="won ? 'Vous avez trouvé le mot !' : `C'est perdu…`">
        <p v-if="error">Connexion impossible, réessayez</p>
        <Button :value="loading ? 'Chargement' : won ? 'Mot suivant' : 'Recommencer'" @click="next" />
      </Result>
    </Grid>
  </template>
  <template v-else>
    <h2>{{ error ? 'Aucun mot disponible pour le moment' : 'Chargement' }}</h2>
    <Button v-if="error" value="Réessayer" @click="next" />
  </template>
</template>

<style scoped>
.score{
  text-align: center;
}
b{
  color: var(--accent-text);
}
</style>
