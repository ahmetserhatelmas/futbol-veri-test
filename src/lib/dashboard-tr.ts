/** API-Football İngilizce etiketlerini Türkçe karşılıklarına çevirir; bilinmeyen metin aynen kalır. */

export function trStatusShort(code: string | undefined): string {
  if (!code) return "—";
  const m: Record<string, string> = {
    TBD: "Tarih belirlenecek",
    NS: "Başlamadı",
    "1H": "İlk yarı",
    HT: "Devre arası",
    "2H": "İkinci yarı",
    ET: "Uzatmalar",
    BT: "Ara (uzatma)",
    P: "Penaltılar",
    SUSP: "Askıya alındı",
    INT: "Kesintili",
    FT: "Maç bitti",
    AET: "Uzatmalar sonrası bitti",
    PEN: "Penaltılarla bitti",
    PST: "Ertelendi",
    CANC: "İptal",
    ABD: "Terk",
    AWD: "Hükmen (çekilme)",
    WO: "Hükmen (gelmeme)",
    LIVE: "Canlı",
  };
  return m[code] ?? code;
}

export function trPlayerPos(pos: string | undefined): string {
  if (!pos) return "—";
  const m: Record<string, string> = {
    G: "Kaleci",
    D: "Defans",
    M: "Orta saha",
    F: "Forvet",
  };
  return m[pos] ?? pos;
}

export function trEventType(type: string | undefined): string {
  if (!type) return "Olay";
  const m: Record<string, string> = {
    Goal: "Gol",
    Card: "Kart",
    subst: "Oyuncu değişikliği",
    Var: "VAR",
    "Goal cancelled": "İptal edilen gol",
  };
  return m[type] ?? type;
}

export function trEventDetail(detail: string | undefined): string {
  if (!detail) return "—";
  const m: Record<string, string> = {
    "Normal Goal": "Normal gol",
    "Own Goal": "Kendi kalesine",
    Penalty: "Penaltı",
    "Missed Penalty": "Kaçan penaltı",
    "Yellow Card": "Sarı kart",
    "Red Card": "Kırmızı kart",
    "Second Yellow card": "İkinci sarı → kırmızı",
    Substitution: "Oyuncu değişikliği",
    "Penalty Confirmed": "Penaltı onaylandı",
    "Penalty cancelled": "Penaltı iptal",
    "Goal cancelled": "Gol iptal",
  };
  return m[detail] ?? detail;
}

export function trStatType(type: string | undefined): string {
  if (!type) return "—";
  const m: Record<string, string> = {
    "Shots on Goal": "İsabetli şut",
    "Shots off Goal": "İsabetsiz şut",
    "Total Shots": "Toplam şut",
    "Blocked Shots": "Bloke şut",
    "Shots insidebox": "Ceza sahası içi şut",
    "Shots outsidebox": "Ceza sahası dışı şut",
    Fouls: "Faul",
    "Corner Kicks": "Korner",
    Offsides: "Ofsayt",
    "Ball Possession": "Topa sahip olma",
    "Yellow Cards": "Sarı kart",
    "Red Cards": "Kırmızı kart",
    "Goalkeeper Saves": "Kaleci kurtarışı",
    "Total passes": "Toplam pas",
    "Passes accurate": "İsabetli pas",
    "Passes %": "Pas isabeti",
    "expected_goals": "Beklenen gol (xG)",
    "goals_prevented": "Önlenen gol",
  };
  return m[type] ?? type;
}

export function formatDateTr(iso: string | undefined): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat("tr-TR", {
      dateStyle: "long",
      timeStyle: "short",
      timeZone: "UTC",
    }).format(d) + " (UTC)";
  } catch {
    return iso;
  }
}

export function displayValue(v: unknown): string {
  if (v === null || v === undefined) return "—";
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
}
