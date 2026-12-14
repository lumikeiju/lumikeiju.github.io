import type { ImageDescriptor } from "../data/project";
import { seasons } from "../data/site";

export const backgrounds = seasons.flatMap((season) =>
  ["day", "night"].map((time) => ({
    season,
    time,
    asset: `home/background_${season}_${time === "day" ? "light" : "dark"}`
  }))
);

export const artworkWidths = (image: ImageDescriptor, detail = false) => {
  const widths = detail ? [384, 768, 1152, 1536, 2304] : [384, 768, 1152];
  return [...new Set(widths.map((width) => Math.min(width, image.width)))];
};

export const artworkVariant = (image: ImageDescriptor, width: number) =>
  `${image.src.slice("/images/".length).replace(/\.png$/, "")}-${width}`;
