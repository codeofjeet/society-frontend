const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is not configured");
}

let accessToken: string | null = null;

interface ApiErrorResponse {
  message?: string;
}

interface RefreshResponse {
  success: boolean;
  data: {
    accessToken: string;
  };
}

export const setAccessToken = (token: string | null): void => {
  accessToken = token;

  if (typeof window !== "undefined") {
    if (token) {
      sessionStorage.setItem("societyAccessToken", token);
    } else {
      sessionStorage.removeItem("societyAccessToken");
    }
  }
};

export const getAccessToken = (): string | null => {
  if (accessToken) return accessToken;

  if (typeof window !== "undefined") {
    accessToken = sessionStorage.getItem("societyAccessToken");
  }

  return accessToken;
};

const request = async <T = unknown>(
  endpoint: string,
  options: RequestInit = {},
  retry = true,
): Promise<T> => {
  const token = getAccessToken();

  const headers = new Headers(options.headers);

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: "include",
  });

  // Handle expired access token
  if (
    response.status === 401 &&
    retry &&
    endpoint !== "/auth/login" &&
    endpoint !== "/auth/refresh"
  ) {
    const refreshResponse = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });

    if (refreshResponse.ok) {
      const refreshData = (await refreshResponse.json()) as RefreshResponse;

      setAccessToken(refreshData.data.accessToken);

      return request<T>(endpoint, options, false);
    }

    setAccessToken(null);

    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }

    throw new Error("Session expired. Please login again.");
  }

  const data: unknown = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorData = data as ApiErrorResponse;

    throw new Error(errorData.message || "Something went wrong");
  }

  return data as T;
};

// API methods
export const api = {
  get: <T = unknown>(url: string): Promise<T> => request<T>(url),

  post: <T = unknown>(url: string, body?: unknown): Promise<T> =>
    request<T>(url, {
      method: "POST",
      body: body === undefined ? undefined : JSON.stringify(body),
    }),

  put: <T = unknown>(url: string, body: unknown): Promise<T> =>
    request<T>(url, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  delete: <T = unknown>(url: string): Promise<T> =>
    request<T>(url, {
      method: "DELETE",
    }),
};
