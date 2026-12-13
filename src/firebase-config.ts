/*
  Google sign-in and sync. Gym Pal works without it: the "Sign in with Google" button only appears once
  firebaseConfig below holds your Firebase web app's settings. The steps are in docs/firebase-setup.md.

  These values are safe to publish. They only say which Firebase project to talk to; every site that uses
  Firebase sends them to the browser. The data is protected by the rules in firestore.rules, which let each
  signed-in person read and write only their own log.
*/
export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
  measurementId?: string;
}

/* Replace null with the config Firebase shows you, for example:
export const firebaseConfig: FirebaseWebConfig | null = {
  apiKey: 'AIza...',
  authDomain: 'gym-pal-1a2b3.firebaseapp.com',
  projectId: 'gym-pal-1a2b3',
  storageBucket: 'gym-pal-1a2b3.firebasestorage.app',
  messagingSenderId: '123456789012',
  appId: '1:123456789012:web:abc123def456',
};
*/
export const firebaseConfig: FirebaseWebConfig | null = null;
