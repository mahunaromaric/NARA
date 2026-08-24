import { buildStylePrompt } from "./style"
import { buildSections } from "./helpers"
import { platformGuidelines, platformName } from "./platform"
import type { GenerationContext, BuiltPrompt } from "./types"

const TECHNICAL_STYLE = `- Ton clair et précis, sans blabla
- Structure : problème concret → solution → étapes ou exemples → UNE seule leçon à retenir (tirée des faits)
- Explique le "pourquoi" avant le "comment"
- Chaque affirmation technique doit provenir des faits fournis
- N'invente jamais de technologie, d'outil, de commande ou de version
- Peut inclure des émojis légers, avec parcimonie
- Pas de longueur artificielle : sois dense et utile`

export function buildTechniquePrompt(input: GenerationContext): BuiltPrompt {
  const system = buildStylePrompt(input.styleExamples, TECHNICAL_STYLE)

  const sections = buildSections(input)

  const user = `Rédige une publication technique (tutoriel / partage de connaissances) pour ${platformName(input.platform)}.

IDÉE : ${input.idea}

${sections ? `${sections}\n` : ""}
CONSIGNES :
${platformGuidelines(input.platform)}
- Si l'idée te demande de te présenter (présente-moi, qui suis-je, me présenter...) : fais apparaître ton identité (nom complet + ce que tu fais) de façon visible — en ouverture ou au milieu du post.
- Utilise uniquement les technologies, projets et solutions listés dans le contexte. Aucune invention.
- N'ajoute aucun outil, aucune pratique, aucun workflow, aucune version, aucun résultat qui n'est pas dans le contexte.
- Si une commande ou un outil précis n'est pas dans le contexte, ne l'invente pas : décris la démarche à partir des faits connus.
- Si un détail technique manque, dis-le honnêtement ou omets-le. Ne comble jamais un vide par une méthode plausible inventée.
- Structure claire : contexte du problème → ce qui a été fait → résultat → ce que tu en retiens (UNE phrase, directement appuyée sur les faits).
- Pas de conclusion-conviction (« ça a renforcé ma conviction que », « j'ai compris que », « c'est autant X que Y »).
- Sois concret et dense. Une phrase = une information utile.
- Termine par une vraie question d'ouverture, pas une formule commerciale.`

  return { system, user }
}
