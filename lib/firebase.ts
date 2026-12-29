import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

const APP_NAME = "jobright";

function createApp(): App {
  const projectId = process.env.FIREBASE_PROJECT_ID;

  if (!projectId) {
    throw new Error(
      "Please define the FIREBASE_PROJECT_ID environment variable in .env.local"
    );
  }

  // The local emulator does not check credentials.
  if (process.env.FIRESTORE_EMULATOR_HOST) {
    return initializeApp({ projectId }, APP_NAME);
  }

  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  // Env files and hosting dashboards usually store the key's newlines as "\n".
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!clientEmail || !privateKey) {
    throw new Error(
      "Please define the FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY environment variables in .env.local"
    );
  }

  return initializeApp(
    { credential: cert({ projectId, clientEmail, privateKey }), projectId },
    APP_NAME
  );
}

function getDb(): Firestore {
  // Hot reloads re-run this module, but the Firebase app outlives them.
  const existing = getApps().find((app) => app.name === APP_NAME);
  if (existing) return getFirestore(existing);

  const firestore = getFirestore(createApp());
  // Optional form fields arrive as undefined, which Firestore rejects by default.
  firestore.settings({ ignoreUndefinedProperties: true });
  return firestore;
}

export const db = getDb();

export const collections = {
  users: db.collection("users"),
  boards: db.collection("boards"),
  columns: db.collection("columns"),
  jobApplications: db.collection("jobApplications"),
};
