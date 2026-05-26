'use client';

import React, { useMemo } from 'react';
import { initializeFirebase } from './index';
import { FirebaseProvider } from './provider';

/**
 * FirebaseClientProvider
 * 
 * This component is a Client Component that initializes Firebase on the client
 * and provides the Firebase instances to the rest of the application.
 */
export function FirebaseClientProvider({ children }: { children: React.ReactNode }) {
  // Initialize Firebase only once on the client
  const { app, db, auth } = useMemo(() => initializeFirebase(), []);

  return (
    <FirebaseProvider firebaseApp={app} firestore={db} auth={auth}>
      {children}
    </FirebaseProvider>
  );
}
