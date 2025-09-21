<script lang="ts" module>
  // no module-level data
</script>

<script lang="ts">
	import SearchForm from "./search-form.svelte";
	import VersionSwitcher from "./version-switcher.svelte";
	import * as Collapsible from "$lib/components/ui/collapsible/index.js";
	import * as Sidebar from "$lib/components/ui/sidebar/index.js";
	import ChevronRightIcon from "@lucide/svelte/icons/chevron-right";
	import type { ComponentProps } from "svelte";
  import type { NavigationData } from "$lib/docs-parser";
  import { page } from "$app/stores";

	let { ref = $bindable(null), navData, ...restProps }: ComponentProps<typeof Sidebar.Root> & { navData?: NavigationData } = $props();
	const navItems = $derived(navData?.navMain ?? []);
  const currentPath = $derived($page.url.pathname);
</script>

<Sidebar.Root bind:ref {...restProps}>
	<Sidebar.Header>
		{#if navData}
			<VersionSwitcher versions={navData.versions} defaultVersion={navData.versions?.[0]} />
		{/if}
		<SearchForm />
	</Sidebar.Header>
	<Sidebar.Content class="gap-0">
		<!-- We create a collapsible SidebarGroup for each parent. -->
		{#if navData}
			{#each navItems as item (item.title)}
			<Collapsible.Root title={item.title} open class="group/collapsible">
				<Sidebar.Group>
					<Sidebar.GroupLabel
						class="group/label text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground text-sm"
					>
						{#snippet child({ props })}
							<Collapsible.Trigger {...props}>
								{item.title}
								<ChevronRightIcon
									class="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-90"
								/>
							</Collapsible.Trigger>
						{/snippet}
					</Sidebar.GroupLabel>
					<Collapsible.Content>
						<Sidebar.GroupContent>
							<Sidebar.Menu>
								{#each (item.items ?? []) as subItem (subItem.title)}
									<Sidebar.MenuItem>
										<Sidebar.MenuButton isActive={subItem.url === currentPath}>
											{#snippet child({ props })}
												<a href={subItem.url} {...props}>{subItem.title}</a>
											{/snippet}
										</Sidebar.MenuButton>
									</Sidebar.MenuItem>
								{/each}
							</Sidebar.Menu>
						</Sidebar.GroupContent>
					</Collapsible.Content>
				</Sidebar.Group>
			</Collapsible.Root>
			{/each}
		{/if}
	</Sidebar.Content>
	<Sidebar.Rail />
</Sidebar.Root>
