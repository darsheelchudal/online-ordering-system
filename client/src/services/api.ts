const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api";
const SERVER_BASE_URL = import.meta.env.VITE_SERVER_BASE_URL ?? "http://localhost:8000";

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
}

const parseResponse = async <T>(response: Response): Promise<T> => {
  const raw = await response.text();

  if (!raw) {
    return {} as T;
  }

  const data = JSON.parse(raw) as T;

  if (!response.ok) {
    const maybeError = data as { message?: string; error?: string };
    const message = maybeError.message ?? maybeError.error ?? `Request failed with ${response.status}`;
    const requestError = new Error(message) as Error & { status: number };
    requestError.status = response.status;
    throw requestError;
  }

  return data;
};

export const apiRequest = async <T>(path: string, options: RequestOptions = {}): Promise<T> => {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  return parseResponse<T>(response);
};

export const toServerAssetUrl = (assetPath?: string | null): string => {
  if (!assetPath) {
    return "";
  }

  if (assetPath.startsWith("http://") || assetPath.startsWith("https://")) {
    return assetPath;
  }

  return `${SERVER_BASE_URL}${assetPath.startsWith("/") ? assetPath : `/${assetPath}`}`;
};
