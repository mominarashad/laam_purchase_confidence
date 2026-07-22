const BASE = '/api';

async function fetchJSON(url) {
  const res = await fetch(`${BASE}${url}`);
  if (!res.ok) {
    throw new Error(`API error: ${res.status}`);
  }
  return res.json();
}

export function getProducts(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return fetchJSON(`/products${qs ? `?${qs}` : ''}`);
}

export function getProduct(id) {
  return fetchJSON(`/products/${id}`);
}

export function checkAvailability(id, params = {}) {
  const qs = new URLSearchParams(params).toString();
  return fetchJSON(`/products/${id}/availability?${qs}`);
}

export function getSimilarProducts(id) {
  return fetchJSON(`/products/${id}/similar`);
}
