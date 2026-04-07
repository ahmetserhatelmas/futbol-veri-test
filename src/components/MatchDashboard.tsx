import Image from "next/image";
import type { ReactNode } from "react";
import { OddsPanel } from "@/components/OddsPanel";
import { PredictionsPanel } from "@/components/PredictionsPanel";
import type { FixtureBundle } from "@/lib/api-football";
import {
  displayValue,
  formatDateTr,
  trEventDetail,
  trEventType,
  trPlayerPos,
  trStatType,
  trStatusShort,
} from "@/lib/dashboard-tr";

type Bundle = FixtureBundle;

type TeamRef = { id?: number; name?: string; logo?: string };

function Section({
  title,
  apiHint,
  children,
  raw,
  empty,
}: {
  title: string;
  apiHint?: string;
  children?: ReactNode;
  raw?: unknown;
  empty?: boolean;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="border-b border-zinc-100 bg-zinc-50/90 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-900/50">
        <h2 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {title}
        </h2>
        {apiHint ? (
          <p className="mt-1 font-mono text-[11px] text-zinc-500">{apiHint}</p>
        ) : null}
      </div>
      <div className="px-5 py-4">
        {empty ? (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Bu bölüm için API veri döndürmedi veya liste boş.
          </p>
        ) : (
          children
        )}
      </div>
      {raw !== undefined ? (
        <details className="border-t border-zinc-100 dark:border-zinc-800">
          <summary className="cursor-pointer px-5 py-2 text-xs font-medium text-emerald-700 hover:bg-zinc-50 dark:text-emerald-400 dark:hover:bg-zinc-900">
            Ham JSON (geliştirici)
          </summary>
          <pre className="max-h-64 overflow-auto border-t border-zinc-100 bg-zinc-50 p-3 text-[10px] leading-relaxed text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
            {JSON.stringify(raw, null, 2)}
          </pre>
        </details>
      ) : null}
    </section>
  );
}

function TeamLogo({ team, size = 48 }: { team?: TeamRef; size?: number }) {
  const src = team?.logo;
  if (!src) {
    return (
      <div
        className="flex shrink-0 items-center justify-center rounded-xl bg-zinc-200 text-xs font-bold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
        style={{ width: size, height: size }}
      >
        {(team?.name ?? "?").slice(0, 1)}
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={team?.name ?? "Takım"}
      width={size}
      height={size}
      className="shrink-0 rounded-xl bg-zinc-100 object-contain dark:bg-zinc-900"
      unoptimized
    />
  );
}

function StatCompareRow({
  label,
  left,
  right,
  mode,
}: {
  label: string;
  left: string;
  right: string;
  mode: "percent" | "numeric" | "text";
}) {
  const ln = parseFloat(String(left).replace("%", "").trim());
  const rn = parseFloat(String(right).replace("%", "").trim());
  let lp = 50;
  if (mode === "percent" && !Number.isNaN(ln) && !Number.isNaN(rn)) {
    const t = ln + rn;
    if (t > 0) lp = Math.round((ln / t) * 100);
  } else if (
    mode === "numeric" &&
    !Number.isNaN(ln) &&
    !Number.isNaN(rn) &&
    ln + rn > 0
  ) {
    lp = Math.round((ln / (ln + rn)) * 100);
  }

  return (
    <div className="py-2">
      <div className="mb-1 flex justify-between text-xs font-medium text-zinc-600 dark:text-zinc-400">
        <span className="max-w-[40%] truncate text-left font-mono">{left}</span>
        <span className="shrink-0 px-2 text-center text-zinc-500">{label}</span>
        <span className="max-w-[40%] truncate text-right font-mono">
          {right}
        </span>
      </div>
      {mode !== "text" ? (
        <div className="flex h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
          <div
            className="bg-emerald-600 transition-all dark:bg-emerald-500"
            style={{ width: `${lp}%` }}
          />
          <div
            className="bg-sky-600 dark:bg-sky-500"
            style={{ width: `${100 - lp}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}

export function MatchDashboard({
  fixtureId,
  bundle,
}: {
  fixtureId: number;
  bundle: Bundle;
}) {
  const fx = (bundle.fixtures.response?.[0] ?? null) as Record<
    string,
    unknown
  > | null;

  const fixture = (fx?.fixture ?? {}) as Record<string, unknown>;
  const league = (fx?.league ?? {}) as Record<string, unknown>;
  const teams = (fx?.teams ?? {}) as {
    home?: TeamRef & { winner?: boolean | null };
    away?: TeamRef & { winner?: boolean | null };
  };
  const goals = (fx?.goals ?? {}) as { home?: number | null; away?: number | null };
  const score = (fx?.score ?? {}) as Record<string, unknown>;

  const home = teams.home;
  const away = teams.away;
  const homeName = home?.name ?? "Ev sahibi";
  const awayName = away?.name ?? "Deplasman";

  const venue = (fixture.venue ?? {}) as Record<string, unknown>;
  const status = (fixture.status ?? {}) as Record<string, unknown>;
  const periods = (fixture.periods ?? {}) as Record<string, unknown>;

  const events = Array.isArray(bundle.events.response)
    ? (bundle.events.response as Record<string, unknown>[])
    : [];

  const lineups = Array.isArray(bundle.lineups.response)
    ? (bundle.lineups.response as Record<string, unknown>[])
    : [];

  const statistics = Array.isArray(bundle.statistics.response)
    ? (bundle.statistics.response as Record<string, unknown>[])
    : [];

  const playersBlock = Array.isArray(bundle.players.response)
    ? (bundle.players.response as Record<string, unknown>[])
    : [];

  const predRoot = Array.isArray(bundle.predictions.response)
    ? (bundle.predictions.response[0] as Record<string, unknown> | undefined)
    : undefined;

  const halftime = (score.halftime ?? {}) as {
    home?: number | null;
    away?: number | null;
  };
  const fulltime = (score.fulltime ?? {}) as {
    home?: number | null;
    away?: number | null;
  };
  const extratime = (score.extratime ?? {}) as {
    home?: number | null;
    away?: number | null;
  };
  const penalty = (score.penalty ?? {}) as {
    home?: number | null;
    away?: number | null;
  };

  const statRows: { type: string; left: string; right: string }[] = [];
  if (statistics.length >= 2) {
    const a = statistics[0];
    const b = statistics[1];
    const teamA = (a?.team ?? {}) as TeamRef;
    const statsA = (a?.statistics ?? []) as { type?: string; value?: unknown }[];
    const statsB = (b?.statistics ?? []) as { type?: string; value?: unknown }[];

    const mapB = new Map<string, unknown>();
    for (const s of statsB) {
      if (s.type) mapB.set(s.type, s.value);
    }

    const homeId = home?.id;
    const awayId = away?.id;
    let firstIsHome = true;
    if (teamA.id != null && awayId != null && teamA.id === awayId)
      firstIsHome = false;

    for (const row of statsA) {
      if (!row.type) continue;
      const va = row.value;
      const vb = mapB.get(row.type);
      const left = displayValue(firstIsHome ? va : vb);
      const right = displayValue(firstIsHome ? vb : va);
      statRows.push({ type: row.type, left, right });
    }
  }

  function lineupFor(teamId: number | undefined) {
    if (teamId == null) return undefined;
    return lineups.find(
      (L) => ((L.team as TeamRef | undefined)?.id ?? 0) === teamId
    );
  }

  const luHome = lineupFor(home?.id);
  const luAway = lineupFor(away?.id);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      {/* Hero */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-gradient-to-br from-emerald-950 via-zinc-900 to-zinc-950 text-zinc-50 shadow-lg dark:border-zinc-800">
        <div className="px-6 py-8 sm:px-10">
          <p className="text-xs font-medium uppercase tracking-widest text-emerald-400/90">
            Maç özeti · #{fixtureId}
          </p>
          <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:justify-center sm:gap-10">
            <div className="flex flex-1 flex-col items-center gap-3 text-center">
              <TeamLogo team={home} size={72} />
              <span className="text-lg font-semibold leading-tight">
                {homeName}
              </span>
              {home?.winner === true ? (
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs text-emerald-300">
                  Kazanan
                </span>
              ) : null}
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className="font-mono text-4xl font-bold tracking-tight sm:text-5xl">
                {goals.home ?? 0}
                <span className="mx-2 text-zinc-500">:</span>
                {goals.away ?? 0}
              </div>
              <span className="text-sm text-zinc-400">
                {trStatusShort(status.short as string | undefined)}
              </span>
              {typeof status.elapsed === "number" ? (
                <span className="text-xs text-zinc-500">
                  Oynanan dakika: {status.elapsed}
                  {status.extra != null && Number(status.extra) > 0
                    ? `+${status.extra}`
                    : ""}
                </span>
              ) : null}
            </div>
            <div className="flex flex-1 flex-col items-center gap-3 text-center">
              <TeamLogo team={away} size={72} />
              <span className="text-lg font-semibold leading-tight">
                {awayName}
              </span>
              {away?.winner === true ? (
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs text-emerald-300">
                  Kazanan
                </span>
              ) : null}
            </div>
          </div>

          <dl className="mt-8 grid gap-3 border-t border-white/10 pt-6 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-zinc-500">Lig</dt>
              <dd className="font-medium text-zinc-100">
                {(league.name as string) ?? "—"}
                {league.country ? ` · ${String(league.country)}` : ""}
              </dd>
            </div>
            <div>
              <dt className="text-zinc-500">Sezon / hafta</dt>
              <dd className="font-medium text-zinc-100">
                {league.season != null ? String(league.season) : "—"}
                {league.round != null ? ` · ${String(league.round)}` : ""}
              </dd>
            </div>
            <div>
              <dt className="text-zinc-500">Tarih</dt>
              <dd className="font-medium text-zinc-100">
                {formatDateTr(fixture.date as string | undefined)}
              </dd>
            </div>
            <div>
              <dt className="text-zinc-500">Hakem</dt>
              <dd className="font-medium text-zinc-100">
                {fixture.referee != null && String(fixture.referee).trim() !== ""
                  ? String(fixture.referee)
                  : "—"}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-zinc-500">Stadyum</dt>
              <dd className="font-medium text-zinc-100">
                {venue.name != null && String(venue.name) !== ""
                  ? String(venue.name)
                  : "—"}
                {venue.city != null && String(venue.city) !== ""
                  ? ` · ${String(venue.city)}`
                  : ""}
              </dd>
            </div>
            {(periods.first != null || periods.second != null) && (
              <div className="sm:col-span-2">
                <dt className="text-zinc-500">Yarı başlangıç zamanları (UTC)</dt>
                <dd className="font-mono text-xs text-zinc-300">
                  1. yarı:{" "}
                  {periods.first != null
                    ? formatDateTr(String(periods.first))
                    : "—"}{" "}
                  · 2. yarı:{" "}
                  {periods.second != null
                    ? formatDateTr(String(periods.second))
                    : "—"}
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      {/* Skor detayı */}
      <Section
        title="Skor detayı"
        apiHint="fixtures → score"
        raw={score}
        empty={Object.keys(score).length === 0}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {(
            [
              {
                k: "İlk yarı",
                h: halftime.home,
                a: halftime.away,
              },
              {
                k: "Maç sonu (normal süre)",
                h: fulltime.home,
                a: fulltime.away,
              },
              {
                k: "Uzatmalar",
                h: extratime.home,
                a: extratime.away,
              },
              {
                k: "Penaltılar",
                h: penalty.home,
                a: penalty.away,
              },
            ] as const
          ).map((row) => {
            const has = row.h != null || row.a != null;
            const core =
              row.k === "İlk yarı" || row.k === "Maç sonu (normal süre)";
            if (!has && !core) return null;
            return (
              <div
                key={row.k}
                className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50/80 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/40"
              >
                <span className="text-sm text-zinc-600 dark:text-zinc-400">
                  {row.k}
                </span>
                <span className="font-mono text-sm font-semibold">
                  {row.h ?? "—"} : {row.a ?? "—"}
                </span>
              </div>
            );
          })}
        </div>
      </Section>

      {/* Olaylar */}
      <Section
        title="Maç olayları"
        apiHint="GET /fixtures/events?fixture=…"
        raw={bundle.events.response}
        empty={events.length === 0}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-xs uppercase text-zinc-500 dark:border-zinc-700">
                <th className="pb-2 pr-3">Dk</th>
                <th className="pb-2 pr-3">Takım</th>
                <th className="pb-2 pr-3">Tür</th>
                <th className="pb-2 pr-3">Detay</th>
                <th className="pb-2 pr-3">Oyuncu</th>
                <th className="pb-2">Asist</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {events.map((ev, i) => {
                const t = (ev.time ?? {}) as { elapsed?: number; extra?: number };
                const team = (ev.team ?? {}) as TeamRef;
                const player = (ev.player ?? {}) as { name?: string };
                const assist = (ev.assist ?? {}) as { name?: string };
                const minute =
                  t.elapsed != null
                    ? `${t.elapsed}${t.extra != null && t.extra > 0 ? `+${t.extra}` : ""}'`
                    : "—";
                return (
                  <tr key={i} className="text-zinc-800 dark:text-zinc-200">
                    <td className="py-2.5 pr-3 font-mono text-xs">{minute}</td>
                    <td className="py-2.5 pr-3">{team.name ?? "—"}</td>
                    <td className="py-2.5 pr-3">
                      {trEventType(ev.type as string | undefined)}
                    </td>
                    <td className="py-2.5 pr-3">
                      {trEventDetail(ev.detail as string | undefined)}
                    </td>
                    <td className="py-2.5 pr-3">{player.name ?? "—"}</td>
                    <td className="py-2.5 text-zinc-500">{assist.name ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Kadrolar */}
      <Section
        title="Kadrolar ve dizilişler"
        apiHint="GET /fixtures/lineups?fixture=…"
        raw={bundle.lineups.response}
        empty={lineups.length === 0}
      >
        <div className="grid gap-6 lg:grid-cols-2">
          {[home, away].map((team, idx) => {
            const lu = idx === 0 ? luHome : luAway;
            const title = idx === 0 ? homeName : awayName;
            if (!lu) {
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-dashed border-zinc-200 p-4 text-sm text-zinc-500 dark:border-zinc-700"
                >
                  <p className="font-medium text-zinc-700 dark:text-zinc-300">
                    {title}
                  </p>
                  <p className="mt-2">Kadro verisi yok.</p>
                </div>
              );
            }
            const formation = lu.formation as string | undefined;
            const coach = (lu.coach ?? {}) as { name?: string };
            const startXI = (lu.startXI ?? []) as {
              player?: {
                name?: string;
                number?: number;
                pos?: string;
                grid?: string;
              };
            }[];
            const subs = (lu.substitutes ?? []) as {
              player?: {
                name?: string;
                number?: number;
                pos?: string;
              };
            }[];

            return (
              <div
                key={idx}
                className="rounded-xl border border-zinc-200 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-900/30"
              >
                <div className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
                  <div className="flex items-center gap-3">
                    <TeamLogo team={team} size={40} />
                    <div>
                      <p className="font-semibold text-zinc-900 dark:text-zinc-50">
                        {title}
                      </p>
                      <p className="text-xs text-zinc-500">
                        Diziliş:{" "}
                        <span className="font-mono">
                          {formation ?? "—"}
                        </span>
                        {coach.name ? ` · Teknik direktör: ${coach.name}` : ""}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="px-4 py-3">
                  <p className="mb-2 text-xs font-semibold uppercase text-zinc-500">
                    İlk 11
                  </p>
                  <ul className="space-y-1.5 text-sm">
                    {startXI.map((row, j) => {
                      const p = row.player;
                      if (!p) return null;
                      return (
                        <li
                          key={j}
                          className="flex justify-between gap-2 border-b border-zinc-100/80 py-1 dark:border-zinc-800/80"
                        >
                          <span className="text-zinc-600 dark:text-zinc-400">
                            <span className="font-mono text-xs text-zinc-500">
                              {p.number ?? "—"}
                            </span>{" "}
                            {p.name ?? "—"}
                          </span>
                          <span className="shrink-0 text-xs text-zinc-500">
                            {trPlayerPos(p.pos)}
                            {p.grid ? ` · ${p.grid}` : ""}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="mb-2 mt-4 text-xs font-semibold uppercase text-zinc-500">
                    Yedekler
                  </p>
                  <ul className="space-y-1 text-sm text-zinc-700 dark:text-zinc-300">
                    {subs.map((row, j) => {
                      const p = row.player;
                      if (!p) return null;
                      return (
                        <li key={j} className="flex justify-between gap-2 py-0.5">
                          <span>
                            <span className="font-mono text-xs text-zinc-500">
                              {p.number ?? "—"}
                            </span>{" "}
                            {p.name}
                          </span>
                          <span className="text-xs text-zinc-500">
                            {trPlayerPos(p.pos)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      {/* Takım istatistikleri */}
      <Section
        title="Takım istatistikleri (karşılaştırma)"
        apiHint="GET /fixtures/statistics?fixture=…"
        raw={bundle.statistics.response}
        empty={statRows.length === 0}
      >
        <div className="mb-4 flex items-center justify-between text-xs text-zinc-500">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-600" />
            {homeName}
          </span>
          <span className="flex items-center gap-2">
            {awayName}
            <span className="h-2 w-2 rounded-full bg-sky-600" />
          </span>
        </div>
        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {statRows.map((row) => {
            const t = row.type.toLowerCase();
            const ln = parseFloat(String(row.left).replace(/%/g, "").trim());
            const rn = parseFloat(String(row.right).replace(/%/g, "").trim());
            const mode =
              t.includes("possession") && (String(row.left).includes("%") || String(row.right).includes("%"))
                ? ("percent" as const)
                : !Number.isNaN(ln) &&
                    !Number.isNaN(rn) &&
                    String(row.left) !== "—" &&
                    String(row.right) !== "—"
                  ? ("numeric" as const)
                  : ("text" as const);
            return (
              <StatCompareRow
                key={row.type}
                label={trStatType(row.type)}
                left={row.left}
                right={row.right}
                mode={mode}
              />
            );
          })}
        </div>
      </Section>

      {/* Oyuncu istatistikleri */}
      <Section
        title="Oyuncu istatistikleri"
        apiHint="GET /fixtures/players?fixture=…"
        raw={bundle.players.response}
        empty={playersBlock.length === 0}
      >
        <div className="space-y-8">
          {playersBlock.map((block, bi) => {
            const t = (block.team ?? {}) as TeamRef;
            const plist = (block.players ?? []) as {
              player?: { name?: string; photo?: string };
              statistics?: { type?: string; value?: unknown }[];
            }[];
            const importantTypes = new Set([
              "Games played",
              "minutes played",
              "rating",
              "goals",
              "assists",
              "shots on goal",
              "shots off goal",
              "yellow cards",
              "red cards",
              "goalkeeper saves",
            ]);
            return (
              <div key={bi}>
                <div className="mb-3 flex items-center gap-2">
                  <TeamLogo team={t} size={36} />
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">
                    {t.name ?? "Takım"}
                  </h3>
                </div>
                <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
                  <table className="w-full min-w-[720px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-zinc-200 bg-zinc-50 text-xs text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900">
                        <th className="px-3 py-2">Oyuncu</th>
                        <th className="px-2 py-2">Dk</th>
                        <th className="px-2 py-2">Reyting</th>
                        <th className="px-2 py-2">Gol</th>
                        <th className="px-2 py-2">Asist</th>
                        <th className="px-2 py-2">Şut (İsabet)</th>
                        <th className="px-2 py-2">Sarı</th>
                        <th className="px-2 py-2">Kırmızı</th>
                        <th className="px-3 py-2">Diğer</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                      {plist.map((row, pi) => {
                        const name = row.player?.name ?? "—";
                        const smap = new Map<string, unknown>();
                        for (const s of row.statistics ?? []) {
                          if (s.type)
                            smap.set(String(s.type).toLowerCase(), s.value);
                        }
                        const g = (k: string) =>
                          displayValue(smap.get(k.toLowerCase()));
                        const other = (row.statistics ?? [])
                          .filter(
                            (s) =>
                              s.type &&
                              !importantTypes.has(String(s.type).toLowerCase())
                          )
                          .slice(0, 8)
                          .map(
                            (s) =>
                              `${trStatType(s.type)}: ${displayValue(s.value)}`
                          )
                          .join(" · ");
                        return (
                          <tr
                            key={pi}
                            className="text-zinc-800 dark:text-zinc-200"
                          >
                            <td className="px-3 py-2 font-medium">{name}</td>
                            <td className="px-2 py-2 font-mono text-xs">
                              {g("minutes played")}
                            </td>
                            <td className="px-2 py-2 font-mono text-xs">
                              {g("rating")}
                            </td>
                            <td className="px-2 py-2 font-mono text-xs">
                              {g("goals")}
                            </td>
                            <td className="px-2 py-2 font-mono text-xs">
                              {g("assists")}
                            </td>
                            <td className="px-2 py-2 font-mono text-xs">
                              {g("shots on goal")} / {g("shots off goal")}
                            </td>
                            <td className="px-2 py-2 font-mono text-xs">
                              {g("yellow cards")}
                            </td>
                            <td className="px-2 py-2 font-mono text-xs">
                              {g("red cards")}
                            </td>
                            <td className="max-w-[220px] px-3 py-2 text-xs text-zinc-500">
                              {other || "—"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      </Section>

      {/* Maç öncesi oranlar */}
      <Section
        title="Maç öncesi oranlar (Pre-match odds)"
        apiHint="GET /odds?fixture=…"
        raw={bundle.oddsPrematch.response}
        empty={false}
      >
        <OddsPanel
          title="Bahis şirketleri ve marketler"
          description="Her satır bir seçim (ör. 1-X-2, alt/üst); oran API’nin verdiği ondalık formattadır."
          response={bundle.oddsPrematch.response}
          homeName={homeName}
          awayName={awayName}
          kind="prematch"
        />
      </Section>

      {/* Canlı oranlar */}
      <Section
        title="Canlı oranlar (In-play odds)"
        apiHint="GET /odds/live?fixture=…"
        raw={bundle.oddsLive.response}
        empty={false}
      >
        <OddsPanel
          title="Anlık bahis çizgileri"
          description="Maç sırasında güncellenen çizgiler; skor durumuna göre marketler değişir."
          response={bundle.oddsLive.response}
          homeName={homeName}
          awayName={awayName}
          kind="live"
        />
      </Section>

      {/* Tahminler */}
      <Section
        title="Tahmin ve form (API)"
        apiHint="GET /predictions?fixture=…"
        raw={bundle.predictions.response}
        empty={!predRoot}
      >
        {predRoot ? (
          <PredictionsPanel
            predRoot={predRoot}
            homeName={homeName}
            awayName={awayName}
          />
        ) : null}
      </Section>
    </div>
  );
}
