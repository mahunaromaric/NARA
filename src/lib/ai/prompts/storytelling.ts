import { buildStylePrompt } from "./style"
import { buildSections } from "./helpers"
import type { GenerationContext, BuiltPrompt } from "./types"

const PRO_STYLE = `- Ton professionnel mais humain, adapté à LinkedIn
- Structure : accroche factuelle → développement → leçon apprise → conclusion
- Chaque élément d'histoire doit provenir des faits fournis
- Pas de hashtags superflus (1-3 max si vraiment pertinents)
- Longueur adaptée à LinkedIn (150-300 mots)`

export function buildStorytellingPrompt(input: GenerationContext): BuiltPrompt {
  const system = buildStylePrompt(input.styleExamples, PRO_STYLE)

  const sections = buildSections(input)

  const user = `Génère une publication LinkedIn au format storytelling.

IDÉE : ${input.idea}

${sections ? `${sections}\n` : ""}
CONSIGNES :
- Si l'idée te demande de te présenter (présente-moi, qui suis-je, me présenter...) : OUVRE par ton nom complet et ce que tu fais (ex. « Je suis Romaric GBENOU, développeur web... »), puis raconte ton parcours. Ne rejette pas l'identité à la fin.
- Sinon (post normal) : l'accroche doit être un fait précis, pas une phrase générique.
- Construis le récit exclusivement à partir des faits du contexte : projets, technologies, problèmes, solutions réels.
- Ne mentionne ni chiffres, ni résultats, ni clients, ni témoignages qui ne sont pas dans le contexte.
- Ne mets jamais de paroles dans la bouche d'une personne (collègues, clients, supérieurs) sans les paroles exactes du contexte.
- La leçon doit découler naturellement des faits, sans morale forcée.
- Sois authentique, direct, sans formule de conclusion marketing.`

  return { system, user }
}
