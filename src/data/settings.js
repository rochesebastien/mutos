import { reactive, watchEffect } from 'vue';
import { load, save } from './storage';

// Première valeur = valeur par défaut
export const CHOICES = {
  theme: ['auto', 'light', 'dark'],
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

const systemDark = matchMedia('(prefers-color-scheme: dark)');
const system = reactive({ dark: systemDark.matches });
systemDark.addEventListener('change', (event) => { system.dark = event.matches });

watchEffect(() => {
  const dark = settings.theme === 'dark' || (settings.theme === 'auto' && system.dark);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.documentElement.dataset.contrast = settings.contrast;
});
watchEffect(() => save('settings', settings));
