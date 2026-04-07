import Link from "next/link";
import { notFound } from "next/navigation";
import { MatchDashboard } from "@/components/MatchDashboard";
import { fetchFixtureBundle } from "@/lib/api-football";

type Props = { params: Promise<{ id: string }> };

export default async function MatchExplorerPage({ params }: Props) {
  const { id } = await params;
  const fixtureId = Number(id);
  if (!Number.isFinite(fixtureId) || fixtureId <= 0) notFound();

  try {
    const bundle = await fetchFixtureBundle(fixtureId);
    return (
      <div className="min-h-screen bg-zinc-100/80 dark:bg-zinc-950">
        <div className="border-b border-zinc-200/80 bg-white/90 px-4 py-4 dark:border-zinc-800 dark:bg-zinc-950/90">
          <div className="mx-auto max-w-5xl">
            <Link
              href="/"
              className="text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
            >
              ← Biten maçlar
            </Link>
            <p className="mt-2 text-xs text-zinc-500">
              Veriler API-Football v3’ten gelir. Her bölümde &quot;Ham JSON&quot;
              ile eksiksiz yanıtı da görebilirsiniz.
            </p>
          </div>
        </div>
        <MatchDashboard fixtureId={fixtureId} bundle={bundle} />
      </div>
    );
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <Link
          href="/"
          className="text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          ← Ana sayfa
        </Link>
        <p className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          {message}
        </p>
      </div>
    );
  }
}
