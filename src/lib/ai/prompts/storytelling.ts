import { buildStylePrompt } from "./style"
import { buildSections } from "./helpers"
import { platformGuidelines, platformName } from "./platform"
import type { GenerationContext, BuiltPrompt } from "./types"

const PRO_STYLE = `- Ton professionnel mais humain
- Structure : accroche factuelle → développement → conclusion concrète (pas de leçon apprise plaquée)
- Chaque élément d'histoire doit provenir des faits fournis
- Pas de « déclic » inventé, pas de révélation dramatique hors des faits
- Longueur et hashtags adaptés à la plateforme (voir CONSIGNES)
- Récit incarné et détaillé, pas un résumé`

export function buildStorytellingPrompt(input: GenerationContext): BuiltPrompt {
  const system = buildStylePrompt(input.styleExamples, PRO_STYLE)

  const sections = buildSections(input)

  const user = `Génère une publication pour ${platformName(input.platform)} au format storytelling.

IDÉE : ${input.idea}

${sections ? `${sections}\n` : ""}
CONSIGNES :
${platformGuidelines(input.platform)}
- Si l'idée te demande de te présenter (présente-moi, qui suis-je, me présenter...) : fais apparaître ton identité (nom complet + ce que tu fais) de façon visible et élégante — en ouverture (ex. « Je suis Romaric GBENOU, développeur web... ») ou au milieu du post, portée par une introduction qui y mène naturellement. Ne la colle jamais en fin de post comme un ajout.
- Sinon (post normal) : l'accroche doit être un fait précis, pas une phrase générique.
- N'introduis ton identité, ton métier ou tes projets QUE si l'idée le demande explicitement. Pour un récit personnel, raconte le fait tel quel, sans y glisser tes projets.
- Construis le récit exclusivement à partir des faits du contexte, et uniquement ceux pertinents pour l'IDÉE : projets, technologies, problèmes, solutions réels.
- Ne mentionne ni chiffres, ni résultats, ni clients, ni témoignages qui ne sont pas dans le contexte.
- Ne mets jamais de paroles dans la bouche d'une personne (collègues, clients, supérieurs) sans les paroles exactes du contexte.
- NE CONCLUS JAMAIS par une leçon de vie ni une morale générique. Termine sur une action, un résultat ou une image CONCRÈTE tiré(e) du vécu.
- La DERNIÈRE ligne doit être une action, un résultat ou un détail concret — jamais une réflexion générale, une phrase d'encouragement ou un commentaire conclusif.
- Creuse l'angle choisi avec des détails réels au lieu de résumer ; n'élargis pas le périmètre pour autant.
- Si tu remarques que ton texte présente plusieurs facettes (le contexte + le projet + ce que tu as appris + une réflexion finale), coupe tout sauf celle qui sert le mieux l'IDÉE.
- Sois authentique, direct, sans formule de conclusion marketing.`

  return { system, user }
}
