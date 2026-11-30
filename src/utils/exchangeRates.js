const CACHE_PREFIX = "balanceku-fx-v1:";
const CACHE_TTL = 6 * 60 * 60 * 1000;

export async function getExchangeRate(from, to) {
  if (from === to) return 1;
  const key = `${from}-${to}`;
  try {
    const cached = JSON.parse(
      localStorage.getItem(CACHE_PREFIX + key) || "null",
    );
    if (cached?.rate && Date.now() - cached.timestamp < CACHE_TTL)
      return cached.rate;
  } catch {
    /* ignore invalid cache */
  }

  const response = await fetch(
    `https://api.frankfurter.dev/v1/latest?base=${encodeURIComponent(from)}&symbols=${encodeURIComponent(to)}`,
  );
  if (!response.ok)
    throw new Error("Exchange rate service is temporarily unavailable.");
  const result = await response.json();
  const rate = Number(result?.rates?.[to]);
  if (!Number.isFinite(rate) || rate <= 0)
    throw new Error(`Exchange rate for ${from}/${to} is unavailable.`);
  try {
    localStorage.setItem(
      CACHE_PREFIX + key,
      JSON.stringify({ rate, timestamp: Date.now(), date: result.date }),
    );
  } catch {
    /* storage may be unavailable */
  }
  return rate;
}
