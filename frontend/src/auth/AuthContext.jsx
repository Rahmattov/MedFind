
import { createContext, useContext, useEffect, useState } from "react";
import { ACCESS_TOKEN_KEY, USER_KEY, apiRequest } from "../api/client";

const AuthContext = createContext(null);
const TOKEN_KEY = ACCESS_TOKEN_KEY;
const MOCK_ACCOUNTS_KEY = "medfind_mock_accounts";
const MOCK_SESSION_KEY = "medfind_mock_session";
export const USE_MOCK_AUTH = import.meta.env.VITE_USE_MOCK_AUTH === "true";

const demoAccount = {
  email: "patient@medfind.demo",
  password: "Patient123!",
  patient: {
    id: "demo-patient",
    firstName: "Shukrulloh",
    lastName: "Rahmatov",
    email: "patient@medfind.demo",
    phone: "+7 700 123 45 67",
    dateOfBirth: "2005-05-15",
    gender: "Male",
    address: "Almaty, Kazakhstan",
    role: "patient",
  },
};

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || "null");
  } catch {
    return null;
  }
}

function readMockAccounts() {
  try {
    const accounts = JSON.parse(
      localStorage.getItem(MOCK_ACCOUNTS_KEY) || "[]",
    );
    return Array.isArray(accounts) ? accounts : [];
  } catch {
    return [];
  }
}

function readMockSession() {
  try {
    return JSON.parse(localStorage.getItem(MOCK_SESSION_KEY) || "null");
  } catch {
    return null;
  }
}

function mockAccountError(message) {
  return new Error(message);
}

function getUser(payload) {
  const data = payload?.data ?? payload;
  const user = data?.user ?? data?.patient ?? data;
  if (
    !user ||
    !(user.id || user.email || user.firstName || user.name || user.fullName)
  ) {
    return null;
  }

  const fullName = user.fullName ?? user.name ?? "";
  const [firstName = "", ...lastNameParts] = fullName.trim().split(/\s+/);
  const roles = Array.isArray(user.roles)
    ? user.roles
    : user.role || user.userType
      ? [user.role ?? user.userType]
      : [];
  return {
    ...user,
    fullName,
    firstName: user.firstName ?? firstName,
    lastName: user.lastName ?? lastNameParts.join(" "),
    name: user.name ?? fullName,
    phone: user.phone ?? user.phoneNumber,
    role: String(roles[0] ?? "patient").toLowerCase(),
    roles,
  };
}

function getToken(payload) {
  const data = payload?.data ?? payload;
  return data?.accessToken ?? data?.token;
}

function isPatient(user) {
  const roles = user?.roles ?? [user?.role];
  return roles.some((role) => String(role).toLowerCase() === "patient");
}

async function getCurrentPatient(user) {
  if (!isPatient(user)) return user;
  const profile = await apiRequest("/patients/me");
  return { ...user, ...getUser(profile) };
}

function saveSession(payload, patient) {
  const token = getToken(payload);
  if (token) localStorage.setItem(TOKEN_KEY, token);
  if (patient) localStorage.setItem(USER_KEY, JSON.stringify(patient));
  return patient;
}

export function AuthProvider({ children }) {
  const [patient, setPatient] = useState(() =>
    USE_MOCK_AUTH ? (readMockSession()?.patient ?? null) : getStoredUser(),
  );
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    if (USE_MOCK_AUTH) {
      setLoading(false);
      return undefined;
    }

    let active = true;

    apiRequest("/auth/me")
      .then(getUser)
      .then(getCurrentPatient)
      .then((currentPatient) => {
        if (!active) return;
        setPatient(currentPatient);
        saveSession(null, currentPatient);
        setAuthError("");
      })
      .catch((error) => {
        if (!active) return;
        if (error.status === 401) {
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_KEY);
          setPatient(null);
        } else if (!getStoredUser()) {
          setAuthError(error.message);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function authenticate(path, credentials) {
    const payload = await apiRequest(path, {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    const token = getToken(payload);
    if (token) localStorage.setItem(TOKEN_KEY, token);
    const currentPatient = await getCurrentPatient(getUser(payload));

    saveSession(payload, currentPatient);
    setPatient(currentPatient);
    setAuthError("");
    return currentPatient;
  }


  async function registerByPhone({ fullName, phoneNumber, role }) {
    if (USE_MOCK_AUTH) {
      throw new Error("Disable mock authentication to use phone registration.");
    }

    if (typeof fullName !== "string" || typeof phoneNumber !== "string") {
      throw new Error("Full name and phone number must be strings.");
    }

    const payload = await apiRequest("/auth/register/phone", {
      method: "POST",
      body: JSON.stringify({
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim(),
        role,
      }),
    });

    const token = getToken(payload);
    if (!token) throw new Error("Authentication token was not returned.");

    const currentUser = getUser(payload);
    if (!currentUser) throw new Error("Invalid user data returned by server.");

    saveSession(payload, currentUser);
    setPatient(currentUser);
    setAuthError("");

    return currentUser;
  }


  async function register(details) {
    if (USE_MOCK_AUTH) {
      const email = details.email.trim().toLowerCase();
      const accounts = readMockAccounts();
      const emailAlreadyUsed =
        email === demoAccount.email ||
        accounts.some((account) => account.email === email);

      if (emailAlreadyUsed) {
        throw mockAccountError(
          "Аккаунт с такой электронной почтой уже существует.",
        );
      }

      const account = {
        email,
        // Demo-only: replace localStorage credentials with backend password hashing/JWT.
        password: details.password,
        patient: {
          id: `patient-${Date.now()}`,
          firstName: details.firstName.trim(),
          lastName: details.lastName.trim(),
          email,
          phone: (details.phone ?? details.phoneNumber ?? "").trim(),
          dateOfBirth: details.dateOfBirth || "",
          gender: details.gender || "",
          address: details.address || "",
          role: "patient",
        },
      };

      localStorage.setItem(
        MOCK_ACCOUNTS_KEY,
        JSON.stringify([...accounts, account]),
      );
      return account.patient;
    }

    return authenticate("/auth/register/patient", {
      fullName: `${details.firstName.trim()} ${details.lastName.trim()}`.trim(),
      email: details.email.trim(),
      password: details.password,
    });
  }

  async function registerDoctor(details) {
    if (USE_MOCK_AUTH) {
      throw mockAccountError(
        "Регистрация врача недоступна в демо-режиме. Временно можно зарегистрировать аккаунт пациента.",
      );
    }

    return authenticate("/auth/register/doctor", {
      fullName: `${details.firstName?.trim() ?? ""} ${details.lastName?.trim() ?? ""}`.trim(),
      email: details.email.trim(),
      password: details.password,
      bio: details.bio ?? "",
      experienceYears: Number(details.experienceYears ?? 0),
      consultationPrice: details.consultationPrice,
      specialtyIds: details.specialtyIds,
    });
  }

  async function registerByEmail({ fullName, email, password, role }) {
    if (!fullName?.trim() || !email?.trim() || !password) {
      throw new Error("Please fill in all required fields.");
    }

    const [firstName, ...lastNameParts] = fullName.trim().split(/\s+/);
    const lastName = lastNameParts.join(" ");

    const details = {
      firstName,
      lastName,
      email: email.trim(),
      password,
    };

    if (role?.toLowerCase() === "doctor") {
      return registerDoctor(details);
    }

    return register(details);
  }

  async function login(credentials) {
    if (USE_MOCK_AUTH) {
      const email = credentials.email.trim().toLowerCase();
      const account =
        (email === demoAccount.email ? demoAccount : null) ??
        readMockAccounts().find((item) => item.email === email);

      if (!account || account.password !== credentials.password) {
        throw mockAccountError("Неверная электронная почта или пароль.");
      }

      const session = { patient: account.patient };
      localStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(session));
      setPatient(account.patient);
      setAuthError("");
      return account.patient;
    }

    return authenticate("/auth/login", credentials);
  }

  async function refreshProfile() {
    if (USE_MOCK_AUTH) {
      const session = readMockSession();
      const sessionEmail = session?.patient?.email;
      const account =
        sessionEmail === demoAccount.email
          ? demoAccount
          : readMockAccounts().find((item) => item.email === sessionEmail);

      if (!account) {
        localStorage.removeItem(MOCK_SESSION_KEY);
        setPatient(null);
        return null;
      }

      localStorage.setItem(
        MOCK_SESSION_KEY,
        JSON.stringify({ patient: account.patient }),
      );
      setPatient(account.patient);
      return account.patient;
    }

    const currentPatient = getUser(await apiRequest("/patients/me"));
    saveSession(null, currentPatient);
    setPatient(currentPatient);
    setAuthError("");
    return currentPatient;
  }

  async function logout() {
    if (USE_MOCK_AUTH) {
      localStorage.removeItem(MOCK_SESSION_KEY);
      setPatient(null);
      return;
    }

    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setPatient(null);
  }

  return (
    <AuthContext.Provider
      value={{
        patient,
        loading,
        authError,
        register,
        registerDoctor,
        registerByPhone,
        registerByEmail,
        login,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
