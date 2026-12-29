import { betterAuth } from "better-auth";
import { firestoreAdapter } from "better-auth-firestore";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { initializeUserBoard } from "../data/boards";
import { db } from "../firebase";

export const auth = betterAuth({
  database: firestoreAdapter({ firestore: db }),

  session: {
    cookieCache: {
      enabled: true,
      maxAge: 60 * 60,
    },
  },

  emailAndPassword: {
    enabled: true,
  },

  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          try {
            await initializeUserBoard(user.id);
          } catch (error) {
            console.error("Board initialization failed:", error);
          }
        },
      },
    },
  },
});

export async function getSession() {
  const result = await auth.api.getSession({
    headers: await headers(),
  });

  return result;
}

export async function signOut() {
  const result = await auth.api.signOut({
    headers: await headers(),
  });

  if (result.success) {
    redirect("/sign-in");
  }
}