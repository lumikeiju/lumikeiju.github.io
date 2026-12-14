import type { TemplateKey } from "../components/templates";

export type ProjectLink = {
  label: string;
  href: string;
  description: string;
  kind: "docs" | "repository" | "project" | "demo" | "other";
  primary?: boolean;
};

export function projectActions(links: readonly ProjectLink[]) {
  const primary = links.find((link) => link.primary) ?? links[0];
  if (!primary) return [];
  return [primary, ...links.filter((link) => link !== primary)];
}

export type ImageDescriptor = {
  src: string;
  alt: string;
  /** Intrinsic width in pixels. Set to prevent layout shift. */
  width: number;
  /** Intrinsic height in pixels. Set to prevent layout shift. */
  height: number;
};

export const projectArtwork = (
  slug: string,
  alt: string,
  { width, height } = { width: 2496, height: 1664 }
): ImageDescriptor => ({
  src: `/images/${slug}/project_${slug}.png`,
  alt,
  width,
  height
});

export const repositoryDescriptions = {
  standard: "Repository on GitHub."
} as const;

export type ProjectImage = ImageDescriptor & {
  transparentTop?: number;
  caption?: string;
};

export type ProjectStat = {
  label: string;
  value: string;
};

export type ProjectDetails = {
  summaryTitle?: string;
  galleryTitle?: string;
  summary: string[];
  stats: ProjectStat[];
  repositoryDescription?: string;
  links?: ProjectLink[];
  leadAlt?: string;
  gallery: ProjectImage[];
  /** Layout template to render this project with. */
  template?: TemplateKey;
  /** Optional theme color used for browser UI chrome and accent metadata. */
  themeColor?: string;
  socialPreviewSubject: string;
};

export type ProjectProfile = Omit<
  ProjectDetails,
  "repositoryDescription" | "links" | "leadAlt" | "gallery"
> & {
  images: ProjectImage[];
  name: string;
  slug: string;
  tagline: string;
  links: ProjectLink[];
};
