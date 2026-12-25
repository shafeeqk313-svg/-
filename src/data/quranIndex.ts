export interface ParaInfo {
  number: number;
  name: string;
  transliteration: string;
  pdfPageIndex: number; // internal 0-based index
}

export interface QuranIndexConfig {
  totalPdfPages: number;
  surahFatihaIndex: number; // internal 0-based index (Page 4)
  paras: ParaInfo[];
}

export const DEFAULT_TOTAL_PDF_PAGES = 621;
export const DEFAULT_SURAH_FATIHA_INDEX = 3; // Page 4

export const BUNDLED_QURAN_ASSET_URL =
  '/assets/aistudio/Quran-e-Kareem-15-Line-Full_937eb8a9.pdf';
export const CENTER_LOGO_URL =
  '/assets/aistudio/492899970_1179768757279140_7174227806058364044_n_620aec6a.jpg';

export const DEFAULT_PARAS: ParaInfo[] = [
  { number: 1, name: 'الم', transliteration: 'Alif Lam Meem', pdfPageIndex: 4 },
  { number: 2, name: 'سيقول', transliteration: 'Sayaqool', pdfPageIndex: 24 },
  { number: 3, name: 'تلك الرسل', transliteration: 'Tilkal Rusul', pdfPageIndex: 44 },
  { number: 4, name: 'لن تنالوا', transliteration: 'Lan Tanaaloo', pdfPageIndex: 64 },
  { number: 5, name: 'والمحصنت', transliteration: 'Wal Muhsanat', pdfPageIndex: 84 },
  { number: 6, name: 'لا يحب الله', transliteration: 'La Yuhibbullah', pdfPageIndex: 104 },
  { number: 7, name: 'واذا سمعوا', transliteration: 'Wa Iza Samiu', pdfPageIndex: 124 },
  { number: 8, name: 'ولو اننا', transliteration: 'Wa Lau Annana', pdfPageIndex: 144 },
  { number: 9, name: 'قال الملأ', transliteration: 'Qalal Malao', pdfPageIndex: 164 },
  { number: 10, name: 'واعلموا', transliteration: "Wa A'lamu", pdfPageIndex: 184 },
  { number: 11, name: 'يعتذرون', transliteration: 'Yatazeroon', pdfPageIndex: 204 },
  { number: 12, name: 'وما من دابة', transliteration: "Wa Mamin Da'abbat", pdfPageIndex: 224 },
  { number: 13, name: 'وما ابرئ', transliteration: 'Wa Ma Ubrioo', pdfPageIndex: 244 },
  { number: 14, name: 'ربما', transliteration: 'Rubama', pdfPageIndex: 264 },
  { number: 15, name: 'سبحن الذي', transliteration: 'Subhanallazi', pdfPageIndex: 284 },
  { number: 16, name: 'قال الم', transliteration: 'Qal Alam', pdfPageIndex: 304 },
  { number: 17, name: 'اقترب للناس', transliteration: 'Iqtaraba Linnaas', pdfPageIndex: 324 },
  { number: 18, name: 'قد افلح', transliteration: 'Qadd Aflaha', pdfPageIndex: 344 },
  { number: 19, name: 'وقال الذين', transliteration: 'Wa Qalallazina', pdfPageIndex: 364 },
  { number: 20, name: 'امن خلق', transliteration: 'Amman Khalaqa', pdfPageIndex: 384 },
  { number: 21, name: 'اتل ما اوحي', transliteration: 'Utlu Ma Oohi', pdfPageIndex: 404 },
  { number: 22, name: 'ومن يقنت', transliteration: 'Wa Man Yaqnut', pdfPageIndex: 424 },
  { number: 23, name: 'ومالي', transliteration: 'Wa Mali', pdfPageIndex: 444 },
  { number: 24, name: 'فمن اظلم', transliteration: 'Faman Azlamu', pdfPageIndex: 464 },
  { number: 25, name: 'اليه يرد', transliteration: 'Ilayhi Yuraddu', pdfPageIndex: 484 },
  { number: 26, name: 'حم', transliteration: 'Ha Meem', pdfPageIndex: 504 },
  { number: 27, name: 'قال فما خطبكم', transliteration: 'Qala Fama Khatbukum', pdfPageIndex: 524 },
  { number: 28, name: 'قد سمع الله', transliteration: 'Qad Sami Allah', pdfPageIndex: 544 },
  { number: 29, name: 'تبرك الذي', transliteration: 'Tabarakallazi', pdfPageIndex: 564 },
  { number: 30, name: 'عم يتساءلون', transliteration: "Amma Yatasa'aloon", pdfPageIndex: 584 },
];

export const DEFAULT_QURAN_INDEX: QuranIndexConfig = {
  totalPdfPages: DEFAULT_TOTAL_PDF_PAGES,
  surahFatihaIndex: DEFAULT_SURAH_FATIHA_INDEX,
  paras: DEFAULT_PARAS,
};

export function getParaForPageIndex(
  pageIndex: number,
  paras: ParaInfo[]
): ParaInfo | null {
  if (paras.length === 0) return null;
  if (pageIndex < paras[0].pdfPageIndex) return null;
  let active = paras[0];
  for (const para of paras) {
    if (para.pdfPageIndex <= pageIndex) {
      active = para;
    } else {
      break;
    }
  }
  return active;
}

export function getParaEndIndex(
  paraNumber: number,
  paras: ParaInfo[],
  totalPdfPages: number
): number {
  const idx = paras.findIndex((p) => p.number === paraNumber);
  if (idx === -1) return Math.max(0, totalPdfPages - 1);
  if (idx === paras.length - 1) return Math.max(paras[idx].pdfPageIndex, totalPdfPages - 1);
  return Math.max(paras[idx].pdfPageIndex, paras[idx + 1].pdfPageIndex - 1);
}

export function getUrduLocationLabel(
  pageIndex: number,
  config: QuranIndexConfig
): string {
  if (pageIndex < config.surahFatihaIndex) {
    return pageIndex === 0 ? 'سرِ ورق' : `ابتدائی صفحہ ${pageIndex + 1}`;
  }
  if (pageIndex === config.surahFatihaIndex) {
    return 'سورۃ الفاتحہ';
  }
  const para = getParaForPageIndex(pageIndex, config.paras);
  if (!para) return `صفحہ ${pageIndex + 1}`;
  return `پارہ ${para.number} · ${para.name}`;
}
