import { json } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import { sendLicenseEmail } from "$lib/server/email";

export const POST: RequestHandler = async ({ request, platform, getClientAddress }) => {
	const env = platform?.env as
		| { DB: D1Database; RATE_LIMIT: KVNamespace; RESEND_API_KEY: string }
		| undefined;
	if (!env?.DB) return json({ error: "DB not bound" }, { status: 500 });

	const { email } = (await request.json().catch(() => ({}))) as { email?: string };
	if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
		return json({ error: "invalid email" }, { status: 400 });
	}

	// Rate limit: 3 requests per IP per hour, 3 per email per hour.
	const ip = getClientAddress();
	if (!(await allow(env.RATE_LIMIT, `ip:${ip}`))) {
		return json({ error: "rate limited" }, { status: 429 });
	}
	if (!(await allow(env.RATE_LIMIT, `email:${email.toLowerCase()}`))) {
		return json({ error: "rate limited" }, { status: 429 });
	}

	const row = await env.DB.prepare(
		"SELECT order_id, license_key FROM licenses WHERE email = ? ORDER BY issued_at DESC LIMIT 1"
	)
		.bind(email)
		.first<{ order_id: string; license_key: string }>();

	// Return 200 whether or not we found one, to avoid leaking membership.
	if (row) {
		await sendLicenseEmail(env.RESEND_API_KEY, email, row.license_key, row.order_id);
	}
	return json({ ok: true });
};

async function allow(kv: KVNamespace, key: string): Promise<boolean> {
	const bucketKey = `rl:${key}`;
	const raw = await kv.get(bucketKey);
	const count = raw ? parseInt(raw, 10) : 0;
	if (count >= 3) return false;
	await kv.put(bucketKey, String(count + 1), { expirationTtl: 3600 });
	return true;
}
