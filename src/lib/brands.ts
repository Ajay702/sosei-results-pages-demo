export interface Brand {
  id: string;
  name: string;
  tagline: string;
  origin: string;
  basePath: string;
  accent: string;
  accentSoft: string;
  ink: string;
  /** Who gets credit in the page footer + JSON-LD publisher */
  credit: string;
  whiteLabel: boolean;
}

export const SOSEI: Brand = {
  id: "sosei",
  name: "SOSEI",
  tagline: "Customer results",
  origin: "https://sosei.site",
  basePath: "/results",
  accent: "#1f4e8c",
  accentSoft: "#f3f2ee",
  ink: "#1b1b19",
  credit: "Rebuilt with SOSEI",
  whiteLabel: false,
};

/** Fictional hosting partner used to show the white-label version. */
export const PARTNERS: Record<string, Brand> = {
  harbor: {
    id: "harbor",
    name: "Harbor Hosting",
    tagline: "Customer stories",
    origin: "https://harborhosting.example",
    basePath: "/p/harbor/results",
    accent: "#0f766e",
    accentSoft: "#f3f2ee",
    ink: "#1b1b19",
    credit: "Website rebuilt by Harbor Hosting",
    whiteLabel: true,
  },
};

export const brandFor = (partner?: string): Brand | undefined => (partner ? PARTNERS[partner] : SOSEI);
