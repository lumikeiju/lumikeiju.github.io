import { projectArtwork } from "./project";
import type { RegistryEntry } from "./registry";

const repo = "https://github.com/lumikeiju/saarelai";

export const saarelai = {
  kind: "external",
  name: "Saarelai",
  slug: "saarelai",
  tagline: "Lumikeiju's JOSM plugins, presets, styles, and validators.",
  href: "/projects/saarelai/",
  repo,
  category: "JOSM toolkit",
  homepagePriority: 1,
  image: projectArtwork(
    "saarelai",
    "A mechanical bird uses drafting tools over a miniature landscape in a lantern-lit workshop",
    { width: 1536, height: 864 }
  ),
  status: "live"
} satisfies RegistryEntry;

type Component = {
  id: string;
  name: string;
  tagline: string;
  alt: string;
  position?: string;
};
type Workshop = { slug: string; name: string; entries: RegistryEntry[] };

function workshop(
  slug: string,
  name: string,
  category: string,
  components: Component[]
): Workshop {
  return {
    slug,
    name,
    entries: components.map(({ id, name, tagline, alt, position }) => {
      const componentSlug = `${slug}-${id}`;

      return {
        kind: "external",
        slug: componentSlug,
        name,
        tagline,
        href: `${repo}/tree/main/${slug}/${id}`,
        category,
        status: "live",
        image: {
          src: `/images/${saarelai.slug}/${componentSlug}.png`,
          alt,
          width: 1536,
          height: 1024,
          position
        }
      };
    })
  };
}

export const workshops: Workshop[] = [
  workshop("plugins", "Plugins", "Plugin", [
    {
      id: "arkki-snappi",
      alt: "A folded L-shaped building footprint aligned to gold drafting lines",
      name: "Arkki Snappi",
      tagline: "Draw and reshape building footprints on a two-axis snap grid."
    },
    {
      id: "easy-pan",
      alt: "A gold arrow follows a rolled map as it unfurls across a spring valley",
      position: "20% center",
      name: "Easy Pan",
      tagline: "Pan the map by holding a key and moving the pointer."
    },
    {
      id: "improve-node",
      alt: "A dotted arc leads from an empty ring to a brass point beneath a snowy evergreen",
      name: "Improve Node",
      tagline:
        "Reposition standalone nodes without moving nodes that belong to ways."
    }
  ]),
  workshop("presets", "Presets", "Preset", [
    {
      id: "3d-building-details",
      alt: "A tiled roof and two upper floors lifted above a miniature townhouse",
      name: "3D Building Details",
      tagline:
        "Tag buildings, building parts, and roofs for Simple 3D Buildings."
    },
    {
      id: "lgbtq-plus",
      alt: "A rainbow awning shades an open doorway with a ramp from the sidewalk",
      name: "LGBTQ+",
      tagline:
        "Tag LGBTQ+ friendliness, signage, and gender-specific access or services."
    },
    {
      id: "public-transport",
      alt: "A blue bus pulls alongside a boarding platform and sheltered bench",
      name: "Public Transport",
      tagline:
        "Tag public transport stops, stop areas, stop positions, and platforms."
    },
    {
      id: "road-marking",
      alt: "A zebra crossing between curb ramps, with a stop line and painted arrow",
      name: "Road Marking",
      tagline:
        "Tag stop lines, lane dividers, crossings, arrows, and other road markings."
    },
    {
      id: "rooftop-solar-panel",
      alt: "Two rows of solar panels glint on a cottage roof",
      name: "Rooftop Solar Panel",
      tagline: "Tag rooftop solar panels."
    },
    {
      id: "seattle-city-light-pole",
      alt: "A wooden utility pole lights a neighborhood sidewalk at dusk",
      name: "Seattle City Light Pole",
      tagline:
        "Tag Seattle City Light poles with lighting, pole, and operator details."
    },
    {
      id: "stops-and-signs",
      alt: "A red octagonal sign and wooden arrows mark a fork in the road",
      name: "Stops and Signs",
      tagline:
        "Tag Seattle traffic signs, guideposts, and the restrictions they indicate."
    },
    {
      id: "trees",
      alt: "A conifer, a flowering tree, and a leafy tree above botanical samples",
      name: "Trees",
      tagline: "Tag individual trees and record their species."
    },
    {
      id: "us-wa-addr",
      alt: "A dotted path leads from a mailbox to a gold pin at a house in the rain",
      name: "US-WA Address",
      tagline: "Tag addresses with United States and Washington State defaults."
    },
    {
      id: "us-wa-gtfs",
      alt: "A ferry and bus meet at a waterfront terminal beneath a snowy peak",
      name: "US-WA GTFS",
      tagline:
        "Tag Washington transit features with GTFS feed, network, and operator details."
    }
  ]),
  workshop("styles", "Styles", "Style", [
    {
      id: "tiger-stripes",
      alt: "An orange and black striped road winds through an autumn neighborhood",
      name: "TIGER Stripes",
      tagline: "Highlight roads that still carry TIGER import tags."
    }
  ]),
  workshop("validators", "Validators", "Validator", [
    {
      id: "contact-prefix",
      alt: "An envelope, a telephone receiver, and tabbed contact cards on a snowy map",
      name: "Contact Prefix",
      tagline: "Find unprefixed contact tags and suggest contact:* keys."
    },
    {
      id: "lgbtq-plus",
      alt: "A magnifying glass highlights a rainbow flag beside a checked paper tag",
      name: "LGBTQ+ Tagging",
      tagline: "Flag legacy LGBTQ+ tags for migration or review."
    },
    {
      id: "public-transport",
      alt: "A magnifying glass highlights a bus stop and its marked boarding area",
      name: "Public Transport",
      tagline:
        "Flag public transport tagging issues such as unnecessary bus=yes tags."
    },
    {
      id: "route-ref-reformatter",
      alt: "Three colored transit routes converge above a sheltered stop",
      name: "Route Ref Reformatter",
      tagline:
        "Standardize the delimiter between route references in route_ref."
    },
    {
      id: "seattle-city-light-pole",
      alt: "A magnifying glass frames a glowing streetlamp beside a stack of paper tags",
      name: "Seattle City Light Pole",
      tagline:
        "Convert imported Seattle City Light pole attributes to standard OSM tags."
    },
    {
      id: "tiger-cleanup",
      alt: "An eraser removes orange stripes from a mapped road",
      name: "TIGER Cleanup",
      tagline: "Flag TIGER-imported data that needs cleanup."
    },
    {
      id: "typo-fixer",
      alt: "A pencil aligns a medical cross with walking and cycling symbols beside a check mark",
      name: "Typo Fixer",
      tagline:
        "Catch common spelling errors in sidewalk, cycleway, and healthcare tags."
    }
  ])
];
