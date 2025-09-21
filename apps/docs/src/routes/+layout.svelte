<!-- +layout.svelte -->
<script lang="ts">
  import "../app.css";
  import { ModeWatcher } from "mode-watcher";
  import AppSidebar from "$lib/components/app-sidebar.svelte";
  import * as Breadcrumb from "$lib/components/ui/breadcrumb/index.js";
  import { Separator } from "$lib/components/ui/separator/index.js";
  import * as Sidebar from "$lib/components/ui/sidebar/index.js";
  import type { NavigationData, NavigationItem } from "$lib/docs-parser";
  import { page } from "$app/stores";

  let { data, children } = $props();
  const navData: NavigationData | undefined = data?.navData as NavigationData | undefined;
  
  // Check if current page is an error page
  const isErrorPage = $derived($page.error !== null);

  function findNavItemByUrl(url: string): { parent?: NavigationItem; item?: NavigationItem } | null {
    if (!navData) return null;
    for (const parent of navData.navMain) {
      if (parent.url === url) return { parent };
      for (const child of parent.items ?? []) {
        if (child.url === url) return { parent, item: child };
      }
    }
    return null;
  }

  const breadcrumb = $derived((): string[] => {
    const pathname = $page.url.pathname;
    // Try direct match first
    const match = findNavItemByUrl(pathname);
    if (match?.item && match.parent) {
      return [match.parent.title, match.item.title];
    }
    if (match?.parent) {
      return [match.parent.title];
    }
    // Fallback: build from segments
    const segments = pathname.split("/").filter(Boolean);
    return segments.slice(-2).map((s) => s.replace(/[-_]/g, " ")).map((t) => t.charAt(0).toUpperCase() + t.slice(1));
  });
</script>


<ModeWatcher />

{#if isErrorPage}
  <!-- Error pages render full-screen without sidebar -->
  {#if children}
    {@render children()}
  {/if}
{:else}
  <!-- Normal pages render with sidebar layout -->
  <Sidebar.Provider>
    <AppSidebar navData={navData} />

    <Sidebar.Inset>
      <header
        class="bg-background sticky top-0 flex h-16 shrink-0 items-center gap-2 border-b px-4"
      >
        <Sidebar.Trigger class="-ml-1" />
        <Separator orientation="vertical" class="mr-2 h-4" />

        <Breadcrumb.Root>
          <Breadcrumb.List>
            {#if breadcrumb().length > 1}
              <Breadcrumb.Item class="hidden md:block">
                <Breadcrumb.Link href="#">{breadcrumb()[0]}</Breadcrumb.Link>
              </Breadcrumb.Item>
              <Breadcrumb.Separator class="hidden md:block" />
              <Breadcrumb.Item>
                <Breadcrumb.Page>{breadcrumb()[1]}</Breadcrumb.Page>
              </Breadcrumb.Item>
            {:else if breadcrumb().length === 1}
              <Breadcrumb.Item>
                <Breadcrumb.Page>{breadcrumb()[0]}</Breadcrumb.Page>
              </Breadcrumb.Item>
            {/if}
          </Breadcrumb.List>
        </Breadcrumb.Root>
      </header>

      <main class="flex flex-1 flex-col gap-4 p-4">
        {#if children}
          {@render children()}
        {:else}
          {#each Array.from({ length: 24 }) as _, index (index)}
            <div class="bg-muted/50 aspect-video h-12 w-full rounded-lg"></div>
          {/each}
        {/if}
      </main>
    </Sidebar.Inset>
  </Sidebar.Provider>
{/if}
