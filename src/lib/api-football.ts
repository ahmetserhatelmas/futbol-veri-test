const API_BASE = "https://v3.football.api-sports.io";

export type ApiSportsEnvelope<T> = {
  get?: string;
  parameters: Record<string, string | number | undefined>;
  errors: unknown[];
  results: number;
  paging?: { current: number; total: number };
  response: T;
};

function getKey(): string {
  const key = process.env.API_SPORTS_KEY;
  if (!key?.trim()) {
    throw new Error(
      "API_SPORTS_KEY tanımlı değil. .env.local içine api-sports.io anahtarınızı ekleyin."
    );
  }
  return key.trim();
}

export async function apiFootballGet<T>(
  path: string,
  params: Record<string, string | number | undefined> = {}
): Promise<ApiSportsEnvelope<T>> {
  const url = new URL(path, API_BASE);
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === "") continue;
    url.searchParams.set(k, String(v));
  }

  const res = await fetch(url.toString(), {
    headers: { "x-apisports-key": getKey() },
    next: { revalidate: 300 },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API-Football HTTP ${res.status}: ${text.slice(0, 200)}`);
  }

  const body = (await res.json()) as ApiSportsEnvelope<T>;
  if (body.errors?.length) {
    throw new Error(
      `API-Football hata: ${JSON.stringify(body.errors).slice(0, 300)}`
    );
  }
  return body;
}

function emptyEnvelope(): ApiSportsEnvelope<unknown[]> {
  return {
    response: [],
    results: 0,
    errors: [],
    parameters: {},
  };
}

export async function fetchFixtureBundle(fixtureId: number) {
  const id = fixtureId;
  const [
    fixtures,
    events,
    lineups,
    statistics,
    players,
    predictions,
    oddsPrematch,
    oddsLive,
  ] = await Promise.all([
    apiFootballGet<unknown[]>(`/fixtures`, { id }),
    apiFootballGet<unknown[]>(`/fixtures/events`, { fixture: id }),
    apiFootballGet<unknown[]>(`/fixtures/lineups`, { fixture: id }),
    apiFootballGet<unknown[]>(`/fixtures/statistics`, { fixture: id }),
    apiFootballGet<unknown[]>(`/fixtures/players`, { fixture: id }),
    apiFootballGet<unknown[]>(`/predictions`, { fixture: id }).catch(
      () => emptyEnvelope()
    ),
    apiFootballGet<unknown[]>(`/odds`, { fixture: id }).catch(
      () => emptyEnvelope()
    ),
    apiFootballGet<unknown[]>(`/odds/live`, { fixture: id }).catch(
      () => emptyEnvelope()
    ),
  ]);

  return {
    fixtures,
    events,
    lineups,
    statistics,
    players,
    predictions,
    oddsPrematch,
    oddsLive,
  };
}

export type FixtureBundle = Awaited<ReturnType<typeof fetchFixtureBundle>>;
