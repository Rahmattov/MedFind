export const ACCESS_TOKEN_KEY = "medfind_access_token";
export const USER_KEY = "medfind_patient";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "https://medfind-0woa.onrender.com/api"
).replace(/\/$/, "");

function getErrorMessage(payload) {
  const directMessage = payload?.error ?? payload?.message ?? payload?.detail;
  if (directMessage) return directMessage;

  if (payload?.errors) {
    const rawErrors = Array.isArray(payload.errors)
      ? payload.errors
      : Object.values(payload.errors).flat();

    const validationMessages = rawErrors
      .map((item) => {
        if (typeof item === "string") return item.trim();
        if (item && typeof item === "object") {
          return String(
            item.description ??
              item.Description ??
              item.message ??
              item.error ??
              item.code ??
              item.Code ??
              "",
          ).trim();
        }
        return "";
      })
      .filter(Boolean);

    if (validationMessages.length > 0) return validationMessages.join(" ");
  }

  if (payload?.title) return payload.title;

  return "Не удалось выполнить запрос. Попробуйте ещё раз.";
}

export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers || {});
  const token = localStorage.getItem(ACCESS_TOKEN_KEY);

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error(
      "Не удалось связаться с сервером. Проверьте подключение к интернету и попробуйте позже.",
    );
  }

  const text = await response.text();
  let payload = null;

  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { message: text };
    }
  }

  if (!response.ok) {
    const error = new Error(getErrorMessage(payload));
    error.status = response.status;
    error.payload = payload;
    throw error;
  }

  return payload;
}
