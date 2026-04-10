import { useEffect, useState } from 'react';
import { IonContent, IonPage, IonList, IonItem, IonLabel, IonLoading, IonSearchbar, IonModal, IonButton, IonButtons, IonIcon } from '@ionic/react';
import { downloadOutline, checkmarkCircle } from 'ionicons/icons';
import { fetchDevocionales, Devocional } from '../services/devocionalService';
import { downloadAndSaveImage, isImageSaved } from '../services/imageCacheService';
import './Devocionales.css';

const RANDOM_IMAGES = [
  'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800',
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800',
  'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=800',
  'https://images.unsplash.com/photo-1433086966358-54859d0ed716?w=800',
  'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800',
  'https://images.unsplash.com/photo-1518173946687-a4c036bc8c87?w=800',
  'https://images.unsplash.com/photo-1505765050516-f72dcac9c60e?w=800'
];

const getRandomImage = (): string => {
  const index = Math.floor(Math.random() * RANDOM_IMAGES.length);
  return RANDOM_IMAGES[index];
};

const LOCAL_IMAGE = '/assets/oveja.webp';

const getWeekNumber = (date: Date): number => {
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
};

const parseFechaDevocional = (fecha: string): { diaInicio: number, diaFin: number, mes: string, anio: number } | null => {
  const match = fecha.match(/(\d+)\s*-\s*(\d+)\s*de\s*(\w+),\s*(\d+)/);
  if (!match) return null;
  
  const meses: { [key: string]: number } = {
    'Enero': 0, 'Febrero': 1, 'Marzo': 2, 'Abril': 3, 'Mayo': 4, 'Junio': 5,
    'Julio': 6, 'Agosto': 7, 'Septiembre': 8, 'Octubre': 9, 'Noviembre': 10, 'Diciembre': 11
  };
  
  return {
    diaInicio: parseInt(match[1]),
    diaFin: parseInt(match[2]),
    mes: match[3],
    anio: parseInt(match[4])
  };
};

const isDevocionalThisWeek = (devocional: Devocional): boolean => {
  const ahora = new Date();
  const parsed = parseFechaDevocional(devocional.fecha);
  if (!parsed) return false;
  
  const mesIndex = { 'Enero': 0, 'Febrero': 1, 'Marzo': 2, 'Abril': 3, 'Mayo': 4, 'Junio': 5,
    'Julio': 6, 'Agosto': 7, 'Septiembre': 8, 'Octubre': 9, 'Noviembre': 10, 'Diciembre': 11 }[parsed.mes];
  
  if (mesIndex === undefined) return false;
  
  const fechaInicio = new Date(parsed.anio, mesIndex, parsed.diaInicio);
  const fechaFin = new Date(parsed.anio, mesIndex, parsed.diaFin);
  
  const semanaActual = getWeekNumber(ahora);
  const semanaInicio = getWeekNumber(fechaInicio);
  const semanaFin = getWeekNumber(fechaFin);
  
  return semanaActual >= semanaInicio && semanaActual <= semanaFin && parsed.anio === ahora.getFullYear();
};

const Devocionales: React.FC = () => {
  const [devocionales, setDevocionales] = useState<Devocional[]>([]);
  const [devocionalesFiltrados, setDevocionalesFiltrados] = useState<Devocional[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchText, setSearchText] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [devocionalSemana, setDevocionalSemana] = useState<Devocional | null>(null);
  const [headerImage, setHeaderImage] = useState(LOCAL_IMAGE);
  const [imageError, setImageError] = useState(false);
  const [isCached, setIsCached] = useState(false);

  useEffect(() => {
    console.log('Setting random image');
    setHeaderImage(getRandomImage());
  }, []);

  useEffect(() => {
    checkImageCache();
  }, [headerImage]);

  const checkImageCache = async () => {
    if (headerImage !== LOCAL_IMAGE) {
      const cached = await isImageSaved('devocional_header');
      setIsCached(cached);
    }
  };

  const handleDownloadImage = async () => {
    const success = await downloadAndSaveImage(headerImage, 'devocional_header');
    if (success) {
      setIsCached(true);
    }
  };

  useEffect(() => {
    loadDevocionales();
  }, []);

  useEffect(() => {
    if (searchText.trim() === '') {
      setDevocionalesFiltrados(devocionales);
    } else {
      const filtered = devocionales.filter(d => 
        d.titulo.toLowerCase().includes(searchText.toLowerCase())
      );
      setDevocionalesFiltrados(filtered);
    }
  }, [searchText, devocionales]);

  const loadDevocionales = async () => {
    try {
      setLoading(true);
      const data = await fetchDevocionales();
      setDevocionales(data);
      setDevocionalesFiltrados(data);
      
      const devocionalActual = data.find(d => isDevocionalThisWeek(d));
      if (devocionalActual) {
        setDevocionalSemana(devocionalActual);
        setShowModal(true);
      }
      
      setError(null);
    } catch (err) {
      setError('Error al cargar los devocionales');
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonContent fullscreen>
        <div className="header-image">
          <img 
            src={imageError ? LOCAL_IMAGE : headerImage} 
            onError={() => setImageError(true)}
            alt="Devocionales" 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div className="header-overlay">
            <div className="header-text">
              <h1>Devocionales</h1>
              <p>Palabras de esperanza y fe</p>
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
            placeholder="Buscar por nombre"
          />
        </div>
        <IonLoading isOpen={loading} message="Cargando devocionales..." />
        {error && (
          <div className="error-message">
            <p>{error}</p>
          </div>
        )}
        <IonList>
          {devocionalesFiltrados.map((devocional) => (
            <IonItem key={devocional.id} routerLink={`/devocional/${devocional.id}`} detail>
              <IonLabel>
                <h2>{devocional.titulo}</h2>
                <p>{devocional.fecha}</p>
              </IonLabel>
            </IonItem>
          ))}
          {devocionalesFiltrados.length === 0 && !loading && (
            <div className="no-results">
              <p>No se encontraron devocionales</p>
            </div>
          )}
        </IonList>

        <IonModal isOpen={showModal} onDidDismiss={() => setShowModal(false)} breakpoints={[0, 1]} initialBreakpoint={1} className="devocional-modal">
          <IonContent className="modal-content">
            <div className="modal-container">
              <div className="modal-header">
                <h1 className="modal-titulo">{devocionalSemana?.titulo}</h1>
                <p className="modal-fecha">{devocionalSemana?.fecha}</p>
              </div>
              
              {devocionalSemana && (
                <div className="modal-body">
                  <div className="modal-seccion">
                    <h3>Versículo</h3>
                    <p className="modal-versiculo">"{devocionalSemana.versiculo}"</p>
                  </div>
                  
                  <div className="modal-seccion">
                    <h3>Reflexión</h3>
                    <p>{devocionalSemana.reflexion}</p>
                  </div>
                  
                  <div className="modal-seccion oracion-seccion">
                    <h3>Oración</h3>
                    <p className="modal-oracion">{devocionalSemana.oracion}</p>
                  </div>
                </div>
              )}
              
              <div className="modal-footer">
                <IonButton expand="block" onClick={() => setShowModal(false)} className="btn-cerrar">
                  Cerrar
                </IonButton>
              </div>
            </div>
          </IonContent>
        </IonModal>
      </IonContent>
    </IonPage>
  );
};

export default Devocionales;