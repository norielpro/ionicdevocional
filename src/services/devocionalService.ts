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

export const fetchDevocionales = async (): Promise<Devocional[]> => {
  const response = await fetch(GITHUB_RAW_URL);
  if (!response.ok) {
    throw new Error('Error al cargar los devocionales');
  }
  const data: DevocionalesResponse = await response.json();
  return data.devocionales.map(d => ({
    ...d,
    imagen: getRandomImage()
  }));
};

export const fetchDevocionalById = async (id: number): Promise<Devocional | undefined> => {
  const devocionales = await fetchDevocionales();
  return devocionales.find(d => d.id === id);
};