interface ResendResponse {
	id?: string;
	message?: string;
}

const FROM = "Justrack <no-reply@justrack.app>";

export async function sendLicenseEmail(
	apiKey: string,
	to: string,
	licenseKey: string,
	orderId: string
): Promise<{ ok: boolean; error?: string }> {
	const body = {
		from: FROM,
		to: [to],
		subject: "Votre licence Justrack Pro",
		html: renderHtml(licenseKey, orderId),
		text: renderText(licenseKey, orderId),
	};
	const res = await fetch("https://api.resend.com/emails", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${apiKey}`,
			"Content-Type": "application/json",
		},
		body: JSON.stringify(body),
	});
	if (!res.ok) {
		const json = (await res.json().catch(() => ({}))) as ResendResponse;
		return { ok: false, error: json.message ?? `Resend ${res.status}` };
	}
	return { ok: true };
}

function renderText(key: string, orderId: string): string {
	return [
		"Merci d'avoir acheté Justrack Pro !",
		"",
		"Votre clé de licence :",
		key,
		"",
		"Comment l'utiliser :",
		"1. Ouvrez Justrack → Settings → Licence",
		"2. Collez la clé et cliquez sur Activer",
		"",
		`Numéro de commande : ${orderId}`,
		"Si vous perdez votre clé, récupérez-la sur https://justrack.app/license",
	].join("\n");
}

function renderHtml(key: string, orderId: string): string {
	const safeKey = key.replace(/[<>&]/g, (c) =>
		c === "<" ? "&lt;" : c === ">" ? "&gt;" : "&amp;"
	);
	return `<!doctype html><html><body style="font-family: -apple-system, system-ui, sans-serif; background: #f8f5ef; padding: 32px; color: #1b1b1b;">
		<div style="max-width: 560px; margin: 0 auto; background: #fff; border: 1px solid #e3dccd; border-radius: 12px; padding: 32px;">
			<h1 style="margin-top:0;">Merci !</h1>
			<p>Votre licence <strong>Justrack Pro</strong> est prête.</p>
			<pre style="background:#1b1b1b;color:#fff;padding:16px;border-radius:8px;white-space:pre-wrap;word-break:break-all;font-size:12px;">${safeKey}</pre>
			<h3>Comment l'activer</h3>
			<ol>
				<li>Ouvrez Justrack</li>
				<li>Settings → Licence</li>
				<li>Collez la clé et cliquez sur <strong>Activer</strong></li>
			</ol>
			<p style="color:#666;font-size:13px;">Numéro de commande : ${orderId}<br>
			Clé perdue ? Récupérez-la sur <a href="https://justrack.app/license">justrack.app/license</a>.</p>
		</div>
	</body></html>`;
}
