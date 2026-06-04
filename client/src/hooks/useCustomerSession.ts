import { useEffect, useState } from "react";
import { loginCustomer, registerCustomer } from "../services/customerService";
import type { Customer } from "../types/customer";
import type { CustomerAuthFormValues, StoredCustomerSession } from "../types/auth";

const AUTH_STORAGE_KEY = "ordering-client-auth";

const readStoredSession = (): StoredCustomerSession | null => {
  if (typeof window === "undefined") {
    return null;
  }

  const storedAuth = window.localStorage.getItem(AUTH_STORAGE_KEY);
  if (!storedAuth) {
    return null;
  }

  try {
    const parsed = JSON.parse(storedAuth) as StoredCustomerSession;
    if (parsed.token && parsed.customer) {
      return parsed;
    }
  } catch {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  }

  return null;
};

export function useCustomerSession() {
  const [authToken, setAuthToken] = useState("");
  const [authCustomer, setAuthCustomer] = useState<Customer | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    const session = readStoredSession();
    if (!session) {
      return;
    }

    setAuthToken(session.token);
    setAuthCustomer(session.customer);
  }, []);

  const persistSession = (session: StoredCustomerSession) => {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    setAuthToken(session.token);
    setAuthCustomer(session.customer);
  };

  const submitAuth = async (form: CustomerAuthFormValues, isRegisterMode: boolean) => {
    setAuthError(null);
    setAuthLoading(true);

    try {
      if (isRegisterMode) {
        await registerCustomer({
          name: form.name,
          email: form.email,
          password: form.password,
          address: form.address,
          phone: form.phone,
        });
      }

      const result = await loginCustomer({
        email: form.email,
        password: form.password,
      });

      persistSession(result);
    } catch (error) {
      setAuthError((error as Error).message);
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = () => {
    setAuthToken("");
    setAuthCustomer(null);
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  return {
    authToken,
    authCustomer,
    authError,
    authLoading,
    submitAuth,
    logout,
  };
}