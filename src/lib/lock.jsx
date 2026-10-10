const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { createContext, useCallback, useContext, useState } from "react";

const STORAGE_KEY = "sobra.unlocked";

const LockContext = createContext(null);

/** Master-lock state. The site is gated by a passcode verified server-side; once
 *  verified the unlock is remembered on this device so returning visitors stay in. */
export function LockProvider({ children }) {
  const [unlocked, setUnlocked] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === "yes";
    } catch (error) {
      return false;
    }
  });
  const [verifying, setVerifying] = useState(false);

  const unlock = useCallback(async (passcode) => {
    setVerifying(true);
    try {
      const res = await db.functions.invoke("verifyPasscode", { passcode });
      const valid = !!(res && res.data && res.data.valid);
      if (valid) {
        try {
          localStorage.setItem(STORAGE_KEY, "yes");
        } catch (error) {
          // storage is a convenience here, never a requirement
        }
        setUnlocked(true);
      }
      return valid;
    } catch (error) {
      return false;
    } finally {
      setVerifying(false);
    }
  }, []);

  const lock = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      // storage is a convenience here, never a requirement
    }
    setUnlocked(false);
  }, []);

  return (
    <LockContext.Provider value={{ unlocked, verifying, unlock, lock }}>
      {children}
    </LockContext.Provider>
  );
}

export function useLock() {
  const ctx = useContext(LockContext);
  if (!ctx) throw new Error("useLock must be used inside LockProvider");
  return ctx;
}