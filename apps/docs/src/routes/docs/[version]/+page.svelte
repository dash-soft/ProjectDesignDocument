<script lang="ts">
  import { resolveComponent } from "$lib/content-index";
  import { page } from "$app/stores";
  const version = $derived(decodeURIComponent(($page.params.version ?? '') as string));
  const Component = $derived(() => resolveComponent({ version }));
</script>

<section class="container mx-auto max-w-4xl text-foreground">
  {#if Component()}
    {@const C = Component() as any}
    <div class="prose max-w-none dark:prose-invert">
      <C />
    </div>
  {:else}
    <p class="text-muted-foreground">Main documentation not found for this version.</p>
  {/if}
  
</section>
