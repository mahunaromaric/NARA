import type { Platform } from "@/types"

export function platformName(platform: Platform): string {
  switch (platform) {
    case "linkedin":
      return "LinkedIn"
    case "x":
      return "X (Twitter)"
    default:
      return "Facebook"
  }
}

export function platformGuidelines(platform: Platform): string {
  switch (platform) {
    case "linkedin":
      return `- Plateforme : LinkedIn.
- Ton professionnel mais humain.
- 1 à 3 hashtags maximum, discrets, à la fin du post.
- Longueur : 150 à 300 mots environ, récit incarné.`
    case "x":
      return `- Plateforme : X (Twitter).
- Très concis : quelques lignes courtes, idéalement sous 280 caractères (hors hashtags).
- 1 à 3 hashtags maximum, pertinents.
- Ton direct et punchy, pas de formule longue.`
    default:
      return `- Plateforme : Facebook.
- Ton oral et chaleureux, comme si tu racontais à un ami.
- Pas ou très peu de hashtags.
- Longueur libre, plutôt généreuse pour un récit.`
  }
}
