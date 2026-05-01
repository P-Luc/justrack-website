import { json } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";

interface BetaPayload {
	email?: string;
	role?: string;
	wantsBeta?: boolean;
}

export const POST: RequestHandler = async ({ request, platform, getClientAddress }) => {
	const env = platform?.env as { DB: D1Database; RATE_LIMIT: KVNamespace } | undefined;
	if (!env?.DB) return json({ error: "DB not bound" }, { status: 500 });

	const body = (await request.json().catch(() => ({}))) as BetaPayload;
	const email = (body.email ?? "").trim().toLowerCase();
	if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
		return json({ error: "invalid email" }, { status: 400 });
	}
	const role = (body.role ?? "").trim().slice(0, 500) || null;
	const wantsBeta = body.wantsBeta ? 1 : 0;

	const ip = getClientAddress();
	if (!(await allow(env.RATE_LIMIT, `beta-ip:${ip}`))) {
		return json({ error: "rate limited" }, { status: 429 });
	}

	const id = crypto.randomUUID();
	const now = Math.floor(Date.now() / 1000);

	await env.DB.prepare(
		`INSERT INTO beta_signups (id, email, role, wants_beta, created_at)
		 VALUES (?, ?, ?, ?, ?)
		 ON CONFLICT(email) DO UPDATE SET
		   role = excluded.role,
		   wants_beta = MAX(beta_signups.wants_beta, excluded.wants_beta),
		   created_at = excluded.created_at`
	)
		.bind(id, email, role, wantsBeta, now)
		.run();

	return json({ ok: true });
};

async function allow(kv: KVNamespace, key: string): Promise<boolean> {
	const bucketKey = `rl:${key}`;
	const raw = await kv.get(bucketKey);
	const count = raw ? parseInt(raw, 10) : 0;
	if (count >= 5) return false;
	await kv.put(bucketKey, String(count + 1), { expirationTtl: 3600 });
	return true;
}
