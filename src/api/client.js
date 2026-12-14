const DEFAULT_API_BASE_URL = "http://localhost:3000/api/v1/tasks";

function getApiBaseUrl() {
  if (typeof window !== "undefined" && window.__API_BASE_URL__) {
    return window.__API_BASE_URL__;
  }
  return DEFAULT_API_BASE_URL;
}

async function parseResponse(response) {
  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = data.error || `Error HTTP ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

export async function getTasks(baseUrl = getApiBaseUrl()) {
  const response = await fetch(baseUrl);
  return parseResponse(response);
}

export async function createTask({ texto, prioridad }, baseUrl = getApiBaseUrl()) {
  const response = await fetch(baseUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ texto, prioridad })
  });
  return parseResponse(response);
}

export async function deleteTask(id, baseUrl = getApiBaseUrl()) {
  const response = await fetch(`${baseUrl}/${encodeURIComponent(id)}`, {
    method: "DELETE"
  });
  return parseResponse(response);
}