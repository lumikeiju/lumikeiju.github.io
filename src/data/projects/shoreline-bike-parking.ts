import type { ProjectDetails } from "../project";

export const shorelineBikeParking = {
  socialPreviewSubject:
    "A bicycle stands at a waterfront rack with map pins along the shore.",
  summaryTitle: "About the dataset",
  galleryTitle: "Bike parking in Shoreline",
  summary: [
    "The City of Shoreline, Washington, gave permission to use its bicycle parking data in OpenStreetMap. This archive preserves the original dataset and the city’s disclaimer. It’s a snapshot, not a live inventory."
  ],
  stats: [
    { label: "Kind", value: "Data archive" },
    { label: "Status", value: "Archived" }
  ],
  repositoryDescription: "Download the dataset and read the city’s disclaimer.",
  leadAlt:
    "A paper bicycle rack beside a coastal map marked with parking locations.",
  gallery: [
    {
      src: "/images/shoreline-bike-parking/shoreline-bike-parking.png",
      alt: "Aerial map of Shoreline, Washington, with bike parking locations clustered along a central north–south corridor and scattered across the city.",
      width: 1440,
      height: 810
    }
  ],
  template: "cinematic-hero"
} satisfies ProjectDetails;
