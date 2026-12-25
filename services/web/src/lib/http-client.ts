export type QueryValue = string | number | boolean | null | undefined;
export type QueryParams = URLSearchParams | Record<string, QueryValue>;

export type HttpRequestOptions = Omit<RequestInit, "body" | "method"> & {
  body?: unknown;
  method?: string;
  query?: QueryParams;
};

export type HttpClientOptions = {
  baseUrl?: string;
  headers?: HeadersInit;
};

export class HttpError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly statusText: string,
    public readonly payload: unknown,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

function serializeBody(body: unknown, headers: Headers): BodyInit | null | undefined {
  if (body === undefined || body === null || typeof body === "string") {
    return body;
  }
  if (
    (typeof Blob !== "undefined" && body instanceof Blob) ||
    (typeof FormData !== "undefined" && body instanceof FormData) ||
    (typeof URLSearchParams !== "undefined" && body instanceof URLSearchParams) ||
    body instanceof ArrayBuffer ||
    (typeof ReadableStream !== "undefined" && body instanceof ReadableStream)
  ) {
    return body;
  }

  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const serializedBody = JSON.stringify(body);
  if (serializedBody === undefined) {
    throw new TypeError("The request body could not be serialized as JSON.");
  }
  return serializedBody;
}

function makeUrl(baseUrl: string, path: string, query?: QueryParams) {
  const url = /^https?:\/\//i.test(path)
    ? path
    : baseUrl
      ? `${baseUrl.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`
      : path;

  if (!query) {
    return url;
  }

  const params = query instanceof URLSearchParams ? new URLSearchParams(query) : new URLSearchParams();
  if (!(query instanceof URLSearchParams)) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== null && value !== undefined) {
        params.append(key, String(value));
      }
    }
  }

  const queryString = params.toString();
  if (!queryString) {
    return url;
  }
  return `${url}${url.includes("?") ? "&" : "?"}${queryString}`;
}

async function readPayload(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) {
    return undefined;
  }

  if (response.headers.get("content-type")?.includes("json")) {
    return JSON.parse(text);
  }
  return text;
}

function getErrorMessage(payload: unknown, statusText: string) {
  if (typeof payload === "string" && payload.length > 0) {
    return payload;
  }
  if (payload && typeof payload === "object" && "message" in payload) {
    const message = payload.message;
    if (typeof message === "string") {
      return message;
    }
  }
  return statusText || "The request failed.";
}

export function createHttpClient({ baseUrl = "", headers: defaultHeaders }: HttpClientOptions = {}) {
  async function request<T>(path: string, options: HttpRequestOptions = {}): Promise<T> {
    const { body, query, headers: requestHeaders, ...init } = options;
    const headers = new Headers(defaultHeaders);
    new Headers(requestHeaders).forEach((value, key) => headers.set(key, value));

    const requestBody = serializeBody(body, headers);
    if (!headers.has("Accept")) {
      headers.set("Accept", "application/json");
    }

    const response = await fetch(makeUrl(baseUrl, path, query), {
      credentials: "include",
      ...init,
      headers,
      body: requestBody,
    });
    const payload = await readPayload(response);

    if (!response.ok) {
      throw new HttpError(
        getErrorMessage(payload, response.statusText),
        response.status,
        response.statusText,
        payload,
      );
    }

    return payload as T;
  }

  return {
    request,
    get<T>(path: string, options?: Omit<HttpRequestOptions, "body" | "method">) {
      return request<T>(path, { ...options, method: "GET" });
    },
    post<TResponse, TBody = unknown>(
      path: string,
      body?: TBody,
      options?: Omit<HttpRequestOptions, "body" | "method">,
    ) {
      return request<TResponse>(path, { ...options, body, method: "POST" });
    },
    put<TResponse, TBody = unknown>(
      path: string,
      body?: TBody,
      options?: Omit<HttpRequestOptions, "body" | "method">,
    ) {
      return request<TResponse>(path, { ...options, body, method: "PUT" });
    },
    patch<TResponse, TBody = unknown>(
      path: string,
      body?: TBody,
      options?: Omit<HttpRequestOptions, "body" | "method">,
    ) {
      return request<TResponse>(path, { ...options, body, method: "PATCH" });
    },
    delete<T>(path: string, options?: Omit<HttpRequestOptions, "body" | "method">) {
      return request<T>(path, { ...options, method: "DELETE" });
    },
  };
}

export const httpClient = createHttpClient();
