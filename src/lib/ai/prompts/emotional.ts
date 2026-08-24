import { buildStylePrompt } from "./style"
import { buildSections } from "./helpers"
import { platformGuidelines, platformName } from "./platform"
import type { GenerationContext, BuiltPrompt } from "./types"

const EMOTIONAL_STYLE = `- Une pensée par ligne : UNE phrase par ligne, jamais de gros paragraphe en bloc
- Commence par un fait réel du contexte, pas une phrase générique
- Raconte l'histoire simplement et dans l'ordre : situation → ce qui s'est passé → ce que tu as ressenti → comment ça s'est terminé
- Pas de « déclic » inventé, pas de tournant dramatique qui n'existe pas dans les faits
- Emojis utilisés avec parcimonie pour renforcer l'émotion (jamais décoratifs)
- Points de suspension (...) pour créer la tension
- Vulnérabilité et sincérité assumées : parle des doutes et faiblesses réels
- Aucun hashtag, aucune mention commerciale, aucun appel à l'action de vente
- Français courant et oral, comme si tu racontais à un ami`

export function buildEmotionalPrompt(input: GenerationContext): BuiltPrompt {
  const system = buildStylePrompt(input.styleExamples, EMOTIONAL_STYLE)

  const sections = buildSections(input, false)

  const user = `Rédige une publication pour ${platformName(input.platform)} au format storytelling émotionnel.

IDÉE : ${input.idea}

${sections ? `${sections}\n` : ""}
CONSIGNES :
${platformGuidelines(input.platform)}
- N'introduis ton identité, ton métier ou tes projets QUE si l'idée le demande explicitement (présente-moi, qui suis-je...). Pour un récit personnel (échec, souvenir, vécu), raconte le fait tel quel, sans y glisser tes projets ni ton parcours.
- Commence par un fait réel, pas par une généralité.
- Raconte UNIQUEMENT les faits fournis, dans l'ordre réel, sans inventer d'arc dramatique (pas de « déclic », pas de révélation, pas de suspense artificiel).
- Cite les éléments réels uniquement s'ils sont pertinents pour l'IDÉE ; ne force aucun projet ni aucune technologie dans le récit.
- Décris les émotions liées à ces faits précis, pas des émotions inventées.
- Ne mets jamais de paroles dans la bouche de tes proches : si le contexte ne contient pas leurs paroles exactes, raconte le fait sans inventer de dialogue.
- Si tu ne disposes que de peu de détails, reste au plus près de ce que tu as et sois honnête sur ce que tu ne sais pas.
- NE CONCLUS JAMAIS par une leçon de vie ni une morale universelle (évite les « la vie m'a appris », « chaque difficulté est une opportunité », « le travail paie toujours », etc.). Termine l'histoire sur une action ou une image CONCRÈTE du vécu.
- La DERNIÈRE ligne doit être une action, un détail ou une image concret(te) — jamais une réflexion générale, une phrase d'encouragement ou un commentaire conclusif (« on trouve la force de continuer », « c'est ce qui compte »...).
- Ajoute des détails réels pour creuser ton unique angle au lieu de résumer, sans élargir le périmètre ; garde toujours une phrase par ligne, jamais de paragraphe.`

  return { system, user }
}
