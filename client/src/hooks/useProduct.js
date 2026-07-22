import { useState, useEffect, useCallback } from 'react';
import * as api from '../utils/api';

export function useProducts(params) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    api.getProducts(params)
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [JSON.stringify(params)]);

  return { data, loading, error };
}

export function useProduct(id) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    api.getProduct(id)
      .then(setProduct)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  return { product, loading, error };
}

export function useAvailability(productId) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const check = useCallback(async (params) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.checkAvailability(productId, params);
      setResult(data);
      return data;
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  return { result, loading, error, check };
}

export function useSimilarProducts(id) {
  const [alternatives, setAlternatives] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    api.getSimilarProducts(id)
      .then(data => setAlternatives(data.alternatives))
      .catch(() => setAlternatives([]))
      .finally(() => setLoading(false));
  }, [id]);

  return { alternatives, loading };
}
