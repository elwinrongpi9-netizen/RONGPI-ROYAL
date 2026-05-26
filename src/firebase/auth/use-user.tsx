'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User, type Auth } from 'firebase/auth';

export function useUser(auth: Auth) {
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      setUser(user);
    });
  }, [auth]);

  return { user, isLoading: user === undefined };
}
