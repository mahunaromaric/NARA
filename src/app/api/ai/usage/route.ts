import { NextResponse } from "next/server"
import { getAiUsage } from "@/lib/ai/usage"
import { requireAuthApi } from "@/lib/auth"

export async function GET() {
  if (!(await requireAuthApi())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const { used, limit } = await getAiUsage()
  return NextResponse.json({ usedToday: used, limitToday: limit })
}