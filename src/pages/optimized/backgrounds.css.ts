import type { APIRoute } from "astro";
import { backgrounds } from "../../lib/artwork";
import { withBasePath } from "../../lib/urls";

export const GET: APIRoute = () => {
  const rules = backgrounds.map(({ season, time, asset }) => {
    const png = withBasePath(`/images/${asset}.png`);
    const avif = withBasePath(`/optimized/${asset}.avif`);
    return `html[data-season="${season}"][data-background-time="${time}"] .seasonal-page__art {
      background-image: url("${png}");
      background-image: image-set(url("${avif}") type("image/avif"), url("${png}") type("image/png"));
    }`;
  });
  return new Response(rules.join("\n"), {
    headers: { "Content-Type": "text/css; charset=utf-8" }
  });
};
