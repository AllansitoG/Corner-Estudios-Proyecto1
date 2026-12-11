const API_BASE_URL = "http://localhost:3000/api/v1/tasks";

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

export async function getTasks() {
  const response = await fetch(API_BASE_URL);
  return parseResponse(response);
}

export async function createTask({ texto, prioridad }) {
  const response = await fetch(API_BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ texto, prioridad })
  });
  return parseResponse(response);
}

export async function deleteTask(id) {
  const response = await fetch(`${API_BASE_URL}/${encodeURIComponent(id)}`, {
    method: "DELETE"
  });
  return parseResponse(response);
}