import { repositoryDescriptions, type ProjectDetails } from "../project";

export const osmUsPwg = {
  socialPreviewSubject:
    "A pedestrian uses a striped crossing in a snowy paper town.",
  summaryTitle: "Mapping pedestrian routes",
  galleryTitle: "Working group logo",
  summary: [
    "The OpenStreetMap US Pedestrian Working Group’s tagging schema describes how to map sidewalks, crossings, and curbs. These tools put that guidance into practice.",
    "Use presets, styles, and validation rules in the JOSM map editor to add and check pedestrian features. The Ultra maps show how much detail mappers have recorded in an area."
  ],
  stats: [
    { label: "Kind", value: "Working group resources" },
    { label: "Status", value: "Active" }
  ],
  repositoryDescription: repositoryDescriptions.standard,
  leadAlt:
    "A pedestrian-focused paper streetscape with sidewalks, crossings, and connected walking routes.",
  gallery: [
    {
      src: "/images/osm-us-pwg/osm-us-pwg.png",
      alt: "Pedestrian Working Group logo: a walking figure inside a cyan circle.",
      width: 960,
      height: 960
    }
  ],
  template: "editorial-split"
} satisfies ProjectDetails;
