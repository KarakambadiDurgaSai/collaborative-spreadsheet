"use client";

import { createContext, useContext, useEffect, useState } from "react";

type User = {
  uid: string;
  name: string;
  color: string;
};

type UserContextType = {
  user: User | null;
};

const UserContext = createContext<UserContextType>({
  user: null
});

export function UserProvider({ children }: { children: React.ReactNode }) {

  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {

    const stored = sessionStorage.getItem("user");

    if (stored) {
      setUser(JSON.parse(stored));
    }

  }, []);

  return (
    <UserContext.Provider value={{ user }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}