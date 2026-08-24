import type { GenerationContext } from "./types"

const PORTRAIT_GUIDE = `Le portrait ci-dessus est un contexte réel sur l'utilisateur : son histoire, ses valeurs, son parcours, ses projets. Il sert à la voix, au ton et à la sincérité. Ses faits (parcours, projets, personnes) sont réels : cite-les s'ils sont pertinents pour l'IDÉE, sans les forcer ni les répéter.
NE DIVAGUE JAMAIS à son propos : n'ajoute aucun détail biographique, aucune parole, aucun souvenir, aucun sentiment qui n'est pas écrit dans le portrait ou le contexte. Si tu cites un fait du portrait, reprends-le exactement.
Les paroles mentionnées dans le portrait (ex. celles du père ou de la famille) ne sont PAS des citations mot pour mot : ne les transforme JAMAIS en dialogue inventé, raconte simplement le fait.`

function buildPortrait(context: GenerationContext): string {
  const identity = context.profile?.identity
  if (!identity?.trim()) return ""
  return `Portrait :\n${identity.trim()}\n${PORTRAIT_GUIDE}`
}

export function buildIdentity(context: GenerationContext): string {
  const profile = context.profile
  if (!profile) return ""

  const base = [
    profile.name ? `Nom : ${profile.name}` : "",
    profile.role ? `Métier : ${profile.role}` : "",
    profile.domain ? `Domaine : ${profile.domain}` : "",
  ]
    .filter(Boolean)
    .join("\n")

  const portrait = buildPortrait(context)

  return [base, portrait].filter(Boolean).join("\n\n")
}

export function buildIdentityWithExpertise(context: GenerationContext): string {
  const profile = context.profile
  if (!profile) return ""

  const base = [
    profile.name ? `Nom : ${profile.name}` : "",
    profile.role ? `Métier : ${profile.role}` : "",
    profile.domain ? `Domaine : ${profile.domain}` : "",
    profile.expertise ? `Expertise : ${profile.expertise}` : "",
  ]
    .filter(Boolean)
    .join("\n")

  const portrait = buildPortrait(context)

  return [base, portrait].filter(Boolean).join("\n\n")
}

export function buildContext(context: GenerationContext): string {
  const project = context.project
  const experience = context.experience

  return [
    project ? `Projet : ${project.name}` : "",
    project?.url ? `Lien du projet : ${project.url}` : "",
    project?.description ? `Description du projet : ${project.description}` : "",
    project?.technologies?.length
      ? `Technologies du projet : ${project.technologies.join(", ")}`
      : "",
    project?.learnings ? `Apprentissages du projet : ${project.learnings}` : "",
    experience ? `Expérience : ${experience.title}` : "",
    experience?.problem ? `Problème rencontré : ${experience.problem}` : "",
    experience?.solution ? `Solution apportée : ${experience.solution}` : "",
  ]
    .filter(Boolean)
    .join("\n")
}

export function buildSections(
  context: GenerationContext,
  withExpertise = true
): string {
  const identity = withExpertise
    ? buildIdentityWithExpertise(context)
    : buildIdentity(context)
  const ctx = buildContext(context)
  const knowledge = context.documents?.length
    ? `CONNAISSANCE (réservoir de faits — n'utilise que ce qui sert l'angle choisi) :\n${context.documents
        .map(
          (doc) =>
            `Document « ${doc.title} » (${doc.type}) :\n${doc.content}`
        )
        .join("\n\n")}`
    : ""

  return [
    identity ? `IDENTITÉ DE L'UTILISATEUR :\n${identity}` : "",
    ctx
      ? `CONTEXTE (réservoir de faits — choisis UN seul angle, n'utilise que ce qui le sert) :\n${ctx}`
      : "",
    knowledge ? `${knowledge}` : "",
  ]
    .filter(Boolean)
    .join("\n\n")
}
