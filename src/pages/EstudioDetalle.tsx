import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Share } from '@capacitor/share';
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonBackButton, IonButtons, IonButton, IonIcon, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonLoading, IonImg } from '@ionic/react';
import { shareSocialOutline } from 'ionicons/icons';
import { fetchEstudioById, Estudio } from '../services/estudioService';
import { getSavedImagePath } from '../services/imageCacheService';
import './EstudioDetalle.css';

const EstudioDetalle: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [estudio, setEstudio] = useState<Estudio | null>(null);
  const [loading, setLoading] = useState(true);
  const [savedImage, setSavedImage] = useState<string | null>(null);

  useEffect(() => {
    loadEstudio();
  }, [id]);

  useEffect(() => {
    checkSavedImage();
  }, []);

  const loadEstudio = async () => {
    try {
      setLoading(true);
      const data = await fetchEstudioById(parseInt(id));
      setEstudio(data || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const checkSavedImage = async () => {
    const image = await getSavedImagePath('estudio_header');
    setSavedImage(image);
  };

  const handleShare = async () => {
    if (!estudio) return;

    const shareText = `${estudio.tema}\n\nPor: ${estudio.autor}\n\n${estudio.contenido.substring(0, 200)}...`;

    try {
      const shareOptions: any = {
        title: estudio.tema,
        text: shareText,
        dialogTitle: 'Compartir Estudio'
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
            <IonBackButton defaultHref="/tab2" />
          </IonButtons>
          <IonTitle>Estudio</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={handleShare}>
              <IonIcon slot="icon-only" icon={shareSocialOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonLoading isOpen={loading} message="Cargando..." />
        {estudio && (
          <div className="estudio-content">
            <IonCard>
              {estudio.imagen && (
                <div className="imagen-container">
                  <IonImg src={estudio.imagen} />
                </div>
              )}
              <IonCardHeader>
                <IonCardTitle>{estudio.tema}</IonCardTitle>
                <p className="autor">Por: {estudio.autor}</p>
              </IonCardHeader>
              <IonCardContent>
                <div className="contenido">
                  {estudio.contenido.split('\n\n').map((parrafo, index) => (
                    <p key={index}>{parrafo}</p>
                  ))}
                </div>
              </IonCardContent>
            </IonCard>
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};

export default EstudioDetalle;