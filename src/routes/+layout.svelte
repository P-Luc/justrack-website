<script lang="ts">
	import './layout.css';

	let { children } = $props();
</script>

<svelte:head><link rel="icon" href="/rustrack-logo.svg" type="image/svg+xml" /></svelte:head>
{@render children()}
