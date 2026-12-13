import {App, getApps, initializeApp} from "firebase-admin/app";
import {Firestore, getFirestore} from "firebase-admin/firestore";

/**
 * Returns the singleton Firebase Admin App instance, initializing it once
 * if no app has been initialized yet.
 * @return {App} The Firebase Admin App instance.
 */
export function getAdminApp(): App {
  const existingApps = getApps();
  if (existingApps.length > 0) {
    return existingApps[0];
  }
  return initializeApp();
}

/**
 * Returns the Cloud Firestore instance backed by the singleton Admin App.
 * @return {Firestore} The Firestore database instance.
 */
export function getAdminFirestore(): Firestore {
  return getFirestore(getAdminApp());
}
