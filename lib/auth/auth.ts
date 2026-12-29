import { betterAuth } from "better-auth";
import { firestoreAdapter } from "better-auth-firestore";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { initializeUserBoard } from "../data/boards";
import { sendEmail } from "../email";
import { db } from "../firebase";

/** Sends after the response, so its timing can't reveal who has an account. */
function sendEmailLater(email: Parameters<typeof sendEmail>[0]) {
  after(async () => {
    try {
      await sendEmail(email);
    } catch (error) {
      console.error("Email error:", error);
    }
  });
}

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
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      sendEmailLater({
        to: user.email,
        subject: "Reset your password",
        text: `Open this link to choose a new password:\n\n${url}\n\nIt works for one hour. If you didn't ask for this, ignore this email.`,
      });
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    sendVerificationEmail: async ({ user, url }) => {
      sendEmailLater({
        to: user.email,
        subject: "Confirm your email",
        text: `Open this link to confirm your email address:\n\n${url}`,
      });
    },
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