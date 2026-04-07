import Link from "next/link";
import { apiFootballGet } from "@/lib/api-football";

type Search = { date?: string };

function defaultDateString() {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

type FixtureRow = {
  fixture?: { id?: number; status?: { short?: string; long?: string } };
  teams?: {
    home?: { name?: string };
    away?: { name?: string };
  };
  goals?: { home?: number | null; away?: number | null };
  league?: { name?: string };
};

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const sp = await searchParams;
  const date = sp.date?.match(/^\d{4}-\d{2}-\d{2}$/)
    ? sp.date
    : defaultDateString();

  let missingKey = false;
  let errorMessage: string | null = null;
  let fixtures: FixtureRow[] = [];

  try {
    const env = await apiFootballGet<FixtureRow[]>("/fixtures", { date });
    fixtures = env.response ?? [];
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg.includes("API_SPORTS_KEY")) missingKey = true;
    else errorMessage = msg;
  }

  const finished = fixtures.filter(
    (f) => f.fixture?.status?.short === "FT" || f.fixture?.status?.short === "AET" || f.fixture?.status?.short === "PEN"
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <header className="mb-10">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          API-Football veri keşfi
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          <a
            href="https://www.api-football.com/"
            className="font-medium text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-400"
            target="_blank"
            rel="noreferrer"
          >
            API-Football
          </a>{" "}
          (v3,{" "}
          <code className="rounded bg-zinc-200 px-1 py-0.5 text-xs dark:bg-zinc-800">
            v3.football.api-sports.io
          </code>
          ) bitmiş maçlar için fikstür, olaylar, kadrolar, takım istatistikleri,
          oyuncu istatistikleri ve (varsa) tahmin uçları sunar. Bir tarih seçip
          maça tıklayarak ham JSON çıktılarına bakın.
        </p>
      </header>

      <form
        className="mb-8 flex flex-wrap items-end gap-3 rounded-xl border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/40"
        method="get"
        action="/"
      >
        <div className="flex flex-col gap-1">
          <label
            htmlFor="date"
            className="text-xs font-medium uppercase tracking-wide text-zinc-500"
          >
            Tarih (UTC gün)
          </label>
          <input
            id="date"
            name="date"
            type="date"
            defaultValue={date}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
        >
          Maçları listele
        </button>
      </form>

      {missingKey ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-100">
          <p className="font-medium">API anahtarı gerekli</p>
          <p className="mt-2">
            Proje kökünde{" "}
            <code className="rounded bg-amber-200/80 px-1 dark:bg-amber-900/80">
              .env.local
            </code>{" "}
            oluşturup şunu ekleyin:{" "}
            <code className="rounded bg-amber-200/80 px-1 dark:bg-amber-900/80">
              API_SPORTS_KEY=…
            </code>{" "}
            (değer{" "}
            <a
              href="https://dashboard.api-sports.io/"
              className="underline"
              target="_blank"
              rel="noreferrer"
            >
              api-sports dashboard
            </a>
            ’dan). Örnek için{" "}
            <code className="rounded bg-amber-200/80 px-1 dark:bg-amber-900/80">
              .env.local.example
            </code>{" "}
            dosyasına bakın.
          </p>
        </div>
      ) : null}

      {errorMessage ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          {errorMessage}
        </div>
      ) : null}

      {!missingKey && !errorMessage ? (
        <>
          <p className="mb-3 text-sm text-zinc-600 dark:text-zinc-400">
            <span className="font-medium text-zinc-800 dark:text-zinc-200">
              {date}
            </span>{" "}
            için toplam {fixtures.length} fikstür; biten (FT / AET / PEN):{" "}
            <span className="font-mono">{finished.length}</span>
          </p>
          {finished.length === 0 ? (
            <p className="text-sm text-zinc-500">
              Bu tarihte biten maç yok veya lig kapsamınızda veri yok. Başka bir
              gün deneyin.
            </p>
          ) : (
            <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950">
              {finished.slice(0, 40).map((f) => {
                const id = f.fixture?.id;
                if (id == null) return null;
                const h = f.teams?.home?.name ?? "?";
                const a = f.teams?.away?.name ?? "?";
                const g = f.goals;
                const score =
                  g != null ? `${g.home ?? "?"} — ${g.away ?? "?"}` : "";
                return (
                  <li key={id}>
                    <Link
                      href={`/match/${id}`}
                      className="flex flex-col gap-0.5 px-4 py-3 transition-colors hover:bg-zinc-50 sm:flex-row sm:items-center sm:justify-between dark:hover:bg-zinc-900"
                    >
                      <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {h} <span className="text-zinc-400">vs</span> {a}
                        {score ? (
                          <span className="ml-2 font-mono text-zinc-600 dark:text-zinc-400">
                            {score}
                          </span>
                        ) : null}
                      </span>
                      <span className="text-xs text-zinc-500">
                        {f.league?.name ?? ""} · #{id}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          {finished.length > 40 ? (
            <p className="mt-3 text-xs text-zinc-500">
              İlk 40 biten maç gösteriliyor; daraltmak için farklı tarih seçin.
            </p>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
