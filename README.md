
# Mutos - Wordle-based online game using Vue 3

🎯 Play and try to find the word on https://mutosgame.vercel.app

-----------------  
  
## 🇬🇧 English description 🇺🇸

The project is an online game based on the famous word game Wordle (or Motus in French). The goal of the game is to find a word in a limited number of attempts, to help you in this task clues concerning the letters present as well as their positions will be revealed to you as your game progresses. This game is a personal project that I made in order to train on the Javascript framework Vue JS (in its version 3)

-----------------  
  
## 🇫🇷 Description en français 🥖
Le projet est un jeu en ligne basé sur le célèbre jeu de mots Wordle (ou Motus en français). Le but du jeu est de trouver un mot en un nombre limité de tentative, pour vous aider dans cette tache des indices concernant les lettres présentes ainsi que leurs positions vous seront révélé au fur et à mesure de votre partie. Ce jeu est un projet personnel que j'ai réalisé afin de m'entrainer sur le framework Javascript Vue JS (dans sa version 3).


-----------------  
  
## 🔧 Technologies used 🚀


[![](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/fr)
[![](https://img.shields.io/badge/npm-CB3837?style=for-the-badge&logo=npm&logoColor=white)](https://www.npmjs.com/)
[![](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)](https://vitejs.dev)
[![](https://img.shields.io/badge/Vue.js-35495E?style=for-the-badge&logo=vuedotjs&logoColor=4FC08D)](https://vuejs.org)
[![](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com)


-----------------  
  
## ⚙️ Running the projet 🚂
To run this projet just run the following command in your terminal : 
- Clone this repository using git clone : 
```bash
git clone https://github.com/rochesebastien/mutos.git
```  
- Install the depecencies : 
```bash
npm install or npm i
``` 
- Run the app in dev environnement : 
```bash
npm run dev 
``` 
- Build the app for production environnement : 
```bash
npm run build 
``` 
- Run the tests :
```bash
npm test
```

### French Words API
The words come from the [French Words API](https://github.com/rochesebastien/french_words_api); the game itself (puzzles, marks, tries, victory) is played by the two functions of `api/`, so the answer never reaches the browser before the end.

They need `FRENCH_WORDS_API_TOKEN`: copy `.env.example` to `.env.local`, and set the same variable on Vercel. `npm run dev` serves these functions too.

## 🎮 Game modes & options

- **Mot du jour** : one word a day, the same for everybody
- **Suite du jour** : 5 words a day, from 5 to 9 letters
- **Mots infinis** : random words, as long as you win
- **Paramètres** : dark theme, colorblind colors, AZERTY / QWERTY, timer, hard mode, word length and number of tries of the infinite mode

## 🏆 Credits 🤝

The inspiration for this project came from these sites which are similar projects at best

- https://www.tusmo.xyz
- https://sutom.nocle.fr

Don't hesitate to take a look 👋  

-----------------  

© Roche Sébastien - [Portfolio](https://sebastien-roche.fr) - [Linkedin](https://www.linkedin.com/in/sebasti1roche/)
