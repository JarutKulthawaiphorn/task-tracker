import "server-only";

import { revalidatePath } from "next/cache";

export function revalidateTaskViews() {
  revalidatePath("/dashboard");
  revalidatePath("/my-tasks");
  revalidatePath("/project-board");
  revalidatePath("/projects");
  revalidatePath("/search");
}
