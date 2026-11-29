let isRefreshing = false;
let refreshPromise: Promise<string> | null = null;

// Treat only 401 (Unauthorized) and optionally 403 (Forbidden) as auth errors
// that should trigger a token refresh attempt.
const isAuthError = (status: number) => status === 401 || status === 403;

const getBaseUrl = (): string => {
  return (import.meta.env?.VITE_API_BASE_URL as string) || "";
};

const performTokenRefresh = async (): Promise<string> => {
  const refreshToken = localStorage.getItem("refresh_token");
  if (!refreshToken) throw new Error("No refresh token stored");

  const resp = await fetch(
    `${getBaseUrl()}/api/auth/token/refresh`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh: refreshToken }),
    }
  );

  const txt = await resp.text();
  if (!resp.ok) {
    // If refresh itself is unauthorized, clear credentials and redirect to login
    if (resp.status === 401) {
      try {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        localStorage.removeItem("user");
      } catch {}
      // Use replace so the back button doesn't return to a broken state
      if (typeof window !== 'undefined') {
        window.location.replace('/auth/login');
      }
    }
    const err: any = new Error(`Refresh failed: ${resp.status} ${txt}`);
    err.status = resp.status;
    throw err;
  }

  let data: any;
  try {
    data = JSON.parse(txt);
  } catch {
    throw new Error("Invalid refresh response");
  }

  // StoryForge API returns access_token; support legacy shapes as fallback
  const newAccess =
    data.access_token || data.access || data.accessToken || data.token || data?.data?.access;
  if (!newAccess) throw new Error("No access token in refresh response");

  localStorage.setItem("access_token", newAccess);
  if (data.refresh_token || data.refresh) {
    localStorage.setItem("refresh_token", data.refresh_token || data.refresh);
  }
  return newAccess;
};

const getFreshAccessToken = async (): Promise<string> => {
  if (isRefreshing && refreshPromise) {
    return refreshPromise;
  }
  isRefreshing = true;
  refreshPromise = performTokenRefresh()
    .catch((e) => {
      // Clear tokens on failure
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      // If we somehow didn't catch 401 above (network race), ensure redirect here too
      if ((e as any)?.status === 401) {
        if (typeof window !== 'undefined') {
          window.location.replace('/auth/login');
        }
      }
      throw e;
    })
    .finally(() => {
      isRefreshing = false;
      refreshPromise = null;
    });
  return refreshPromise;
};

export interface FetchRequestOptions {
  method: string;
  path: string;
  payload?: any;
  requireAuth?: boolean;
  _retry?: boolean;
  headersExtra?: Record<string, string>;
}

export const fetchRequest = async ({
  method,
  path,
  payload,
  requireAuth = true,
  _retry = false,
  headersExtra,
}: FetchRequestOptions): Promise<any> => {
  try {
    const getTokens = () => {
      const accessToken = localStorage.getItem("access_token");
      return { accessToken };
    };

    const headers: Record<string, string> = {};

    let body: BodyInit | null = null;
    if (payload instanceof FormData) {
      body = payload;
    } else if (payload instanceof URLSearchParams) {
      headers["Content-Type"] = "application/x-www-form-urlencoded";
      body = payload;
    } else if (payload != null) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(payload);
    }

    const { accessToken } = getTokens();
    if (requireAuth && accessToken) {
      headers["Authorization"] = `Bearer ${accessToken}`;
    }

    // Merge any extra headers (e.g., CSRF) after defaults
    if (headersExtra) {
      for (const [k, v] of Object.entries(headersExtra)) {
        if (v != null) headers[k] = v;
      }
    }

    const response = await fetch(`${getBaseUrl()}${path}`, {
      method,
      headers,
      body,
    });

    const contentType = response.headers.get("content-type");
    if (
      contentType &&
      (contentType.includes("application/octet-stream") ||
        contentType.includes("application/vnd.ms-powerpoint") ||
        contentType.includes("application/pdf") ||
        contentType.includes(
          "application/vnd.openxmlformats-officedocument.presentationml.presentation"
        ))
    ) {
      if (!response.ok) {
        // For binary responses, only attempt refresh on authentication errors
        if (requireAuth && !_retry && isAuthError(response.status)) {
          try {
            await getFreshAccessToken();
            return await fetchRequest({
              method,
              path,
              payload,
              requireAuth,
              _retry: true,
            });
          } catch {
            throw { status: response.status, message: "Binary request failed" };
          }
        }
        throw { status: response.status, message: "Binary request failed" };
      }
      return await response.blob();
    }

    const text = await response.text();

    if (!response.ok) {
      // Only attempt refresh for authentication errors (401/403)
      if (requireAuth && !_retry && isAuthError(response.status)) {
        try {
          await getFreshAccessToken();
          return await fetchRequest({
            method,
            path,
            payload,
            requireAuth,
            _retry: true,
          });
        } catch (refreshErr) {
          throw {
            status: response.status,
            message: text || "Request failed & refresh failed",
            refreshError: refreshErr instanceof Error ? refreshErr.message : refreshErr,
          };
        }
      }
      throw { status: response.status, message: text };
    }

    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  } catch (error) {
    console.error("fetchRequest error:", error);
    throw error;
  }
};
