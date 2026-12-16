import "server-only";
import { cookies } from "next/headers";
import { validSession } from "./editor-store";

export const sessionCookie = "portfolio_owner";
export async function isOwner() {
  return validSession((await cookies()).get(sessionCookie)?.value);
}
