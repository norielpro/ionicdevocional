import { Filesystem, Directory } from '@capacitor/filesystem';

const IMAGES_DIR = 'cached_images';

export const downloadAndSaveImage = async (url: string, key: string): Promise<boolean> => {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    const base64 = await blobToBase64(blob);
    
    const fileName = `${key}.jpg`;
    
    await Filesystem.writeFile({
      path: `${IMAGES_DIR}/${fileName}`,
      data: base64,
      directory: Directory.Documents
    });
    
    return true;
  } catch (error) {
    console.error('Error downloading image:', error);
    return false;
  }
};

export const getSavedImagePath = async (key: string): Promise<string | null> => {
  try {
    const fileName = `${key}.jpg`;
    const result = await Filesystem.readFile({
      path: `${IMAGES_DIR}/${fileName}`,
      directory: Directory.Documents
    });
    
    return `data:image/jpeg;base64,${result.data}`;
  } catch (error) {
    return null;
  }
};

export const getImageUri = async (key: string): Promise<string | null> => {
  try {
    const fileName = `${key}.jpg`;
    const result = await Filesystem.getUri({
      path: `${IMAGES_DIR}/${fileName}`,
      directory: Directory.Documents
    });
    
    return result.uri;
  } catch (error) {
    return null;
  }
};

export const isImageSaved = async (key: string): Promise<boolean> => {
  try {
    const fileName = `${key}.jpg`;
    await Filesystem.stat({
      path: `${IMAGES_DIR}/${fileName}`,
      directory: Directory.Documents
    });
    return true;
  } catch {
    return false;
  }
};

export const deleteSavedImage = async (key: string): Promise<boolean> => {
  try {
    const fileName = `${key}.jpg`;
    await Filesystem.deleteFile({
      path: `${IMAGES_DIR}/${fileName}`,
      directory: Directory.Documents
    });
    return true;
  } catch {
    return false;
  }
};

const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};