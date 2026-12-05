import * as SecureStore from 'expo-secure-store';

/**
 * The backend authenticates with a `jwt` HttpOnly cookie. React Native's networking layer keeps a native
 * cookie jar (NSHTTPCookieStorage on iOS, OkHttp CookieJar on Android), so `credentials: 'include'` makes the
 * session cookie persist between requests and app launches, exactly like the browser.
 *
 * The PRD also mentions a `Authorization: Bearer` fallback. If the login/register response carries a `token`
 * field we keep it in SecureStore and send it as well, so the app keeps working if the cookie jar is cleared.
 */
const TOKEN_KEY = 'tailsafe.jwt';
let cachedToken: string | null | undefined;

export async function getToken(): Promise<string | null> {
  if (cachedToken === undefined) {
    cachedToken = await SecureStore.getItemAsync(TOKEN_KEY);
  }
  return cachedToken;
}

export async function setToken(token: string | null): Promise<void> {
  cachedToken = token;
  if (token) await SecureStore.setItemAsync(TOKEN_KEY, token);
  else await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body?: unknown,
  ) {
    super(message);
  }
}

type Options = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
};

export async function request<T>(url: string, { method = 'GET', body }: Options = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const token = await getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload: BodyInit | undefined;
  if (body instanceof FormData) {
    payload = body; // fetch sets the multipart boundary itself
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const res = await fetch(url, { method, headers, body: payload, credentials: 'include' });
  const text = await res.text();
  let data: unknown = undefined;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    if (data && typeof data === 'object' && 'message' in data) message = String((data as { message: unknown }).message);
    else if (typeof data === 'string' && data) message = data;
    throw new ApiError(message, res.status, data);
  }
  return data as T;
}

/** A local file (from expo-document-picker) appended to FormData the way React Native expects. */
export type UploadFile = { uri: string; name: string; mimeType?: string };

export function appendFile(form: FormData, field: string, file: UploadFile) {
  form.append(field, {
    uri: file.uri,
    name: file.name,
    type: file.mimeType ?? 'application/octet-stream',
  } as unknown as Blob);
}
