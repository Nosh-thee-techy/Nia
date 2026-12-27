import { ZodError } from "zod";
import { AuthError } from "@/lib/auth";
import { fail, ok, type ActionResult } from "@/lib/result";

export async function run<T>(fn: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return ok(await fn());
  } catch (error) {
    if (error instanceof AuthError) return fail("Unauthorized");
    if (error instanceof ZodError) {
      return fail(error.issues[0]?.message ?? "Check that input and try again.");
    }
    if (error instanceof Error) return fail(error.message);
    return fail("Something went wrong.");
  }
}
