/** One Upstash REST command. Returns undefined when Redis is missing, slow or down, so callers can carry on. */
export async function redis<T = unknown>(...command: (string | number)[]): Promise<T | undefined> {
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } = process.env;
  if (!url || !token) return undefined;
  try {
    const res = await fetch(url, { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(command), cache: "no-store", signal: AbortSignal.timeout(1000) });
    if (!res.ok) throw new Error();
    return (await res.json()).result as T;
  } catch {
    console.error("Redis is unavailable");
    return undefined;
  }
}
