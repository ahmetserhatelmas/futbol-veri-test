import { formatDateTr } from "@/lib/dashboard-tr";
import { trBetMarket, trSelectionLabel } from "@/lib/odds-tr";

type Bookmaker = {
  id?: number;
  name?: string;
  bets?: Array<{
    id?: number;
    name?: string;
    values?: Array<{ value?: string; odd?: string | number }>;
  }>;
};

type OddsBlock = {
  league?: { name?: string; country?: string };
  fixture?: { id?: number; date?: string };
  update?: string;
  bookmakers?: Bookmaker[];
};

function parseOddsBlocks(response: unknown): OddsBlock[] {
  if (!Array.isArray(response)) return [];
  return response.filter(
    (x): x is OddsBlock => x !== null && typeof x === "object"
  ) as OddsBlock[];
}

function summarize(blocks: OddsBlock[]) {
  let bookmakers = 0;
  let bets = 0;
  let selections = 0;
  for (const b of blocks) {
    const list = b.bookmakers ?? [];
    bookmakers += list.length;
    for (const bm of list) {
      const bl = bm.bets ?? [];
      bets += bl.length;
      for (const bet of bl) {
        selections += bet.values?.length ?? 0;
      }
    }
  }
  return { bookmakers, bets, selections, blocks: blocks.length };
}

function BookmakerCard({
  bm,
  homeName,
  awayName,
  defaultOpen,
}: {
  bm: Bookmaker;
  homeName: string;
  awayName: string;
  defaultOpen?: boolean;
}) {
  const bets = bm.bets ?? [];
  return (
    <details
      open={defaultOpen}
      className="group rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950/60"
    >
      <summary className="cursor-pointer list-none px-4 py-3 [&::-webkit-details-marker]:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-zinc-900 dark:text-zinc-50">
            {bm.name ?? "Bahis şirketi"}
          </span>
          <span className="rounded-full bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
            {bets.length} market
          </span>
        </div>
      </summary>
      <div className="border-t border-zinc-100 px-2 pb-3 dark:border-zinc-800">
        <div className="max-h-[min(70vh,480px)] space-y-3 overflow-y-auto pr-1 pt-3">
          {bets.map((bet, i) => {
            const rows = bet.values ?? [];
            return (
              <div
                key={`${bet.id ?? i}-${bet.name ?? ""}`}
                className="rounded-lg border border-zinc-100 dark:border-zinc-800"
              >
                <p className="border-b border-zinc-100 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
                  {trBetMarket(bet.name)}
                  {bet.name && trBetMarket(bet.name) !== bet.name ? (
                    <span className="ml-2 font-mono font-normal text-zinc-500">
                      ({bet.name})
                    </span>
                  ) : null}
                </p>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-[10px] uppercase text-zinc-500">
                      <th className="px-3 py-1.5 font-medium">Seçim</th>
                      <th className="px-3 py-1.5 font-medium">Oran</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {rows.map((row, j) => {
                      const raw = String(row.value ?? "").trim();
                      const label = trSelectionLabel(
                        raw || undefined,
                        homeName,
                        awayName
                      );
                      return (
                      <tr key={j}>
                        <td className="px-3 py-2 text-zinc-800 dark:text-zinc-200">
                          {label}
                          {raw && label !== raw ? (
                            <span className="ml-1 font-mono text-[10px] text-zinc-500">
                              ({raw})
                            </span>
                          ) : null}
                        </td>
                        <td className="px-3 py-2 font-mono text-sm font-semibold text-emerald-800 dark:text-emerald-300">
                          {row.odd != null ? String(row.odd) : "—"}
                        </td>
                      </tr>
                    );
                    })}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>
      </div>
    </details>
  );
}

export function OddsPanel({
  title,
  description,
  response,
  homeName,
  awayName,
  kind,
}: {
  title: string;
  description: string;
  response: unknown;
  homeName: string;
  awayName: string;
  kind: "prematch" | "live";
}) {
  const blocks = parseOddsBlocks(response);
  const meta = summarize(blocks);

  if (blocks.length === 0 || meta.bookmakers === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50/50 p-5 dark:border-zinc-700 dark:bg-zinc-900/30">
        <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {title}
        </h4>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          {kind === "live"
            ? "Canlı oranlar yalnızca maç oynanırken döner. Bitmiş veya henüz başlamamış maçlarda liste genelde boştur; lig / bahis şirketi kapsamına da bağlıdır."
            : "Maç öncesi oranlar bu maç için API’de yok olabilir (lig kapsamı, tarih veya bookmaker anlaşması). Başka bir maç veya daha yakın tarihli fikstür deneyin."}
        </p>
        <p className="mt-2 text-xs text-zinc-500">{description}</p>
      </div>
    );
  }

  const first = blocks[0];
  const updateStr =
    typeof first?.update === "string" ? first.update : undefined;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-teal-200/80 bg-teal-50/60 p-4 dark:border-teal-900/50 dark:bg-teal-950/25">
        <h4 className="text-sm font-semibold text-teal-950 dark:text-teal-100">
          {title}
        </h4>
        <p className="mt-1 text-xs text-teal-900/80 dark:text-teal-200/80">
          {description}
        </p>
        <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-teal-700/80 dark:text-teal-400/90">API blok</dt>
            <dd className="font-mono font-semibold text-teal-950 dark:text-teal-50">
              {meta.blocks}
            </dd>
          </div>
          <div>
            <dt className="text-teal-700/80 dark:text-teal-400/90">
              Bahis şirketi
            </dt>
            <dd className="font-mono font-semibold text-teal-950 dark:text-teal-50">
              {meta.bookmakers}
            </dd>
          </div>
          <div>
            <dt className="text-teal-700/80 dark:text-teal-400/90">
              Bahis türü (market)
            </dt>
            <dd className="font-mono font-semibold text-teal-950 dark:text-teal-50">
              {meta.bets}
            </dd>
          </div>
          <div>
            <dt className="text-teal-700/80 dark:text-teal-400/90">Seçim satırı</dt>
            <dd className="font-mono font-semibold text-teal-950 dark:text-teal-50">
              {meta.selections}
            </dd>
          </div>
        </dl>
        {first?.league?.name ? (
          <p className="mt-2 text-xs text-teal-800 dark:text-teal-300">
            Lig: {first.league.name}
            {first.league.country ? ` · ${first.league.country}` : ""}
          </p>
        ) : null}
        {updateStr ? (
          <p className="mt-1 text-xs text-teal-700 dark:text-teal-400">
            Son güncelleme (API): {formatDateTr(updateStr)}
          </p>
        ) : null}
      </div>

      {blocks.map((block, bi) => (
        <div key={bi} className="space-y-3">
          {blocks.length > 1 ? (
            <p className="text-xs font-medium text-zinc-500">
              Blok {bi + 1} / {blocks.length}
              {block.fixture?.id != null ? ` · fixture #${block.fixture.id}` : ""}
            </p>
          ) : null}
          <div className="space-y-2">
            {(block.bookmakers ?? []).map((bm, j) => (
              <BookmakerCard
                key={`${bm.id ?? j}-${bm.name ?? ""}`}
                bm={bm}
                homeName={homeName}
                awayName={awayName}
                defaultOpen={kind === "live" && j === 0 && bi === 0}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
