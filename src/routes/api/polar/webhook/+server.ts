import { json } from "@sveltejs/kit";
import type { RequestHandler } from "./$types";
import { signLicense, verifyPolarSignature, uuidv4 } from "$lib/server/licensing";
import { sendLicenseEmail } from "$lib/server/email";

interface PolarOrderPaidEvent {
	type: string;
	data: {
		id: string;
		customer: { email: string };
		product?: { name?: string };
	};
}

export const POST: RequestHandler = async ({ request, platform }) => {
	const env = platform?.env as
		| {
				DB: D1Database;
				POLAR_WEBHOOK_SECRET: string;
				LICENSE_SIGNING_KEY: string;
				RESEND_API_KEY: string;
		  }
		| undefined;
	if (!env?.DB) return json({ error: "DB not bound" }, { status: 500 });
	if (!env.POLAR_WEBHOOK_SECRET || !env.LICENSE_SIGNING_KEY) {
		return json({ error: "license secrets not configured" }, { status: 503 });
	}

	const body = await request.text();
	const webhookId = request.headers.get("webhook-id") ?? "";
	const webhookTimestamp = request.headers.get("webhook-timestamp") ?? "";
	const signature = request.headers.get("webhook-signature") ?? "";

	const valid = await verifyPolarSignature(
		env.POLAR_WEBHOOK_SECRET,
		webhookId,
		webhookTimestamp,
		body,
		signature
	);
	if (!valid) return json({ error: "bad signature" }, { status: 401 });

	const event = JSON.parse(body) as PolarOrderPaidEvent;
	if (event.type !== "order.paid" && event.type !== "order.created") {
		return json({ ok: true, ignored: event.type });
	}

	const orderId = event.data.id;
	const email = event.data.customer.email;

	// Idempotence
	const existing = await env.DB.prepare("SELECT license_key FROM licenses WHERE order_id = ?")
		.bind(orderId)
		.first<{ license_key: string }>();
	if (existing) return json({ ok: true, deduped: true });

	const issuedAt = Math.floor(Date.now() / 1000);
	const licenseKey = await signLicense(
		{ email, tier: "pro", order_id: orderId, issued_at: issuedAt },
		env.LICENSE_SIGNING_KEY
	);
	const id = uuidv4();

	await env.DB.prepare(
		"INSERT INTO licenses (id, email, tier, order_id, issued_at, license_key) VALUES (?, ?, ?, ?, ?, ?)"
	)
		.bind(id, email, "pro", orderId, issuedAt, licenseKey)
		.run();

	const emailResult = await sendLicenseEmail(env.RESEND_API_KEY, email, licenseKey, orderId);
	if (emailResult.ok) {
		await env.DB.prepare("UPDATE licenses SET email_sent_at = ? WHERE id = ?")
			.bind(Math.floor(Date.now() / 1000), id)
			.run();
	} else {
		console.error("license email failed", orderId, emailResult.error);
	}

	return json({ ok: true, id });
};
