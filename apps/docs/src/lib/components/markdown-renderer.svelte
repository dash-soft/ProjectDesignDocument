<script lang="ts">
  let { html }: { html: string } = $props();
</script>

<div class="prose prose-invert max-w-none">
  {@html html}
</div>
