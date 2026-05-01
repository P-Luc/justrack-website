<script lang="ts">
	let email = $state("");
	let role = $state("");
	let wantsBeta = $state(true);
	let status = $state<"idle" | "submitting" | "ok" | "error">("idle");
	let errorMsg = $state("");

	async function submitBeta(e: SubmitEvent) {
		e.preventDefault();
		if (status === "submitting") return;
		status = "submitting";
		errorMsg = "";
		try {
			const res = await fetch("/api/beta", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email, role, wantsBeta }),
			});
			if (!res.ok) {
				const data = (await res.json().catch(() => ({}))) as { error?: string };
				errorMsg =
					data.error === "rate limited"
						? "Trop d'essais — réessayez dans une heure."
						: data.error === "invalid email"
							? "Cette adresse courriel n'a pas l'air valide."
							: "Quelque chose a cloché. Réessayez ?";
				status = "error";
				return;
			}
			status = "ok";
		} catch {
			errorMsg = "Pas de réseau ? Réessayez.";
			status = "error";
		}
	}
</script>

<svelte:head>
	<title>Justrack — Votre journée de travail, déjà écrite</title>
	<meta
		name="description"
		content="Justrack écrit votre feuille de temps à votre place. Local, privé, sans minuteur. Pour macOS."
	/>
</svelte:head>

<!-- HEADER -->
<div class="container">
	<header class="site">
		<a class="brand" href="#top">
			<img src="/rustrack-logo.svg" alt="Justrack" />
			<span class="wordmark">Justrack</span>
		</a>
		<nav class="top">
			<a class="link" href="#features">Fonctionnalités</a>
			<a class="link" href="#how">Comment ça marche</a>
			<a class="link" href="#beta">Beta</a>
			<a class="link" href="#faq">FAQ</a>
			<div class="lang">
				<a href="#lang" data-lang="en">EN</a>
				<span class="sep">/</span>
				<a href="#lang" data-lang="fr" data-active="true">FR</a>
			</div>
			<a class="btn btn-primary" href="#beta">Demander la beta</a>
		</nav>
	</header>
</div>

<!-- HERO -->
<div class="container">
	<section class="hero">
		<div class="hero-inner">
			<span class="stamp"><span class="bdot"></span>Votre PM va vous adorer</span>
			<h1 class="display">
				Le <span class="strike">vendredi timesheet</span> est annulé.<br />
				Votre semaine est <span class="orange">déjà remplie</span>, à la minute près. <span class="blue">✎</span>
			</h1>
			<p class="lede">
				Pas de minuteur à démarrer. Pas de « j'ai fait quoi mardi&nbsp;? ». Justrack regarde
				tranquillement vos applications et livre à votre PM une feuille de temps <b>précise, prête à
				envoyer</b>.
			</p>
			<div class="cta-row">
				<a class="btn btn-primary btn-lg" href="#beta">↓ Rejoindre la beta</a>
				<a class="btn btn-ghost btn-lg" href="#how">Voir comment ça marche</a>
			</div>
			<div class="cta-note">
				<svg
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2.2"
					stroke-linecap="round"
					stroke-linejoin="round"
					><path d="M9 12l2 2 4-4" /><circle cx="12" cy="12" r="10" /></svg
				>
				100% local · Aucun compte requis · Aucun tracking
			</div>
		</div>

		<!-- APP PREVIEW -->
		<div class="app-wrap">
			<div class="tape tl"></div>
			<div class="tape tr"></div>
			<div class="app-shell">
				<div class="app-chrome">
					<div class="dot r"></div>
					<div class="dot y"></div>
					<div class="dot g"></div>
					<span class="title">Justrack — Jeudi, 16 avril</span>
				</div>
				<div class="app-body">
					<aside class="app-side">
						<div class="app-logo">
							<img src="/rustrack-logo.svg" alt="" />
							<span>Justrack</span>
						</div>
						<div class="app-nav-item">
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
								><rect x="3" y="3" width="7" height="7" rx="1" /><rect
									x="14"
									y="3"
									width="7"
									height="7"
									rx="1"
								/><rect x="3" y="14" width="7" height="7" rx="1" /><rect
									x="14"
									y="14"
									width="7"
									height="7"
									rx="1"
								/></svg
							>Tableau de bord
						</div>
						<div class="app-nav-item active">
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
								><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg
							>Feuille de temps
						</div>
						<div class="app-nav-item">
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
								><path
									d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"
								/><rect x="9" y="3" width="6" height="4" rx="1" /></svg
							>Tâches
						</div>
						<div class="app-nav-item">
							<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
								><circle cx="12" cy="12" r="3" /><path
									d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2"
								/></svg
							>Réglages
						</div>
						<div class="bottom"><span class="hint">Fait main avec soin</span></div>
					</aside>
					<div class="app-main">
						<div class="app-title-row">
							<div>
								<h3>Aujourd'hui</h3>
								<div class="sub">7h 42min enregistrées · 5 applications</div>
							</div>
							<div class="app-date">16 avr 2026</div>
						</div>

						<div class="timeline">
							<div class="tl-row">
								<span class="tl-time">9:00</span>
								<div class="tl-bar">
									<div class="tl-seg" style="left:0%;width:18%;background:#0984e3;">VS Code</div>
									<div class="tl-seg" style="left:18%;width:8%;background:#00b894;">Slack</div>
									<div class="tl-seg" style="left:26%;width:22%;background:#0984e3;">VS Code</div>
									<div class="tl-seg" style="left:48%;width:12%;background:#6c5ce7;">Figma</div>
									<div class="tl-seg" style="left:60%;width:6%;background:#e17055;">Safari</div>
									<div class="tl-seg" style="left:66%;width:18%;background:#0984e3;">VS Code</div>
									<div class="tl-seg" style="left:84%;width:10%;background:#00b894;">Slack</div>
									<div class="tl-seg" style="left:94%;width:6%;background:#d63031;">Meet</div>
								</div>
								<span class="tl-time">17:00</span>
							</div>
						</div>

						<div style="margin-top:18px;">
							<div class="timesheet-row">
								<div class="ts-color" style="background:#0984e3;"></div>
								<div class="ts-name">VS Code — projet Aurora</div>
								<span class="ts-tag">#dev · PROJ-412</span>
								<span class="ts-dur">3h 58m</span>
							</div>
							<div class="timesheet-row">
								<div class="ts-color" style="background:#6c5ce7;"></div>
								<div class="ts-name">Figma — Refonte onboarding</div>
								<span class="ts-tag">#design</span>
								<span class="ts-dur">1h 12m</span>
							</div>
							<div class="timesheet-row">
								<div class="ts-color" style="background:#00b894;"></div>
								<div class="ts-name">Slack · Discussion équipe</div>
								<span class="ts-tag">#comm</span>
								<span class="ts-dur">1h 02m</span>
							</div>
							<div class="timesheet-row">
								<div class="ts-color" style="background:#d63031;"></div>
								<div class="ts-name">Google Meet — Sprint review</div>
								<span class="ts-tag">#réunion</span>
								<span class="ts-dur">48m</span>
							</div>
							<div class="timesheet-row">
								<div class="ts-color" style="background:#e17055;"></div>
								<div class="ts-name">Safari — Docs &amp; recherche</div>
								<span class="ts-tag">#divers</span>
								<span class="ts-dur">42m</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</section>
</div>

<!-- PROBLEM SECTION -->
<div class="container">
	<section>
		<div class="section-head">
			<span class="section-kicker">~ soyons honnêtes ~</span>
			<h2>On déteste tous <span class="hl">remplir ses timesheets</span></h2>
			<p>
				Vous connaissez ce moment, le vendredi à 16h, quand il faut se souvenir de ce qu'on a fait
				lundi.
			</p>
		</div>
		<div class="problem-row">
			<div class="note">
				<span class="q">“</span>
				J'ai encore oublié de démarrer mon minuteur ce matin. Et l'autre… il tournait tout seul pendant
				le lunch.
				<div class="who">— Léa, développeuse</div>
			</div>
			<div class="note">
				<span class="q">“</span>
				Vendredi après-midi je devine littéralement mes heures. « 2h sur PROJ‑312 ? Allez, mettons
				2h30. »
				<div class="who">— Marc, consultant</div>
			</div>
			<div class="note">
				<span class="q">“</span>
				Les apps de tracking me filment, me photographient, envoient tout à un serveur. Non merci.
				<div class="who">— Sophie, designer senior</div>
			</div>
		</div>
	</section>
</div>

<!-- FEATURES -->
<div class="container">
	<section id="features">
		<div class="section-head">
			<span class="section-kicker">~ les ingrédients ~</span>
			<h2>Pensé pour <span class="hl">disparaître</span> dans votre journée</h2>
			<p>Six fonctions. Rien de plus, rien de moins. Le reste, c'est du bruit.</p>
			<div class="doodle-divider">
				<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
					><path d="M4 12h16M12 4l8 8-8 8" /></svg
				>
			</div>
		</div>

		<div class="grid-3">
			<div class="feature a">
				<div class="icon-wrap">
					<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
						><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3" /></svg
					>
				</div>
				<div class="corner-doodle">★ silencieux</div>
				<h3>Suivi passif</h3>
				<p>
					Aucun bouton à cliquer. Justrack regarde quelle app est au premier plan et fait le reste.
					Vous codez, il note.
				</p>
			</div>

			<div class="feature b">
				<div class="icon-wrap">
					<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
						><rect x="3" y="4" width="18" height="16" rx="2" /><line x1="3" y1="10" x2="21" y2="10" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="16" y1="2" x2="16" y2="6" /></svg
					>
				</div>
				<div class="corner-doodle">✎ auto</div>
				<h3>Feuille de temps auto</h3>
				<p>
					Chaque soir, une feuille de temps prête à soumettre. Regroupée par client, par projet, par
					tâche. Vous n'avez qu'à vérifier.
				</p>
			</div>

			<div class="feature c">
				<div class="icon-wrap">
					<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
						><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg
					>
				</div>
				<div class="corner-doodle">∅ cloud</div>
				<h3>100% local</h3>
				<p>
					Vos données restent sur votre machine. Chiffrées, privées, à vous. Aucun serveur, aucun
					abonnement caché.
				</p>
			</div>

			<div class="feature d">
				<div class="icon-wrap">
					<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
						><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /></svg
					>
				</div>
				<div class="corner-doodle">→ Teamwork</div>
				<h3>Sync Teamwork &amp; Jira</h3>
				<p>
					Connectez votre système de tickets. Justrack propose automatiquement à quelle tâche
					assigner chaque bloc.
				</p>
			</div>

			<div class="feature e">
				<div class="icon-wrap">
					<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
						><path d="M3 3v18h18" /><path d="M7 14l4-4 4 4 6-6" /></svg
					>
				</div>
				<div class="corner-doodle">+ insights</div>
				<h3>Tableau de bord</h3>
				<p>
					Où va votre temps, par heure, par jour, par semaine. Découvrez que vos mardis sont des
					lundis déguisés.
				</p>
			</div>

			<div class="feature f">
				<div class="icon-wrap">
					<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
						><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 9h8M8 13h6" /></svg
					>
				</div>
				<div class="corner-doodle">✐ édit.</div>
				<h3>Édition manuelle</h3>
				<p>
					Une pause café prolongée ? Un appel hors app ? Ajoutez, fusionnez, renommez les blocs d'un
					glisser-déposer.
				</p>
			</div>
		</div>
	</section>
</div>

<!-- HOW IT WORKS -->
<div class="container">
	<section id="how">
		<div class="section-head">
			<span class="section-kicker">~ trois gestes, c'est tout ~</span>
			<h2>D'une app ouverte à une <span class="hl">ligne de facturation</span></h2>
		</div>

		<div class="how-wrap">
			<ol class="steps">
				<li>
					<div class="num">1</div>
					<div>
						<div class="body-t">Vous travaillez. Normalement.</div>
						<div class="body-d">
							Codez, éditez, répondez à des emails. Justrack vit dans la barre de menu et prend des
							notes discrètes sur l'app au premier plan.
						</div>
					</div>
				</li>
				<li>
					<div class="num">2</div>
					<div>
						<div class="body-t">Il regroupe les moments qui vont ensemble</div>
						<div class="body-d">
							30 secondes sur Slack ne vaut pas un changement de tâche. Justrack identifie les
							vraies sessions et ignore le bruit.
						</div>
					</div>
				</li>
				<li>
					<div class="num">3</div>
					<div>
						<div class="body-t">Vous validez d'un clic</div>
						<div class="body-d">
							Le soir, ouvrez l'app, vérifiez les blocs, corrigez deux lignes, validez. 2 minutes au
							lieu de 20.
						</div>
					</div>
				</li>
				<li>
					<div class="num">4</div>
					<div>
						<div class="body-t">Export vers Teamwork, Jira, ou CSV</div>
						<div class="body-d">
							Vos heures partent où elles doivent aller. Ou restent chez vous, si c'est ce que vous
							préférez.
						</div>
					</div>
				</li>
			</ol>

			<div class="how-visual">
				<div class="visual-title">📌 Mardi, dans la vie réelle</div>
				<div class="app-card">
					<div class="app-ic" style="background:#0984e3;">Co</div>
					<span class="appname">VS Code · aurora/src/auth</span>
					<span class="appdur">09:04 → 10:47</span>
				</div>
				<div class="app-card">
					<div class="app-ic" style="background:#00b894;">Sl</div>
					<span class="appname">Slack · #team-product</span>
					<span class="appdur">10:47 → 11:02</span>
				</div>
				<div class="app-card">
					<div class="app-ic" style="background:#0984e3;">Co</div>
					<span class="appname">VS Code · aurora/src/auth</span>
					<span class="appdur">11:02 → 12:31</span>
				</div>
				<div class="app-card">
					<div class="app-ic" style="background:#d63031;">Me</div>
					<span class="appname">Google Meet · Sprint review</span>
					<span class="appdur">14:00 → 14:46</span>
				</div>

				<div class="arrow-down">
					<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
						><path d="M12 5v14M5 12l7 7 7-7" /></svg
					>
				</div>

				<div class="ts-output">
					<div class="head">Feuille de temps — mardi</div>
					<div class="line">
						<span class="t">Aurora — dev auth</span><span class="h">3h 10m</span>
					</div>
					<div class="line">
						<span class="t">Aurora — sprint review</span><span class="h">0h 46m</span>
					</div>
					<div class="line">
						<span class="t">Interne — communication</span><span class="h">0h 15m</span>
					</div>
					<div class="total"><span class="t">TOTAL</span><span class="h">4h 11m</span></div>
				</div>
			</div>
		</div>
	</section>
</div>

<!-- PRIVACY -->
<div class="container">
	<section id="privacy" style="padding-top:32px;">
		<div class="privacy">
			<div>
				<h2>Vos données, <span class="no">pas les miennes</span></h2>
				<p>
					Justrack n'envoie rien, nulle part. Pas de télémétrie, pas d'analytics, pas de « pour
					améliorer votre expérience ». Votre journée vous appartient.
				</p>
				<a class="btn btn-primary" href="#faq">En savoir plus →</a>
			</div>
			<div class="privacy-checks">
				<div class="pc-item">
					<div class="mark">✓</div>
					<div>
						<b>Base de données locale, chiffrée</b>
						<span class="d">SQLite chiffré avec votre clé macOS. Personne d'autre n'y touche.</span>
					</div>
				</div>
				<div class="pc-item">
					<div class="mark">✓</div>
					<div>
						<b>Aucune capture d'écran, jamais</b>
						<span class="d"
							>On enregistre le nom de l'app, pas son contenu. Votre écran reste le vôtre.</span
						>
					</div>
				</div>
				<div class="pc-item">
					<div class="mark">✓</div>
					<div>
						<b>Aucun compte, aucun serveur</b>
						<span class="d"
							>Pas d'inscription, pas de mot de passe. Votre appareil, c'est tout.</span
						>
					</div>
				</div>
				<div class="pc-item">
					<div class="mark">✓</div>
					<div>
						<b>Fonctionne hors-ligne</b>
						<span class="d">Avion, train, chalet. Justrack tourne sans demander Internet.</span>
					</div>
				</div>
			</div>
		</div>
	</section>
</div>

<!-- BETA SIGNUP -->
<div class="container">
	<section id="beta">
		<div class="section-head">
			<span class="section-kicker">~ pas encore en vente ~</span>
			<h2>Justrack est en <span class="hl">beta privée</span></h2>
			<p>
				Une petite équipe teste l'app en ce moment. Laissez votre courriel pour être prévenu — ou
				demandez votre place dans la beta.
			</p>
		</div>

		<div class="beta-card-wrap">
			<div class="beta-card">
				<div class="beta-stamp">★ accès limité</div>

				{#if status === "ok"}
					<div class="beta-success">
						<div class="beta-success-icon">✓</div>
						<h3>C'est noté.</h3>
						<p>
							Vous serez parmi les premiers prévenus. {wantsBeta
								? "On revient vers vous dès qu'une place se libère dans la beta."
								: "Aucun spam, juste une note quand l'app est prête."}
						</p>
					</div>
				{:else}
					<form class="beta-form" onsubmit={submitBeta} novalidate>
						<label class="beta-field">
							<span class="beta-label">Votre courriel</span>
							<input
								type="email"
								required
								autocomplete="email"
								placeholder="vous@exemple.com"
								bind:value={email}
								disabled={status === "submitting"}
							/>
						</label>

						<label class="beta-field">
							<span class="beta-label">Que faites-vous comme travail ? <span class="opt">— optionnel</span></span>
							<textarea
								rows="3"
								placeholder="Dev freelance, consultant, designer, agence…"
								bind:value={role}
								maxlength="500"
								disabled={status === "submitting"}
							></textarea>
							<span class="beta-help">Ça aide à choisir qui tester en premier.</span>
						</label>

						<label class="beta-check">
							<input type="checkbox" bind:checked={wantsBeta} disabled={status === "submitting"} />
							<span>Je veux essayer la <b>beta</b> dès que possible</span>
						</label>

						{#if status === "error"}
							<div class="beta-err">{errorMsg}</div>
						{/if}

						<button
							type="submit"
							class="btn btn-primary btn-lg beta-submit"
							disabled={status === "submitting"}
						>
							{status === "submitting" ? "Un instant…" : "M'inscrire"}
						</button>

						<p class="beta-foot">
							Pas de spam. Pas de revente. Juste un courriel quand il y a du nouveau.
						</p>
					</form>
				{/if}
			</div>
		</div>
	</section>
</div>

<!-- TESTIMONIALS -->
<div class="container">
	<section>
		<div class="section-head">
			<span class="section-kicker">~ gens qui s'en sont débarrassés ~</span>
			<h2>Des <span class="hl">vendredis</span> soudainement moins moches</h2>
		</div>

		<div class="quotes">
			<div class="quote">
				<span class="bigq">“</span>
				<p>
					Je n'avais pas réalisé à quel point je détestais les timesheets avant de ne plus avoir à
					les remplir. Littéralement 3 minutes le vendredi soir maintenant.
				</p>
				<div class="who">
					<div class="av">AM</div>
					<div>
						<div class="name">Antoine Marchand</div>
						<div class="role">Dev senior · agence web</div>
					</div>
				</div>
			</div>

			<div class="quote">
				<span class="bigq">“</span>
				<p>
					C'est la première app de tracking que je n'ai pas désinstallée au bout d'une semaine. Le
					fait qu'elle soit <i>invisible</i> fait toute la différence.
				</p>
				<div class="who">
					<div class="av">JB</div>
					<div>
						<div class="name">Julie Boulanger</div>
						<div class="role">Designer produit freelance</div>
					</div>
				</div>
			</div>

			<div class="quote">
				<span class="bigq">“</span>
				<p>
					J'ai facturé 6h de plus le premier mois. Pas parce que je trichais — parce que j'oubliais
					de démarrer le chrono. Justrack s'est payée en 3 jours.
				</p>
				<div class="who">
					<div class="av">RT</div>
					<div>
						<div class="name">Raphaël T.</div>
						<div class="role">Consultant indépendant</div>
					</div>
				</div>
			</div>
		</div>
	</section>
</div>

<!-- FAQ -->
<div class="container">
	<section id="faq">
		<div class="section-head">
			<span class="section-kicker">~ ce qu'on nous demande ~</span>
			<h2>Questions <span class="hl">raisonnables</span></h2>
		</div>

		<div class="faq">
			<details open>
				<summary>Est-ce que Justrack prend des captures d'écran ?<span class="chev">+</span></summary>
				<p>
					Non. Jamais. Justrack enregistre uniquement le nom de l'application au premier plan et, si
					vous l'autorisez, le titre de la fenêtre. Aucune image, aucun enregistrement de frappe,
					aucun contenu.
				</p>
			</details>
			<details>
				<summary>Est-ce que mes données partent dans le cloud ?<span class="chev">+</span></summary>
				<p>
					Non. Tout reste sur votre Mac dans une base SQLite chiffrée. Même les intégrations Teamwork
					et Jira sont locales : Justrack parle directement à leur API depuis votre machine, sans
					passer par nos serveurs (on n'en a pas).
				</p>
			</details>
			<details>
				<summary
					>Qu'est-ce qui se passe quand je change de projet 15 fois dans la matinée ?<span
						class="chev">+</span
					></summary
				>
				<p>
					Justrack garde tout. À la fin de la journée, il regroupe les micro-sessions qui se
					ressemblent et ignore les passages éclair (moins de 30 secondes). Vous pouvez ajuster le
					seuil dans les réglages.
				</p>
			</details>
			<details>
				<summary>Ça fonctionne avec Windows ou Linux ?<span class="chev">+</span></summary>
				<p>
					Pour l'instant, uniquement macOS (Intel et Apple Silicon). Une version Linux est en beta
					privée. Windows arrive, probablement à l'automne 2026.
				</p>
			</details>
			<details>
				<summary>Combien ça va coûter ?<span class="chev">+</span></summary>
				<p>
					On y travaille encore. Pendant la beta, c'est gratuit. À la sortie, ce sera un achat
					unique modeste, pas un abonnement — on déteste les abonnements autant que vous. Inscrivez-vous
					ci-dessus pour être prévenu du prix avant tout le monde.
				</p>
			</details>
			<details>
				<summary
					>Est-ce que je peux éditer ce que Justrack a enregistré ?<span class="chev">+</span
					></summary
				>
				<p>
					Bien sûr. Chaque bloc est éditable : renommer, fusionner, diviser, supprimer, changer de
					projet. Justrack est une suggestion intelligente, pas une surveillance.
				</p>
			</details>
		</div>
	</section>
</div>

<!-- FINAL CTA -->
<div class="container">
	<section id="download">
		<div class="cta-block">
			<h2>Arrêtez de deviner <span class="y">vos heures.</span></h2>
			<p>
				Justrack arrive bientôt. Laissez votre courriel pour être prévenu — ou demandez à tester la
				beta avant tout le monde.
			</p>
			<a class="btn btn-primary btn-lg" href="#beta">↓ Rejoindre la beta</a>
		</div>
	</section>
</div>

<!-- FOOTER -->
<div class="container">
	<footer class="site">
		<div class="row">
			<div class="lft">
				<a class="brand" href="#top">
					<img src="/rustrack-logo.svg" alt="" />
					<span class="wordmark">Justrack</span>
				</a>
				<p>
					Un petit logiciel Mac qui écrit votre feuille de temps pour vous. Local, privé, fait main,
					à Montréal.
				</p>
			</div>

			<div class="f-cols">
				<div class="f-col">
					<h6>Produit</h6>
					<a href="#features">Fonctionnalités</a>
					<a href="#beta">Beta</a>
					<a href="#faq">FAQ</a>
					<a href="/changelog">Changelog</a>
				</div>
				<div class="f-col">
					<h6>Ressources</h6>
					<a href="/docs">Documentation</a>
					<a href="mailto:hello@stlaurent.dev">Support</a>
					<a href="/blog">Blog</a>
					<a href="/license">Récupérer ma licence</a>
					<a href="mailto:hello@stlaurent.dev">Nous écrire</a>
				</div>
				<div class="f-col">
					<h6>Légal</h6>
					<a href="/privacy">Confidentialité</a>
					<a href="/eula">Conditions (EULA)</a>
					<a href="https://stlaurent.dev">stlaurent.dev</a>
				</div>
			</div>
		</div>

		<div class="f-bottom">
			<span class="made">✎ Fait main avec soin, à Montréal</span>
			<div class="soc">
				<a href="mailto:hello@stlaurent.dev" title="Email" aria-label="Email">
					<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
						><path
							d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
						/><polyline points="22,6 12,13 2,6" /></svg
					>
				</a>
			</div>
			<span>© 2026 Justrack · Pierre-Luc St-Laurent</span>
		</div>
	</footer>
</div>
