import { buildStylePrompt } from "./style"
import { buildSections } from "./helpers"
import { platformGuidelines, platformName } from "./platform"
import type { GenerationContext, BuiltPrompt } from "./types"

const PRIORITIES: Record<string, string> = {
  "storytelling-emotionnel":
    "Contradiction, Vulnérabilité, Milieu de l'action (suspens). Interdits pour ce format : fait choquant froid, question provocatrice (trop vendeuse).",
  technique:
    "Fait choquant, Paradoxe, Question provocatrice. Interdits pour ce format : vulnérabilité, milieu de l'action (trop dramatique).",
  "storytelling-pro":
    "Fait concret, Paradoxe, Contradiction. Interdits pour ce format : vulnérabilité excessive, milieu de l'action trop intime.",
}

const HOOK_STYLE = `- L'objectif d'un hook : donner envie de lire la suite en 1 à 2 lignes maximum.
- Un hook n'explique pas tout, il crée un manque. Il doit être incomplet : le lecteur veut savoir la suite.
- Chaque hook doit s'appuyer sur un FAIT RÉEL du contexte (ou de l'idée). Zéro invention.
- Aucune phrase générique, aucun mot creux, aucune morale.
- Le ton doit ressembler à l'utilisateur : naturel, direct, authentique.`

export function buildHooksPrompt(input: GenerationContext): BuiltPrompt {
  const priorities = PRIORITIES[input.format] ?? PRIORITIES["storytelling-emotionnel"]
  const system = buildStylePrompt(input.styleExamples, HOOK_STYLE)

  const sections = buildSections(input, false)

  const user = `Génère 3 hooks (accroches) différents pour une publication ${platformName(input.platform)}.

IDÉE : ${input.idea}

${sections ? `${sections}\n` : ""}
CONSIGNES :
${platformGuidelines(input.platform)}
- Produis exactement 3 hooks, chacun utilisant un type différent.
- Types prioritaires pour ce format :
${priorities}
- Chaque hook : 1 à 2 lignes maximum, percutant, basé sur un fait réel du contexte.
- Les 3 hooks doivent être visiblement différents les uns des autres.
- Ne commence jamais par une phrase générique (« Je me souviens », « Aujourd'hui », « Dans un monde »...).
- Réponds UNIQUEMENT avec les 3 hooks, séparés par " || ". Aucun autre texte, aucune explication.`

  return { system, user }
}
