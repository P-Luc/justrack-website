<script lang="ts">
	let email = $state("");
	let status = $state<"idle" | "sending" | "sent" | "error" | "limited">("idle");
	let message = $state("");

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		if (!email.trim()) return;
		status = "sending";
		message = "";
		try {
			const res = await fetch("/api/licenses/resend", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email: email.trim() }),
			});
			if (res.status === 429) {
				status = "limited";
				message = "Trop de demandes. Réessayez dans une heure.";
				return;
			}
			if (!res.ok) {
				status = "error";
				message = "Une erreur est survenue. Réessayez plus tard.";
				return;
			}
			status = "sent";
			message = "Si ce courriel a acheté Justrack, votre clé vient d'être renvoyée.";
		} catch {
			status = "error";
			message = "Impossible de contacter le serveur.";
		}
	}
</script>

<svelte:head>
	<title>Récupérer ma licence — Justrack</title>
</svelte:head>

<div class="container">
	<section class="license-page">
		<h1>Récupérer ma licence</h1>
		<p class="lede">
			Entrez le courriel utilisé lors de l'achat. Nous vous renverrons votre clé Justrack Pro.
		</p>

		<form onsubmit={submit} class="license-form">
			<label for="email">Courriel</label>
			<input
				id="email"
				type="email"
				required
				bind:value={email}
				placeholder="vous@exemple.com"
				disabled={status === "sending"}
			/>
			<button type="submit" class="btn btn-primary" disabled={status === "sending"}>
				{status === "sending" ? "Envoi..." : "Renvoyer ma clé"}
			</button>
		</form>

		{#if message}
			<p class="msg" class:error={status === "error" || status === "limited"}>{message}</p>
		{/if}

		<p class="hint">
			Pas encore de licence ? <a href="/#pricing">Voir les tarifs</a>
		</p>
	</section>
</div>

<style>
	.license-page {
		max-width: 560px;
		margin: 80px auto;
		padding: 40px;
	}
	.license-form {
		display: flex;
		flex-direction: column;
		gap: 12px;
		margin-top: 24px;
	}
	.license-form input {
		padding: 12px 14px;
		border: 1px solid #c9c0ae;
		border-radius: 8px;
		font-size: 16px;
	}
	.license-form .btn {
		align-self: flex-start;
	}
	.msg {
		margin-top: 16px;
		padding: 12px 14px;
		background: #eef7ea;
		border-radius: 8px;
	}
	.msg.error {
		background: #fdecea;
	}
	.hint {
		margin-top: 32px;
		color: #666;
		font-size: 14px;
	}
</style>
