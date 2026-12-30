const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } = process.env;
if (!url || !token) throw new Error("Add UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN to .env.local");
const res = await fetch(`${url.replace(/\/$/, "")}/ping`, { headers: { Authorization: `Bearer ${token}` } });
console.log(res.ok ? "Redis connected" : `Redis refused the request (${res.status}). Check the URL and token.`);
export {};
