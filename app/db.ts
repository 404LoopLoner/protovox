import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
export async function db() {
  const jar = await cookies();
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = process.env;
  if (!url || !key) return null;
  return createServerClient(url, key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (values) => {
        try {
          values.forEach(({ name, value, options }) =>
            jar.set(name, value, options),
          );
        } catch {
          /* Server components cannot persist refreshed cookies */
        }
      },
    },
  });
}
export const states = [
  "Submitted",
  "Evaluation",
  "Accepted",
  "Rejected",
  "Design",
  "Development",
  "Testing",
  "Prototype",
  "Completed",
];
