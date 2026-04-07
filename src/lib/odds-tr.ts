/** Yaygın bahis market adları — API İngilizce döner; arayüzde Türkçe gösterilir. */

export function trBetMarket(name: string | undefined): string {
  if (!name) return "Bahis türü";
  const m: Record<string, string> = {
    "Match Winner": "Maç sonucu (1-X-2)",
    "Home/Away": "Ev / Deplasman (beraberlik yok)",
    "Second Half Winner": "İkinci yarı kazananı",
    "Asian Handicap": "Asya handikapı",
    "Goals Over/Under": "Alt / üst gol",
    "Goals Over/Under First Half": "İlk yarı alt / üst gol",
    "HT/FT Double": "Devre / maç çifte şans",
    "Both Teams Score": "Karşılıklı gol",
    "Handicap Result": "Handikaplı sonuç",
    "Exact Score": "Kesin skor",
    "Correct Score": "Kesin skor",
    "Double Chance": "Çifte şans",
    "Draw No Bet": "Beraberlikte iade",
    "Total - Home": "Toplam — ev",
    "Total - Away": "Toplam — deplasman",
    "Team To Score First": "İlk golü atan",
    "Team To Score Last": "Son golü atan",
    "Odd/Even": "Tek / çift",
    "Anytime Goal Scorer": "Herhangi bir zamanda gol",
    "First Goalscorer": "İlk golü atan oyuncu",
    "Last Goalscorer": "Son golü atan oyuncu",
    "Corners Over Under": "Korner alt / üst",
    "Cards Over/Under": "Kart alt / üst",
    "Yellow Cards Over/Under": "Sarı kart alt / üst",
    "Red Cards Over/Under": "Kırmızı kart alt / üst",
    "Shots on Goal": "İsabetli şut",
    "Total Shots": "Toplam şut",
  };
  return m[name] ?? name;
}

export function trSelectionLabel(
  value: string | undefined,
  homeName: string,
  awayName: string
): string {
  if (!value) return "—";
  const v = value.trim();
  if (v === "Home") return `Ev (${homeName})`;
  if (v === "Away") return `Dep (${awayName})`;
  if (v === "Draw") return "Beraberlik";
  return v;
}
