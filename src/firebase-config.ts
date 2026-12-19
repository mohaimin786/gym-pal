/*
  Google sign-in and sync. Forkbell works without it: the "Sign in with Google" button only appears once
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
export const firebaseConfig: FirebaseWebConfig | null = {
  apiKey: 'AIzaSyBaZiIdaVFi2iCIkW7MzZBwJn2MuEVM6Bk',
  authDomain: 'gympal-cac6c.firebaseapp.com',
  projectId: 'gympal-cac6c',
  storageBucket: 'gympal-cac6c.firebasestorage.app',
  messagingSenderId: '372696209796',
  appId: '1:372696209796:web:70b39ac389f99de47365d1',
};
