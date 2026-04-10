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

const ESTUDIOS_URL = 'https://raw.githubusercontent.com/norielpro/devocional/refs/heads/main/estudios.json';

export const fetchEstudios = async (): Promise<Estudio[]> => {
  const response = await fetch(ESTUDIOS_URL);
  if (!response.ok) {
    throw new Error('Error al cargar los estudios');
  }
  const data: EstudiosResponse = await response.json();
  return data.estudios;
};

export const fetchEstudioById = async (id: number): Promise<Estudio | undefined> => {
  const estudios = await fetchEstudios();
  return estudios.find(e => e.id === id);
};