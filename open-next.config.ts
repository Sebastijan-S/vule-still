import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// App data are read with no-store. SSR requires no R2/D1 caching resources.
export default defineCloudflareConfig({
  incrementalCache: "dummy",
  tagCache: "dummy",
  queue: "dummy",
  enableCacheInterception: false,
});
