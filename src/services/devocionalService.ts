const STORAGE_KEY_DEVOCIONALES = 'devocionales_data';
const STORAGE_KEY_DEVOCIONALES_TIMESTAMP = 'devocionales_timestamp';
const STORAGE_KEY_ESTUDIOS = 'estudios_data';
const STORAGE_KEY_ESTUDIOS_TIMESTAMP = 'estudios_timestamp';

const CACHE_DURATION = 1000 * 60 * 60; 

export interface Devocional {
  id: number;
  titulo: string;
  fecha: string;
  versiculo: string;
  reflexion: string;
  oracion: string;
  imagen?: string;
}

interface DevocionalesResponse {
  devocionales: Devocional[];
}

interface LocalData<T> {
  data: T;
  timestamp: number;
  version?: string;
}

const GITHUB_RAW_URL = 'https://raw.githubusercontent.com/norielpro/devocional/refs/heads/main/devocionales.json';

const LOCAL_IMAGES = [
  '/assets/oveja.webp',
  '/assets/campo.webp',
  '/assets/campo2.webp',
  '/assets/campo3.webp'
];

const getRandomImage = (): string => {
  const index = Math.floor(Math.random() * LOCAL_IMAGES.length);
  return LOCAL_IMAGES[index];
};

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

export const fetchDevocionales = async (forceRefresh = false): Promise<Devocional[]> => {
  const cachedData = getFromLocalStorage<Devocional[]>(STORAGE_KEY_DEVOCIONALES);
  const isOnline = checkInternetConnection();
  
  if (!isOnline && cachedData) {
    console.log('Offline: Using cached devocionales');
    return cachedData.data.map(d => ({
      ...d,
      imagen: getRandomImage()
    }));
  }
  
  if (!forceRefresh && isCacheValid(STORAGE_KEY_DEVOCIONALES) && cachedData) {
    console.log('Using cached devocionales (cache valid)');
    return cachedData.data.map(d => ({
      ...d,
      imagen: getRandomImage()
    }));
  }
  
  if (!isOnline) {
    if (cachedData) {
      console.log('Offline, no fresh data: Using cached devocionales');
      return cachedData.data.map(d => ({
        ...d,
        imagen: getRandomImage()
      }));
    }
    throw new Error('No internet connection and no cached data');
  }
  
  try {
    console.log('Fetching fresh devocionales from GitHub');
    const response = await fetchWithTimeout(GITHUB_RAW_URL);
    
    if (!response.ok) {
      throw new Error('Error al cargar los devocionales');
    }
    
    const data: DevocionalesResponse = await response.json();
    const devocionalesWithImages = data.devocionales.map(d => ({
      ...d,
      imagen: getRandomImage()
    }));
    
    saveToLocalStorage(STORAGE_KEY_DEVOCIONALES, devocionalesWithImages);
    console.log('Devocionales saved to localStorage');
    
    return devocionalesWithImages;
  } catch (error) {
    console.error('Error fetching devocionales:', error);
    
    if (cachedData) {
      console.log('Using cached devocionales after fetch error');
      return cachedData.data.map(d => ({
        ...d,
        imagen: getRandomImage()
      }));
    }
    
    throw error;
  }
};

export const fetchDevocionalById = async (id: number): Promise<Devocional | undefined> => {
  const devocionales = await fetchDevocionales();
  return devocionales.find(d => d.id === id);
};

export const clearDevocionalesCache = (): void => {
  localStorage.removeItem(STORAGE_KEY_DEVOCIONALES);
  localStorage.removeItem(STORAGE_KEY_DEVOCIONALES_TIMESTAMP);
};

export const refreshDevocionales = async (): Promise<Devocional[]> => {
  return fetchDevocionales(true);
};