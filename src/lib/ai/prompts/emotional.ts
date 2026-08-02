import { buildStylePrompt } from "./style"
import { buildSections } from "./helpers"
import type { GenerationContext, BuiltPrompt } from "./types"

const EMOTIONAL_STYLE = `- Une pensée par ligne (paragraphes courts d'une seule phrase)
- Accroche choc en première ligne, tirée d'un FAIT RÉEL du contexte (pas une phrase générique)
- Structure : accroche → situation réelle → émotions ressenties → tournant ou déclic → réflexion honnête
- Emojis utilisés avec parcimonie pour renforcer l'émotion (jamais décoratifs)
- Points de suspension (...) pour créer la tension
- Vulnérabilité et sincérité assumées : parle des doutes et faiblesses réels
- Aucun hashtag, aucune mention commerciale, aucun appel à l'action de vente
- Français courant et oral, comme si tu racontais à un ami`

export function buildEmotionalPrompt(input: GenerationContext): BuiltPrompt {
  const system = buildStylePrompt(input.styleExamples, EMOTIONAL_STYLE)

  const sections = buildSections(input, false)

  const user = `Rédige une publication Facebook au format storytelling émotionnel.

IDÉE : ${input.idea}

${sections ? `${sections}\n` : ""}
CONSIGNES :
- Si l'idée te demande de te présenter (présente-moi, qui suis-je, me présenter...) : fais apparaître ton identité (nom complet + ce que tu fais) de façon visible et élégante — en ouverture (ex. « Je suis Romaric GBENOU, développeur web... ») ou au milieu du post, portée par une introduction qui y mène naturellement. Ne la colle jamais en fin de post comme un ajout.
- Sinon (post normal) : commence par un fait réel percutant tiré du contexte, pas par une généralité.
- Base toute l'histoire sur les faits ci-dessus. Cite les éléments réels : noms de projets, technologies, problèmes, solutions.
- Décris les émotions liées à ces faits précis, pas des émotions inventées.
- Ne mets jamais de paroles dans la bouche de tes proches : si le contexte ne contient pas leurs paroles exactes, raconte le fait sans inventer de dialogue.
- Si tu ne disposes que de peu de détails, reste au plus près de ce que tu as et sois honnête sur ce que tu ne sais pas.
- Ne force aucune morale. Termine par une réflexion qui découle réellement de l'histoire.
- Une pensée par ligne.`

  return { system, user }
}
