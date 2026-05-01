import * as ed from "@noble/ed25519";

export interface LicensePayload {
	email: string;
	tier: "pro";
	order_id: string;
	issued_at: number;
}

const b64urlEncode = (bytes: Uint8Array | string): string => {
	const b = typeof bytes === "string" ? new TextEncoder().encode(bytes) : bytes;
	let str = "";
	for (const byte of b) str += String.fromCharCode(byte);
	return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const b64Decode = (s: string): Uint8Array => {
	const bin = atob(s);
	const out = new Uint8Array(bin.length);
	for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
	return out;
};

/**
 * Sign a license payload with the server's Ed25519 private key.
 * Returns a human-readable token: JTRK.<payloadB64>.<sigB64>.
 * The dot separator is outside the base64url alphabet so the parts split cleanly.
 *
 * `privateKeyB64` is the 32-byte raw Ed25519 seed (base64-standard).
 */
export async function signLicense(
	payload: LicensePayload,
	privateKeyB64: string
): Promise<string> {
	const priv = b64Decode(privateKeyB64);
	if (priv.length !== 32) {
		throw new Error(`Ed25519 private key must be 32 bytes, got ${priv.length}`);
	}
	const payloadJson = JSON.stringify(payload);
	const payloadBytes = new TextEncoder().encode(payloadJson);
	const sig = await ed.signAsync(payloadBytes, priv);
	return `JTRK.${b64urlEncode(payloadBytes)}.${b64urlEncode(sig)}`;
}

/**
 * Constant-time HMAC-SHA256 verification of a Polar webhook.
 * Polar sends `webhook-signature: v1,<base64>` and signs `webhook-id.webhook-timestamp.body`
 * (Standard Webhooks spec). See https://docs.polar.sh/integrate/webhooks.
 */
export async function verifyPolarSignature(
	secret: string,
	webhookId: string,
	webhookTimestamp: string,
	body: string,
	signatureHeader: string
): Promise<boolean> {
	const signed = `${webhookId}.${webhookTimestamp}.${body}`;
	const key = await crypto.subtle.importKey(
		"raw",
		new TextEncoder().encode(secret),
		{ name: "HMAC", hash: "SHA-256" },
		false,
		["sign"]
	);
	const expected = new Uint8Array(
		await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(signed))
	);
	const expectedB64 = b64urlEncode(expected).replace(/-/g, "+").replace(/_/g, "/");

	// Header format: "v1,<sig1> v1,<sig2>" — any match wins.
	const sigs = signatureHeader.split(" ").map((s) => s.trim());
	for (const entry of sigs) {
		const [version, value] = entry.split(",");
		if (version !== "v1" || !value) continue;
		if (timingSafeEqual(value, expectedB64)) return true;
	}
	return false;
}

function timingSafeEqual(a: string, b: string): boolean {
	if (a.length !== b.length) return false;
	let diff = 0;
	for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
	return diff === 0;
}

export function uuidv4(): string {
	return crypto.randomUUID();
}
