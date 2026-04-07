import Image from "next/image";
import {
  parsePercentString,
  trComparisonKey,
  trPredictionKey,
} from "@/lib/prediction-tr";
import { displayValue, formatDateTr } from "@/lib/dashboard-tr";

type TeamRef = { id?: number; name?: string; logo?: string };

function TeamChip({ team, label }: { team?: TeamRef; label: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900/60">
      {team?.logo ? (
        <Image
          src={team.logo}
          alt=""
          width={28}
          height={28}
          className="rounded-md object-contain"
          unoptimized
        />
      ) : (
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-200 text-xs font-bold text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300">
          {label.slice(0, 1)}
        </div>
      )}
      <span className="max-w-[140px] truncate text-sm font-medium text-zinc-900 dark:text-zinc-50">
        {team?.name ?? label}
      </span>
    </div>
  );
}

/** Ev — beraberlik — deplasman üçlü olasılık çubuğu */
function OutcomeProbabilityBar({
  homePct,
  drawPct,
  awayPct,
  homeLabel,
  awayLabel,
}: {
  homePct: number;
  drawPct: number;
  awayPct: number;
  homeLabel: string;
  awayLabel: string;
}) {
  const sum = homePct + drawPct + awayPct;
  const scale = sum > 0 ? 100 / sum : 1;
  const wH = homePct * scale;
  const wD = drawPct * scale;
  const wA = awayPct * scale;

  return (
    <div className="space-y-3">
      <div className="flex h-10 overflow-hidden rounded-xl border border-zinc-200/80 shadow-inner dark:border-zinc-700">
        <div
          className="flex items-center justify-center bg-emerald-600/95 text-[11px] font-semibold text-white dark:bg-emerald-600"
          style={{ width: `${wH}%`, minWidth: wH > 8 ? undefined : 0 }}
          title={`${homeLabel}: %${homePct.toFixed(0)}`}
        >
          {wH >= 12 ? `${Math.round(homePct)}%` : ""}
        </div>
        <div
          className="flex items-center justify-center bg-amber-500/95 text-[11px] font-semibold text-amber-950 dark:bg-amber-500"
          style={{ width: `${wD}%`, minWidth: wD > 8 ? undefined : 0 }}
          title={`Beraberlik: %${drawPct.toFixed(0)}`}
        >
          {wD >= 12 ? `${Math.round(drawPct)}%` : ""}
        </div>
        <div
          className="flex items-center justify-center bg-sky-600/95 text-[11px] font-semibold text-white dark:bg-sky-600"
          style={{ width: `${wA}%`, minWidth: wA > 8 ? undefined : 0 }}
          title={`${awayLabel}: %${awayPct.toFixed(0)}`}
        >
          {wA >= 12 ? `${Math.round(awayPct)}%` : ""}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        <div>
          <p className="font-medium text-emerald-700 dark:text-emerald-400">
            Ev ({homeLabel})
          </p>
          <p className="font-mono text-sm text-zinc-800 dark:text-zinc-200">
            %{homePct.toFixed(1)}
          </p>
        </div>
        <div>
          <p className="font-medium text-amber-700 dark:text-amber-400">
            Beraberlik
          </p>
          <p className="font-mono text-sm text-zinc-800 dark:text-zinc-200">
            %{drawPct.toFixed(1)}
          </p>
        </div>
        <div>
          <p className="font-medium text-sky-700 dark:text-sky-400">
            Deplasman ({awayLabel})
          </p>
          <p className="font-mono text-sm text-zinc-800 dark:text-zinc-200">
            %{awayPct.toFixed(1)}
          </p>
        </div>
      </div>
    </div>
  );
}

function ComparisonMetricRow({
  label,
  homeLabel,
  awayLabel,
  homeRaw,
  awayRaw,
}: {
  label: string;
  homeLabel: string;
  awayLabel: string;
  homeRaw: unknown;
  awayRaw: unknown;
}) {
  const hp = parsePercentString(homeRaw);
  const ap = parsePercentString(awayRaw);
  const hasBar =
    hp != null && ap != null && hp >= 0 && ap >= 0 && hp + ap > 0;
  const leftPct = hasBar ? (hp! / (hp! + ap!)) * 100 : 50;

  return (
    <div className="rounded-xl border border-zinc-100 bg-white/60 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-950/40">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
          {label}
        </span>
      </div>
      <div className="mb-2 flex justify-between text-xs font-mono text-zinc-600 dark:text-zinc-400">
        <span className="max-w-[42%] truncate text-emerald-700 dark:text-emerald-400">
          {displayValue(homeRaw)} · {homeLabel}
        </span>
        <span className="max-w-[42%] truncate text-right text-sky-700 dark:text-sky-400">
          {awayLabel} · {displayValue(awayRaw)}
        </span>
      </div>
      {hasBar ? (
        <div className="flex h-2.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
          <div
            className="bg-emerald-600 dark:bg-emerald-500"
            style={{ width: `${leftPct}%` }}
          />
          <div
            className="bg-sky-600 dark:bg-sky-500"
            style={{ width: `${100 - leftPct}%` }}
          />
        </div>
      ) : (
        <p className="text-[11px] text-zinc-500">
          Yüzde formatı yok; ham değerler yukarıda.
        </p>
      )}
    </div>
  );
}

function H2HRow({ item, index }: { item: Record<string, unknown>; index: number }) {
  const teams = (item.teams ?? {}) as {
    home?: TeamRef;
    away?: TeamRef;
  };
  const goals = (item.goals ?? {}) as { home?: number | null; away?: number | null };
  const fixture = (item.fixture ?? {}) as { date?: string };
  const league = (item.league ?? {}) as { name?: string };

  return (
    <tr className="border-b border-zinc-100 text-sm dark:border-zinc-800">
      <td className="py-2.5 pr-2 font-mono text-[11px] text-zinc-500">
        {index + 1}
      </td>
      <td className="py-2.5 pr-3 text-xs text-zinc-500">
        {fixture.date ? formatDateTr(fixture.date) : "—"}
      </td>
      <td className="py-2.5 pr-2 text-zinc-800 dark:text-zinc-200">
        {teams.home?.name ?? "—"}
      </td>
      <td className="py-2.5 px-2 text-center font-mono text-xs font-semibold">
        {goals.home ?? "—"} : {goals.away ?? "—"}
      </td>
      <td className="py-2.5 pl-2 text-zinc-800 dark:text-zinc-200">
        {teams.away?.name ?? "—"}
      </td>
      <td className="hidden py-2.5 pl-2 text-xs text-zinc-500 sm:table-cell">
        {league.name ?? ""}
      </td>
    </tr>
  );
}

export function PredictionsPanel({
  predRoot,
  homeName,
  awayName,
}: {
  predRoot: Record<string, unknown>;
  homeName: string;
  awayName: string;
}) {
  const apiTeams = (predRoot.teams ?? {}) as {
    home?: TeamRef;
    away?: TeamRef;
  };
  const predictions = (predRoot.predictions ?? {}) as Record<string, unknown>;
  const comparison = (predRoot.comparison ?? {}) as Record<string, unknown>;
  const h2h = Array.isArray(predRoot.h2h)
    ? (predRoot.h2h as Record<string, unknown>[])
    : [];

  const topLevelKeys = Object.keys(predRoot).filter(
    (k) => predRoot[k] != null && predRoot[k] !== ""
  );

  const winner = predictions.winner as
    | { id?: number; name?: string; comment?: string | null }
    | undefined;
  const percent = predictions.percent as
    | Record<string, unknown>
    | undefined;
  const ph = parsePercentString(percent?.home);
  const pd = parsePercentString(percent?.draw);
  const pa = parsePercentString(percent?.away);

  const goalsPred = predictions.goals as Record<string, unknown> | undefined;

  return (
    <div className="space-y-8">
      {/* Hangi alanlar geldi */}
      <div className="rounded-xl border border-violet-200/80 bg-violet-50/50 p-4 dark:border-violet-900/50 dark:bg-violet-950/20">
        <h4 className="text-sm font-semibold text-violet-950 dark:text-violet-200">
          Bu uçtan gelen üst düzey alanlar
        </h4>
        <p className="mt-1 text-xs text-violet-800/90 dark:text-violet-300/90">
          <code className="rounded bg-violet-200/60 px-1 dark:bg-violet-900/60">
            GET /predictions?fixture=…
          </code>{" "}
          yanıtında şu anahtarlar dolu (API ve maça göre değişir):
        </p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {topLevelKeys.map((k) => (
            <li
              key={k}
              className="rounded-full border border-violet-200 bg-white px-2.5 py-1 font-mono text-[11px] text-violet-900 dark:border-violet-800 dark:bg-violet-950/80 dark:text-violet-100"
            >
              {k}
            </li>
          ))}
        </ul>
      </div>

      {/* Takım çipleri (tahmin cevabındaki teams) */}
      {(apiTeams.home || apiTeams.away) && (
        <div>
          <h4 className="mb-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Tahmin paketindeki takımlar
          </h4>
          <div className="flex flex-wrap gap-3">
            <TeamChip team={apiTeams.home} label={homeName} />
            <TeamChip team={apiTeams.away} label={awayName} />
          </div>
        </div>
      )}

      {/* Sonuç olasılıkları */}
      {percent && ph != null && pd != null && pa != null ? (
        <div className="rounded-2xl border border-zinc-200 bg-gradient-to-b from-white to-zinc-50/80 p-5 shadow-sm dark:border-zinc-800 dark:from-zinc-950 dark:to-zinc-900/80">
          <h4 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
            {trPredictionKey("percent")}
          </h4>
          <p className="mt-1 text-xs text-zinc-500">
            Modelin ev kazanma / beraberlik / deplasman ihtimali (normalize
            edilmeden özet).
          </p>
          <div className="mt-4">
            <OutcomeProbabilityBar
              homePct={ph}
              drawPct={pd}
              awayPct={pa}
              homeLabel={apiTeams.home?.name ?? homeName}
              awayLabel={apiTeams.away?.name ?? awayName}
            />
          </div>
        </div>
      ) : null}

      {/* Tahmin özeti kartları */}
      <div className="grid gap-4 sm:grid-cols-2">
        {winner?.name ? (
          <div className="sm:col-span-2 rounded-2xl border-2 border-emerald-300/60 bg-emerald-50/90 p-5 dark:border-emerald-800 dark:bg-emerald-950/40">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
              {trPredictionKey("winner")}
            </p>
            <p className="mt-2 text-xl font-bold text-emerald-950 dark:text-emerald-50">
              {winner.name}
            </p>
            {winner.comment ? (
              <p className="mt-2 text-sm text-emerald-900/80 dark:text-emerald-200/80">
                {String(winner.comment)}
              </p>
            ) : null}
            <p className="mt-2 font-mono text-[11px] text-emerald-700/70 dark:text-emerald-400/70">
              team id: {winner.id ?? "—"}
            </p>
          </div>
        ) : null}

        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
          <p className="text-xs font-semibold uppercase text-zinc-500">
            {trPredictionKey("win_or_draw")}
          </p>
          <p className="mt-2 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            {predictions.win_or_draw === true
              ? "Evet (ev beraberlik veya galibiyet öne çıkıyor)"
              : predictions.win_or_draw === false
                ? "Hayır"
                : "—"}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
          <p className="text-xs font-semibold uppercase text-zinc-500">
            {trPredictionKey("under_over")}
          </p>
          <p className="mt-2 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            {predictions.under_over != null && String(predictions.under_over) !== ""
              ? String(predictions.under_over)
              : "Veri yok"}
          </p>
        </div>

        {goalsPred && Object.keys(goalsPred).length > 0 ? (
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950/60 sm:col-span-2">
            <p className="text-xs font-semibold uppercase text-zinc-500">
              {trPredictionKey("goals")}
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-zinc-50 px-3 py-2 dark:bg-zinc-900/80">
                <p className="text-xs text-zinc-500">Ev (model)</p>
                <p className="font-mono text-lg font-semibold">
                  {displayValue(goalsPred.home)}
                </p>
              </div>
              <div className="rounded-lg bg-zinc-50 px-3 py-2 dark:bg-zinc-900/80">
                <p className="text-xs text-zinc-500">Deplasman (model)</p>
                <p className="font-mono text-lg font-semibold">
                  {displayValue(goalsPred.away)}
                </p>
              </div>
            </div>
            <p className="mt-2 text-[11px] text-zinc-500">
              Negatif veya ondalıklı değerler API’nin iç model göstergesi olabilir;
              doğrudan “kaç gol” tahmini değildir.
            </p>
          </div>
        ) : null}

        {predictions.advice != null && String(predictions.advice) !== "" ? (
          <div className="rounded-xl border border-amber-200/80 bg-amber-50/80 p-4 dark:border-amber-900/50 dark:bg-amber-950/30 sm:col-span-2">
            <p className="text-xs font-semibold uppercase text-amber-800 dark:text-amber-300">
              {trPredictionKey("advice")}
            </p>
            <p className="mt-2 text-sm font-medium leading-relaxed text-amber-950 dark:text-amber-50">
              {String(predictions.advice)}
            </p>
          </div>
        ) : null}
      </div>

      {/* Diğer prediction alanları (bilinmeyen anahtarlar) */}
      {Object.keys(predictions).filter(
        (k) =>
          !["winner", "win_or_draw", "under_over", "goals", "advice", "percent"].includes(
            k
          )
      ).length > 0 ? (
        <div>
          <h4 className="mb-2 text-sm font-semibold">Ek tahmin alanları</h4>
          <dl className="grid gap-2 rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 text-sm dark:border-zinc-800 dark:bg-zinc-900/40 sm:grid-cols-2">
            {Object.entries(predictions)
              .filter(
                ([k]) =>
                  ![
                    "winner",
                    "win_or_draw",
                    "under_over",
                    "goals",
                    "advice",
                    "percent",
                  ].includes(k)
              )
              .map(([k, v]) => (
                <div key={k}>
                  <dt className="font-mono text-[11px] uppercase text-zinc-500">
                    {k}
                  </dt>
                  <dd className="mt-0.5 break-all text-zinc-800 dark:text-zinc-200">
                    {typeof v === "object" ? JSON.stringify(v) : String(v)}
                  </dd>
                </div>
              ))}
          </dl>
        </div>
      ) : null}

      {/* Karşılaştırma grid */}
      {Object.keys(comparison).length > 0 ? (
        <div>
          <h4 className="mb-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Model karşılaştırması
          </h4>
          <p className="mb-4 text-xs text-zinc-500">
            Her satırda ev — deplasman yüzdesi; çubuk ev (yeşil) ve deplasman
            (mavi) oranını gösterir.
          </p>
          <div className="mb-4 flex items-center justify-between text-xs text-zinc-500">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-600" />
              {apiTeams.home?.name ?? homeName}
            </span>
            <span className="flex items-center gap-1.5">
              {apiTeams.away?.name ?? awayName}
              <span className="h-2 w-2 rounded-full bg-sky-600" />
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.entries(comparison).map(([key, val]) => {
              if (val && typeof val === "object" && !Array.isArray(val)) {
                const o = val as Record<string, unknown>;
                const hk = o.home ?? o.Home;
                const ak = o.away ?? o.Away;
                return (
                  <ComparisonMetricRow
                    key={key}
                    label={trComparisonKey(key)}
                    homeLabel={apiTeams.home?.name ?? homeName}
                    awayLabel={apiTeams.away?.name ?? awayName}
                    homeRaw={hk}
                    awayRaw={ak}
                  />
                );
              }
              return (
                <div
                  key={key}
                  className="rounded-xl border border-zinc-200 p-3 text-xs dark:border-zinc-800"
                >
                  <p className="font-medium text-zinc-700 dark:text-zinc-300">
                    {trComparisonKey(key)}
                  </p>
                  <pre className="mt-2 max-h-32 overflow-auto font-mono text-[10px] text-zinc-600 dark:text-zinc-400">
                    {JSON.stringify(val, null, 2)}
                  </pre>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* H2H tablo */}
      {h2h.length > 0 ? (
        <div>
          <h4 className="mb-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Geçmiş karşılaşmalar (H2H)
          </h4>
          <p className="mb-3 text-xs text-zinc-500">
            Paketteki son kayıtlar:{" "}
            <span className="font-mono font-semibold">{h2h.length}</span> maç
          </p>
          <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full min-w-[640px] text-left">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900">
                  <th className="px-2 py-2">#</th>
                  <th className="py-2 pr-3">Tarih</th>
                  <th className="py-2 pr-2">Ev</th>
                  <th className="px-2 py-2 text-center">Skor</th>
                  <th className="py-2 pl-2">Dep</th>
                  <th className="hidden py-2 pl-2 sm:table-cell">Lig</th>
                </tr>
              </thead>
              <tbody>
                {h2h.map((row, i) => (
                  <H2HRow key={i} item={row} index={i} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
