import { mdsvex } from "mdsvex";
import rehypeShiki from "@shikijs/rehype";
import adapter from "@sveltejs/adapter-node";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";

/** @type {import('@sveltejs/kit').Config} */
const config = {
  // Consult https://kit.svelte.dev/docs/integrations#preprocessors
  // for more information about preprocessors
  preprocess: [
    vitePreprocess(),
    mdsvex({
      rehypePlugins: [
        [
          rehypeShiki,
          {
            themes: {
              light: "github-light-default",
              dark: "github-dark-default"
            }
          }
        ]
      ]
    })
  ],
  kit: {
    adapter: adapter(),
    alias: { "@/*": "./src/lib/*" }
  },
  extensions: [".svelte", ".svx"]
};

export default config;
