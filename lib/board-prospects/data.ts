import "server-only";

import { requireBoardMember } from "@/lib/auth/session";
import { createClient } from "@/lib/server";
import type { Prospect } from "./types";

type ProspectRow = Omit<Prospect, "nextStep"> & { next_step: string };

export async function getBoardProspects(): Promise<Prospect[]> {
  await requireBoardMember();
  const client = await createClient(15_000);
  const { data, error } = await client
    .from("board_prospects")
    .select("rank,name,cities,segment,priority,reason,next_step,source,contacts")
    .order("rank")
    .returns<ProspectRow[]>();

  if (error || !data) throw new Error("تعذر تحميل قائمة الاستهداف.");

  return data.map(({ next_step, ...prospect }) => ({
    ...prospect,
    nextStep: next_step,
  }));
}
