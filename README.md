# Python Snake

Gra Snake w przeglądarce (React + Vite). Steruj wężem strzałkami lub WASD i zbieraj znaki fragmentu kodu Python **w dokładnej kolejności**. Zły znak = Game Over.

## Uruchomienie lokalnie

```bash
npm install
npm run dev
```

Otwórz adres wyświetlony w terminalu (zwykle `http://localhost:5173`).

## Build produkcyjny

```bash
npm run build
npm run preview
```

## Deploy na Netlify

Repozytorium można podpiąć do Netlify — build command: `npm run build`, publish directory: `dist`.

## Sterowanie

- **Strzałki** lub **WASD** — kierunek ruchu
- **Spacja** / **Enter** — start / restart po Game Over

## Mechanika

- Plansza (~70% ekranu) + panel kodu (~30%)
- Na planszy widoczne są 2–5 liter: następny wymagany znak + rozpraszacze
- +10 pkt za poprawny znak, bonus za ukończenie poziomu
- Każdy poziom generuje dłuższy fragment kodu Python
