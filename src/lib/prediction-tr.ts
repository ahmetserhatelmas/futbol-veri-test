/** Tahmin / karşılaştırma API anahtarları için Türkçe açıklamalar */

export function trPredictionKey(key: string): string {
  const m: Record<string, string> = {
    winner: "Tahmin edilen galip",
    win_or_draw: "Ev beraberlik veya galibiyet",
    under_over: "Alt / üst (gol sayısı)",
    goals: "Gol beklentisi (model)",
    advice: "Özet tavsiye",
    percent: "Sonuç olasılıkları (%)",
  };
  return m[key] ?? key.replace(/_/g, " ");
}

export function trComparisonKey(key: string): string {
  const m: Record<string, string> = {
    form: "Form (son maçlar)",
    att: "Hücum gücü",
    def: "Savunma",
    poisson_distribution: "Poisson dağılımı",
    h2h: "Yüz yüze (H2H) geçmişi",
    goals: "Gol üretimi",
    total: "Genel üstünlük (API skoru)",
  };
  return m[key] ?? key.replace(/_/g, " ");
}

export function parsePercentString(v: unknown): number | null {
  if (v === null || v === undefined) return null;
  const s = String(v).replace("%", "").replace(",", ".").trim();
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : null;
}
