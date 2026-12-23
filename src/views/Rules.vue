<script>
import Button from '../components/Button.vue';

export default {
  components: {
    Button
  }
}

</script>

<template>
  <div class="rules_ctn">

    <p>Bienvenue sur   <b>Mutos</b>, la version en ligne de Motus (ou Wordle en anglais). Le but est simple, vous avez un mot et vous devez le <b>trouver</b> !</p>
    <p>Pour y arriver, vous devez écrire n’importe quel mot <b>existant</b>, qui comporte le   <b>même nombre de lettres</b>, et <b>qui commence par la même lettre</b> dans une grille. Le jeu vous donnera alors des <b>indices</b> pour accélérer le jeu : </p>

    
    <p><i class="exist"></i> : Cette lettre <b>est dans le mot</b>, mais elle <b>n’est pas à la même position</b>.</p>
    <p><i class="found"></i> : Cette lettre est dans le mot et <b>à la même position</b>. </p>
    <p><i></i> : La lettre <b>n’est pas dans le mot</b>.</p>

    <p>⚠️ Mais attention, votre nombre d’essais est <b>limité</b>, si vous n’avez pas trouvé le mot à la fin de la grille, vous avez <b>perdu</b> la partie …</p>
    <p>📅 Le <b>mot du jour</b> et la <b>suite du jour</b> (5 mots, de 5 à 9 lettres) sont les mêmes pour tout le monde et changent <b>à minuit</b>. Les <b>mots infinis</b> s’enchaînent tant que vous gagnez.</p>
    <Button :value="`C'est compris !`" :link="'/'"></Button>
  </div>
</template>

<style scoped>
.rules_ctn{
  width: min(1130px, 100%);
  background: var(--panel);
  border: 1px solid #E95838;
  padding: clamp(20px, 5vw, 50px);
  border-radius: 8px;
}
p{
  width: 100%;
  margin: 10px auto;
  font-size: clamp(16px, 2.5vw, 20px);
}

b{
  color: var(--accent-text);
}

i{
  display: inline-block;
  width: 1.2em;
  height: 1.2em;
  vertical-align: -0.25em;
  border: 2px solid var(--ink);
  border-radius: 4px;
}
.found{
  background: var(--found);
  border-color: transparent;
}
.exist{
  background: var(--exist);
  border-color: transparent;
  border-radius: 50%;
}
</style>
