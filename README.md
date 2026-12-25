# قرآن کریم — النبراس اسلامک سینٹر (Al-Nibras Quran-e-Kareem)

15-Line Hafizi Quran-e-Kareem app built with React, TypeScript, Vite, and Tailwind CSS, featuring the Al-Nibras Islamic Center emblem and embedded 621-page Mushaf.

## Features

- **Home Screen (`ہوم`)**: Al-Nibras Islamic Center branding, Continue Reading card, Surah Al-Fatiha shortcut, 30 Paras access, Bookmarks count, and Khatam progress tracker.
- **Full-Screen Mushaf Reader (`تلاوت`)**: Tap to show/hide bars, right-to-left swipe navigation, Day / Sepia / Night paper modes, single and two-page spreads, Para drawer, and direct page jump (`1–621`).
- **30 Paras Index (`پارے`)**: Complete Arabic/Urdu Para list mapped to exact pages (`Surah Al-Fatiha` at Page 4, Paras 1–30 from Page 5 to 621) with search and completion tracking.
- **Bookmarks (`بُک مارکس`)**: Saved pages with optional notes stored locally in browser storage.
- **Settings (`سیٹنگز`)**: Reading theme, light/dark appearance, page turn direction, spread mode, and progress/bookmark reset controls.

## Assets Included

- `public/assets/aistudio/492899970_1179768757279140_7174227806058364044_n_620aec6a.jpg` (Al-Nibras Islamic Center logo — included in Git)
- `public/assets/aistudio/Quran-e-Kareem-15-Line-Full_937eb8a9.pdf` (41 MB, 621 pages — ignored in `.gitignore` so GitHub sync does not fail on payload size limits; after cloning from GitHub, copy this file into `public/assets/aistudio/` or commit it locally via Git / Git LFS)

## Run Locally After Downloading from GitHub

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Notes for Android

- **Quick use on Android**: Open the deployed site in Android Chrome, tap the menu (⋮), and select **Add to Home screen** / **Install app**.
- **Native Android APK (optional)**: This repository can be wrapped with [Capacitor](https://capacitorjs.com/) after cloning from GitHub (`npm run build` outputs the static web bundle to `dist/`).
