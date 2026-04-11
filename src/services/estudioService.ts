const STORAGE_KEY_ESTUDIOS = 'estudios_data';
const STORAGE_KEY_ESTUDIOS_TIMESTAMP = 'estudios_timestamp';

const CACHE_DURATION = 1000 * 60 * 60; 

export interface Estudio {
  id: number;
  tema: string;
  autor: string;
  imagen?: string;
  contenido: string;
}

interface EstudiosResponse {
  estudios: Estudio[];
}

interface LocalData<T> {
  data: T;
  timestamp: number;
  version?: string;
}

const ESTUDIOS_URL = 'https://raw.githubusercontent.com/norielpro/devocional/refs/heads/main/estudios.json';

const getFromLocalStorage = <T>(key: string): LocalData<T> | null => {
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error reading from localStorage:', error);
  }
  return null;
};

const saveToLocalStorage = <T>(key: string, data: T, version?: string): void => {
  try {
    const localData: LocalData<T> = {
      data,
      timestamp: Date.now(),
      version
    };
    localStorage.setItem(key, JSON.stringify(localData));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
};

const isCacheValid = (key: string): boolean => {
  const stored = getFromLocalStorage(key);
  if (!stored) return false;
  
  const elapsed = Date.now() - stored.timestamp;
  return elapsed < CACHE_DURATION;
};

const checkInternetConnection = (): boolean => {
  return navigator.onLine;
};

const fetchWithTimeout = async (url: string, timeout = 10000): Promise<Response> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
};

export const fetchEstudios = async (forceRefresh = false): Promise<Estudio[]> => {
  const cachedData = getFromLocalStorage<Estudio[]>(STORAGE_KEY_ESTUDIOS);
  const isOnline = checkInternetConnection();
  
  if (!isOnline && cachedData) {
    console.log('Offline: Using cached estudios');
    return cachedData.data;
  }
  
  if (!forceRefresh && isCacheValid(STORAGE_KEY_ESTUDIOS) && cachedData) {
    console.log('Using cached estudios (cache valid)');
    return cachedData.data;
  }
  
  if (!isOnline) {
    if (cachedData) {
      console.log('Offline, no fresh data: Using cached estudios');
      return cachedData.data;
    }
    throw new Error('No internet connection and no cached data');
  }
  
  try {
    console.log('Fetching fresh estudios from GitHub');
    const response = await fetchWithTimeout(ESTUDIOS_URL);
    
    if (!response.ok) {
      throw new Error('Error al cargar los estudios');
    }
    
    const data: EstudiosResponse = await response.json();
    
    saveToLocalStorage(STORAGE_KEY_ESTUDIOS, data.estudios);
    console.log('Estudios saved to localStorage');
    
    return data.estudios;
  } catch (error) {
    console.error('Error fetching estudios:', error);
    
    if (cachedData) {
      console.log('Using cached estudios after fetch error');
      return cachedData.data;
    }
    
    throw error;
  }
};

export const fetchEstudioById = async (id: number): Promise<Estudio | undefined> => {
  const estudios = await fetchEstudios();
  return estudios.find(e => e.id === id);
};

export const clearEstudiosCache = (): void => {
  localStorage.removeItem(STORAGE_KEY_ESTUDIOS);
  localStorage.removeItem(STORAGE_KEY_ESTUDIOS_TIMESTAMP);
};

export const refreshEstudios = async (): Promise<Estudio[]> => {
  return fetchEstudios(true);
};