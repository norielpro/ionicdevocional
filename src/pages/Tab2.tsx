import { useEffect, useState } from 'react';
import { IonContent, IonPage, IonList, IonItem, IonLabel, IonLoading, IonSearchbar, IonButtons, IonButton, IonIcon } from '@ionic/react';
import { downloadOutline, checkmarkCircle } from 'ionicons/icons';
import { fetchEstudios, Estudio } from '../services/estudioService';
import { downloadAndSaveImage, isImageSaved } from '../services/imageCacheService';
import './Tab2.css';

const ESTUDIO_IMAGES = [
  'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=800',
  'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800',
  'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800',
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800',
  'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800',
  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800',
  'https://images.unsplash.com/photo-1507908708918-778587c9e563?w=800'
];

const getRandomImage = (): string => {
  const index = Math.floor(Math.random() * ESTUDIO_IMAGES.length);
  return ESTUDIO_IMAGES[index];
};

const LOCAL_IMAGE = '/assets/oveja.webp';

const Tab2: React.FC = () => {
  const [estudios, setEstudios] = useState<Estudio[]>([]);
  const [estudiosFiltrados, setEstudiosFiltrados] = useState<Estudio[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchText, setSearchText] = useState('');
  const [headerImage, setHeaderImage] = useState(LOCAL_IMAGE);
  const [imageError, setImageError] = useState(false);
  const [isCached, setIsCached] = useState(false);

  useEffect(() => {
    setHeaderImage(getRandomImage());
  }, []);

  useEffect(() => {
    checkImageCache();
  }, [headerImage]);

  useEffect(() => {
    if (searchText.trim() === '') {
      setEstudiosFiltrados(estudios);
    } else {
      const filtered = estudios.filter(e => 
        e.tema.toLowerCase().includes(searchText.toLowerCase()) ||
        e.autor.toLowerCase().includes(searchText.toLowerCase())
      );
      setEstudiosFiltrados(filtered);
    }
  }, [searchText, estudios]);

  const checkImageCache = async () => {
    if (headerImage !== LOCAL_IMAGE) {
      const cached = await isImageSaved('estudio_header');
      setIsCached(cached);
    }
  };

  const handleDownloadImage = async () => {
    const success = await downloadAndSaveImage(headerImage, 'estudio_header');
    if (success) {
      setIsCached(true);
    }
  };

  const loadEstudios = async () => {
    try {
      setLoading(true);
      const data = await fetchEstudios();
      setEstudios(data);
      setEstudiosFiltrados(data);
      setError(null);
    } catch (err) {
      setError('Error al cargar los estudios');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEstudios();
  }, []);

  return (
    <IonPage>
      <IonContent fullscreen>
        <div className="header-image">
          <img 
            src={imageError ? LOCAL_IMAGE : headerImage} 
            onError={() => setImageError(true)}
            alt="Estudios" 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div className="header-overlay">
            <div className="header-text">
              <h1>Estudios</h1>
              <p>Profundiza en la palabra</p>
            </div>
            {headerImage !== LOCAL_IMAGE && (
              <IonButtons className="download-btn">
                <IonButton onClick={handleDownloadImage} fill="clear">
                  <IonIcon icon={isCached ? checkmarkCircle : downloadOutline} color="white" />
                </IonButton>
              </IonButtons>
            )}
          </div>
        </div>
        
        <div className="search-container">
          <IonSearchbar 
            value={searchText} 
            onIonInput={(e) => setSearchText(e.detail.value || '')}
            placeholder="Buscar por tema o autor"
          />
        </div>
        <IonLoading isOpen={loading} message="Cargando estudios..." />
        {error && (
          <div className="error-message">
            <p>{error}</p>
          </div>
        )}
        <IonList>
          {estudiosFiltrados.map((estudio) => (
            <IonItem key={estudio.id} routerLink={`/estudio/${estudio.id}`} detail>
              <IonLabel>
                <h2>{estudio.tema}</h2>
                <p>{estudio.autor}</p>
              </IonLabel>
            </IonItem>
          ))}
          {estudiosFiltrados.length === 0 && !loading && (
            <div className="no-results">
              <p>No se encontraron estudios</p>
            </div>
          )}
        </IonList>
      </IonContent>
    </IonPage>
  );
};

export default Tab2;