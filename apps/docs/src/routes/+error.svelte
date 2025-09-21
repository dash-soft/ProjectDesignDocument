<script lang="ts">
  import HomeIcon from "@lucide/svelte/icons/home";
  import ArrowLeftIcon from "@lucide/svelte/icons/arrow-left";
  import SearchIcon from "@lucide/svelte/icons/search";
  import AlertTriangleIcon from "@lucide/svelte/icons/alert-triangle";
  import MonitorIcon from "@lucide/svelte/icons/monitor";
  import ClockIcon from "@lucide/svelte/icons/clock";
  import GlobeIcon from "@lucide/svelte/icons/globe";
  import SunMoonIcon from "@lucide/svelte/icons/sun-moon";
  import NetworkIcon from "@lucide/svelte/icons/wifi";
  import Button from "$lib/components/ui/button/button.svelte";
  import { onMount } from "svelte";
  import * as Terminal from "$lib/components/ui/terminal";

  let { error, status } = $props<{ error: Error & { message?: string }; status: number }>();

  const memes = [
    "It works on my machine 😅",
    "99 little bugs in the code… take one down, patch it around… 127 little bugs in the code 🐞",
    "Git blame won’t save you this time 🕵️",
    "Have you tried turning it off and on again? 💡",
    "Ship it. We’ll fix it in prod. 🚢",
    "npm i hope-this-works 📦",
    "I don’t always test my code, but when I do, I do it in production. 🎭",
  ];
  const meme = memes[Math.floor(Math.random() * memes.length)];
  const commitMsg = meme.replaceAll('"', '\\"');

  const info = $state({
    ua: "",
    viewport: "",
    timezone: "",
    locale: "",
    theme: "",
    online: true,
    platform: "",
    browser: "",
    browserVersion: "",
    os: "",
    osVersion: "",
    engine: "",
    architecture: "",
    architectureConfidence: "low" as "low" | "medium" | "high",
  });

  function parseUA(ua: string) {
    const res = { browser: "", browserVersion: "", os: "", osVersion: "", engine: "" };
    // Browser & version
    const safari = /Version\/(\d+\.\d+).*Safari\//.exec(ua);
    const chrome = /Chrome\/(\d+\.\d+).*Safari\//.exec(ua) || /CriOS\/(\d+\.\d+)/.exec(ua);
    const firefox = /Firefox\/(\d+\.\d+)/.exec(ua);
    if (safari && !/Chrome\//.test(ua)) {
      res.browser = "Safari"; res.browserVersion = safari[1];
    } else if (chrome) { res.browser = "Chrome"; res.browserVersion = chrome[1]; }
    else if (firefox) { res.browser = "Firefox"; res.browserVersion = firefox[1]; }
    else {
      const m = /(\w+)\/(\d+[^\s]*)/.exec(ua);
      if (m) { res.browser = m[1]; res.browserVersion = m[2]; }
    }
    // Engine
    if (/AppleWebKit\//.test(ua)) res.engine = "WebKit";
    if (/Gecko\//.test(ua) && !/like Gecko/.test(ua)) res.engine = "Gecko";
    if (/Chrome\//.test(ua)) res.engine = "Blink";
    // OS
    const mac = /Mac OS X (\d+[_.]\d+(?:[_.]\d+)?)/.exec(ua);
    const win = /Windows NT (\d+[_.]\d+)/.exec(ua);
    const ios = /iPhone OS (\d+[_.]\d+)/.exec(ua) || /iPad; CPU OS (\d+[_.]\d+)/.exec(ua);
    const android = /Android (\d+[_.]\d+)/.exec(ua);
    if (mac) { res.os = "macOS"; res.osVersion = mac[1].replaceAll('_', '.'); }
    else if (ios) { res.os = "iOS"; res.osVersion = ios[1].replaceAll('_', '.'); }
    else if (android) { res.os = "Android"; res.osVersion = android[1]; }
    else if (win) { res.os = "Windows"; res.osVersion = win[1]; }
    return res;
  }

  onMount(async () => {
    try {
      info.ua = navigator.userAgent;
      info.viewport = `${window.innerWidth} × ${window.innerHeight}`;
      info.timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      info.locale = navigator.language;
      info.theme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'Dark' : 'Light';
      info.online = navigator.onLine;
      info.platform = (navigator as any).platform || '';

      const parsed = parseUA(info.ua);
      info.browser = parsed.browser;
      info.browserVersion = parsed.browserVersion;
      info.os = parsed.os;
      info.osVersion = parsed.osVersion;
      info.engine = parsed.engine;

      // Try User-Agent Client Hints for architecture if supported
      const anyNav: any = navigator as any;
      if (anyNav.userAgentData && typeof anyNav.userAgentData.getHighEntropyValues === 'function') {
        try {
          const data = await anyNav.userAgentData.getHighEntropyValues(["architecture", "platform", "platformVersion"]);
          if (data?.architecture) {
            info.architecture = data.architecture; // e.g., "arm" or "x86"
            info.architectureConfidence = "high";
          }
          if (data?.platform) {
            info.platform = data.platform; // e.g., "macOS"
          }
        } catch {}
      }

      // Heuristic fallback for architecture on Safari (often reports MacIntel):
      if (!info.architecture) {
        if (/arm|aarch64|Apple Silicon/i.test(info.ua)) {
          info.architecture = "arm (heuristic)";
          info.architectureConfidence = "medium";
        } else if (/Intel|x86_64|i686/i.test(info.ua) || /MacIntel/.test(info.platform)) {
          info.architecture = "x86 (reported)";
          info.architectureConfidence = "low"; // Safari on Apple Silicon often reports MacIntel
        } else {
          info.architecture = "unknown";
          info.architectureConfidence = "low";
        }
      }
    } catch {}
  });

  function goHome() { window.location.href = "/"; }
  function goBack() { history.back(); }
</script>

<section class="min-h-screen flex items-center justify-center p-8 relative bg-background">
  <!-- playful gradient background -->
  <div class="pointer-events-none absolute inset-0 -z-10 select-none opacity-30 blur-3xl">
    <div class="absolute left-1/4 top-8 h-48 w-48 rounded-full bg-primary/20"></div>
    <div class="absolute right-1/4 top-24 h-56 w-56 rounded-full bg-secondary/30"></div>
    <div class="absolute bottom-10 left-1/3 h-40 w-40 rounded-full bg-accent/30"></div>
  </div>

  <div class="w-full max-w-4xl mx-auto space-y-12">
    <!-- Header section -->
    <div class="text-center space-y-6">
      <div class="flex items-center justify-center gap-4">
        <div class="rounded-2xl bg-destructive/10 p-4 text-destructive">
          <AlertTriangleIcon class="size-8" />
        </div>
        <div class="space-y-1">
          <p class="text-sm text-muted-foreground">Error {status}</p>
          <h1 class="text-5xl font-extrabold leading-tight tracking-tight md:text-6xl">
            {status === 404 ? '404 – Page Not Found' : 'Something Went Wrong'}
          </h1>
        </div>
      </div>

      <p class="text-lg text-muted-foreground max-w-2xl mx-auto">
        {#if status === 404}
          We couldn't find that page. It may have moved, been renamed, or never existed.
        {:else}
          {error?.message ?? 'An unexpected error occurred.'}
        {/if}
      </p>

      <!-- Fun developer meme line -->
      <div class="rounded-xl border bg-card/60 p-4 font-mono text-sm text-muted-foreground max-w-2xl mx-auto">
        {meme}
      </div>

      <!-- Navigation buttons -->
      <div class="flex flex-wrap items-center justify-center gap-3">
        <Button onclick={goBack} variant="secondary">
          <ArrowLeftIcon class="mr-2 size-4" />
          Go back
        </Button>
        <Button onclick={goHome}>
          <HomeIcon class="mr-2 size-4" />
          Go to home
        </Button>
      </div>
    </div>

    <!-- Terminal section -->
    <div class="flex justify-center">
      <Terminal.Loop>
        <Terminal.Root class="w-full max-w-3xl text-left" delay={500}>
        <!-- Step 1: git add . (12 chars @ 50ms/char = 600ms typing) -->
        <Terminal.TypingAnimation delay={0}>
          &gt; git add .
        </Terminal.TypingAnimation>
        <!-- Loading starts after typing completes (600ms) + small buffer -->
        <Terminal.Loading delay={800}>
          {#snippet loadingMessage()} staging files... {/snippet}
          {#snippet completeMessage()} <span class="text-green-500">✔ staged</span> {/snippet}
        </Terminal.Loading>

        <!-- Step 2: commit starts after step 1 completes (800 + 1500 = 2300ms) -->
        <Terminal.TypingAnimation delay={2500}>
          &gt; git commit -m "{commitMsg}"
        </Terminal.TypingAnimation>
        <!-- Commit msg typing takes ~2-3s, then loading for 3s to read meme -->
        <Terminal.Loading delay={3000}>
          {#snippet loadingMessage()} creating snapshot... {/snippet}
          {#snippet completeMessage()} <span class="text-green-500">✔ 1 file changed, 1 insertion(+)</span> {/snippet}
        </Terminal.Loading>

        <!-- Step 3: push starts AFTER step 2 fully completes (typing + loading) -->
        <!-- 2500 (start) + 3000 (typing) + 3000 (loading) + 1500 (loading duration) = 10000ms -->
        <Terminal.TypingAnimation delay={7500}>
          &gt; git push -u origin master --force
        </Terminal.TypingAnimation>
        <!-- Push loading (37 chars @ 50ms = 1850ms typing + buffer) -->
        <Terminal.Loading delay={2200}>
          {#snippet loadingMessage()} pushing to remote... {/snippet}
          {#snippet completeMessage()} <span class="text-green-500">✔ done (totally safe)</span> {/snippet}
        </Terminal.Loading>

        <!-- Final message starts after step 3 completes (2200 + 1500 = 3700ms) -->
        <Terminal.AnimatedSpan delay={4000} class="text-green-500">
          <span>✔ All done. Now let's head back.</span>
        </Terminal.AnimatedSpan>
        </Terminal.Root>
      </Terminal.Loop>
    </div>
  </div>
</section>
