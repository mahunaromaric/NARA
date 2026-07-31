import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NARA — Assistant IA personnel de création de contenu",
    short_name: "NARA",
    description:
      "NARA apprend votre voix, vos projets et vos expériences pour rédiger des publications qui vous ressemblent vraiment.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8F7F4",
    theme_color: "#2563EB",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  }
}
