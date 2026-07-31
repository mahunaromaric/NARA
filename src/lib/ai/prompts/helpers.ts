import type { GenerationContext } from "./types"

export function buildIdentity(context: GenerationContext): string {
  const profile = context.profile
  if (!profile) return ""

  return [
    profile.name ? `Nom : ${profile.name}` : "",
    profile.role ? `Métier : ${profile.role}` : "",
    profile.domain ? `Domaine : ${profile.domain}` : "",
  ]
    .filter(Boolean)
    .join("\n")
}

export function buildIdentityWithExpertise(context: GenerationContext): string {
  const profile = context.profile
  if (!profile) return ""

  return [
    profile.name ? `Nom : ${profile.name}` : "",
    profile.role ? `Métier : ${profile.role}` : "",
    profile.domain ? `Domaine : ${profile.domain}` : "",
    profile.expertise ? `Expertise : ${profile.expertise}` : "",
  ]
    .filter(Boolean)
    .join("\n")
}

export function buildContext(context: GenerationContext): string {
  const project = context.project
  const experience = context.experience

  return [
    project ? `Projet : ${project.name}` : "",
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
    ? `CONNAISSANCE :\n${context.documents
        .map(
          (doc) =>
            `Document « ${doc.title} » (${doc.type}) :\n${doc.content}`
        )
        .join("\n\n")}`
    : ""

  return [
    identity ? `IDENTITÉ DE L'UTILISATEUR :\n${identity}` : "",
    ctx ? `CONTEXTE :\n${ctx}` : "",
    knowledge ? `${knowledge}` : "",
  ]
    .filter(Boolean)
    .join("\n\n")
}
