<script lang="ts">
  import { resolveComponent } from "$lib/content-index";
  import { page } from "$app/stores";
  const params = $derived({
    version: decodeURIComponent($page.params.version || ''),
    category: decodeURIComponent($page.params.category || ''),
    slug: decodeURIComponent($page.params.slug || ''),
  });
  const Component = $derived(() => {
    if (!params.version || !params.category || !params.slug) return null;
    return resolveComponent({ version: params.version, category: params.category, slug: params.slug });
  });
</script>

<section class="container mx-auto max-w-4xl text-foreground">
  {#if Component()}
    {@const C = Component() as any}
    <div class="prose max-w-none dark:prose-invert">
      <C />
    </div>
  {:else}
    <p class="text-muted-foreground">Documentation page not found.</p>
  {/if}
</section>
