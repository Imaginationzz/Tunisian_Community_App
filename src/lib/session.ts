import { headers } from "next/headers";
import { getAuth } from "./auth";

export async function getServerSession() {
  const auth = getAuth();
  if (!auth) return null;

  try {
    return await auth.api.getSession({
      headers: await headers(),
    });
  } catch {
    return null;
  }
}
