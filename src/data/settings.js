import { reactive, watchEffect } from 'vue';
import { load, save } from './storage';

// Première valeur = valeur par défaut
export const CHOICES = {
  theme: ['light', 'dark'],
  contrast: [false, true],
  keyboard: ['azerty', 'qwerty'],
  chrono: [true, false],
  hard: [false, true],
  length: [6, 5, 7, 8, 9, 0], // 0 = au hasard
  tries: [6, 4, 5, 7, 8],
};

const saved = load('settings');
export const settings = reactive(Object.fromEntries(
  Object.entries(CHOICES).map(([key, values]) => [key, values.includes(saved[key]) ? saved[key] : values[0]])
));

watchEffect(() => {
  document.documentElement.dataset.theme = settings.theme;
  document.documentElement.dataset.contrast = settings.contrast;
});
watchEffect(() => save('settings', settings));
