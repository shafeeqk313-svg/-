# قرآن کریم — النبراس اسلامک سینٹر (Al-Nibras Quran-e-Kareem)

15-Line Hafizi Quran-e-Kareem app built for Android (via Capacitor + GitHub Actions APK builder) and web, featuring the Al-Nibras Islamic Center emblem and 621-page Mushaf index.

## Download the Android APK from GitHub

This repository includes an automatic **Build Android APK** workflow (`.github/workflows/build-apk.yml`):

1. Push this project to GitHub.
2. Add the 621-page file `Quran-e-Kareem-15-Line-Full_937eb8a9.pdf` inside `public/assets/aistudio/` on GitHub (via `git push`, GitHub Desktop, or GitHub web upload — it is excluded from `.gitignore` only during the initial AI Studio sync to stay under the API request size limit).
3. Open the **Actions** tab on GitHub and wait for **Build Android APK** to finish (or click **Run workflow**).
4. Open the **Releases** section on the right side of your GitHub repository and tap **`Quran-e-Kareem-Al-Nibras.apk`** to download and install directly on your Android phone.

## Features

- **Home Screen (`ہوم`)**: Al-Nibras Islamic Center branding, Continue Reading card, Surah Al-Fatiha shortcut, 30 Paras access, Bookmarks count, and Khatam progress tracker.
- **Full-Screen Mushaf Reader (`تلاوت`)**: Tap to show/hide bars, right-to-left swipe navigation, Day / Sepia / Night paper modes, single and two-page spreads, Para drawer, and direct page jump (`1–621`).
- **30 Paras Index (`پارے`)**: Complete Arabic/Urdu Para list mapped to exact pages (`Surah Al-Fatiha` at Page 4, Paras 1–30 from Page 5 to 621) with search and completion tracking.
- **Bookmarks (`بُک مارکس`)**: Saved pages with optional notes stored locally.
- **Settings (`سیٹنگز`)**: Reading theme, light/dark appearance, page turn direction, spread mode, and progress/bookmark reset controls.

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
