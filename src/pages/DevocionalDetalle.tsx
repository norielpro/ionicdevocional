import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Share } from '@capacitor/share';
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonBackButton, IonButtons, IonButton, IonIcon, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonLoading } from '@ionic/react';
import { shareSocialOutline } from 'ionicons/icons';
import { fetchDevocionalById, Devocional } from '../services/devocionalService';
import { getSavedImagePath } from '../services/imageCacheService';
import './DevocionalDetalle.css';

const DevocionalDetalle: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [devocional, setDevocional] = useState<Devocional | null>(null);
  const [loading, setLoading] = useState(true);
  const [savedImage, setSavedImage] = useState<string | null>(null);

  useEffect(() => {
    loadDevocional();
  }, [id]);

  useEffect(() => {
    checkSavedImage();
  }, []);

  const loadDevocional = async () => {
    try {
      setLoading(true);
      const data = await fetchDevocionalById(parseInt(id));
      setDevocional(data || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const checkSavedImage = async () => {
    const image = await getSavedImagePath('devocional_header');
    setSavedImage(image);
  };

  const handleShare = async () => {
    if (!devocional) return;

    const shareText = `${devocional.titulo}\n\n${devocional.versiculo}\n\n${devocional.reflexion.substring(0, 200)}...\n\n${devocional.oracion}`;

    try {
      const shareOptions: any = {
        title: devocional.titulo,
        text: shareText,
        dialogTitle: 'Compartir Devocional'
      };

      if (savedImage) {
        shareOptions.url = savedImage;
      }

      await Share.share(shareOptions);
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/devocionales" />
          </IonButtons>
          <IonTitle>Devocional</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={handleShare}>
              <IonIcon slot="icon-only" icon={shareSocialOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonLoading isOpen={loading} message="Cargando..." />
        {devocional && (
          <div className="devocional-content">
            <IonCard>
              {devocional.imagen && (
                <div className="imagen-header">
                  <img src={devocional.imagen} alt={devocional.titulo} />
                </div>
              )}
              <IonCardHeader>
                <IonCardTitle>{devocional.titulo}</IonCardTitle>
                <p className="fecha">{devocional.fecha}</p>
              </IonCardHeader>
              <IonCardContent>
                <div className="seccion">
                  <h3>Versículo</h3>
                  <p className="versiculo">"{devocional.versiculo}"</p>
                </div>
                <div className="seccion">
                  <h3>Reflexión</h3>
                  <p>{devocional.reflexion}</p>
                </div>
                <div className="seccion">
                  <h3>Oración</h3>
                  <p className="oracion">{devocional.oracion}</p>
                </div>
              </IonCardContent>
            </IonCard>
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};

export default DevocionalDetalle;