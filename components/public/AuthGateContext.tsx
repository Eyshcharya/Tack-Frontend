'use client';

import * as React from 'react';

interface AuthGateContextValue {
  triggerLogin: () => void;
  isLoginOpen: boolean;
  closeLogin: () => void;
}

const AuthGateContext = React.createContext<AuthGateContextValue>({
  triggerLogin: () => {},
  isLoginOpen: false,
  closeLogin: () => {},
});

export const useAuthGate = () => React.useContext(AuthGateContext);

export function AuthGateProvider({ children }: { children: React.ReactNode }) {
  const [isLoginOpen, setIsLoginOpen] = React.useState(false);

  const triggerLogin = React.useCallback(() => {
    setIsLoginOpen(true);
  }, []);

  const closeLogin = React.useCallback(() => {
    setIsLoginOpen(false);
  }, []);

  const value = React.useMemo(
    () => ({ triggerLogin, isLoginOpen, closeLogin }),
    [triggerLogin, isLoginOpen, closeLogin],
  );

  return <AuthGateContext.Provider value={value}>{children}</AuthGateContext.Provider>;
}
