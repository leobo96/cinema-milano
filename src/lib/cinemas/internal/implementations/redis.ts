import { Redis } from "@upstash/redis";

/** Upstash Redis via its REST API; the SDK JSON-encodes values on set and parses them on get. */
export const redisFromEnv = (owner: string): Redis => {
	const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
	const token =
		process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
	if (!url || !token) {
		throw new Error(
			`${owner}: KV_REST_API_URL and KV_REST_API_TOKEN must be set (Vercel → Storage → Upstash; locally, .env.local)`,
		);
	}
	return new Redis({ url, token });
};
