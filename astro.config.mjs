import { defineConfig } from "astro/config";

const site = process.env.SITE_URL ?? "https://lumikeiju.dev";
const plugins = "/projects/saarelai/#plugins";

export default defineConfig({
  output: "static",
  site,
  redirects: {
    "/arkki-snappi/": plugins,
    "/improve-node/": plugins
  },
  trailingSlash: "always"
});
