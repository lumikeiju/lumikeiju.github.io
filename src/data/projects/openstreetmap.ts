import type { ProjectDetails } from "../project";
import { saarelai } from "../saarelai";

export const openstreetmap = {
  socialPreviewSubject:
    "A red map pin marks a folded paper globe beside brass drafting tools.",
  summaryTitle: "What’s in the toolkit?",
  galleryTitle: "Map artwork",
  summary: [
    "I use Overpass queries to check addresses and transit data, and Ultra maps to see how mappers tag winter road maintenance. You’ll also find a userscript that customizes the OSM Latest Keys page."
  ],
  links: [
    {
      kind: "project",
      label: `Explore ${saarelai.name}`,
      href: saarelai.href,
      description:
        "Plugins, presets, styles, and validation rules for the JOSM map editor."
    }
  ],
  stats: [
    { label: "Kind", value: "Toolkit" },
    { label: "Status", value: "Active" }
  ],
  repositoryDescription:
    "Browse the guides, queries, visualizations, and userscripts.",
  leadAlt:
    "A folded-paper globe with a location pin, surrounded by mapping tools.",
  gallery: [
    {
      src: "/images/openstreetmap/openstreetmap.png",
      alt: "A smiling globe covered in binary digits holds up a map pin and connected nodes.",
      width: 512,
      height: 512,
      transparentTop: 347
    }
  ],
  template: "sidebar-rail"
} satisfies ProjectDetails;
