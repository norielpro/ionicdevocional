import { useEffect, useState } from 'react';
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar, IonList, IonItem, IonLabel, IonSegment, IonSegmentButton, IonButton, IonDatetime, IonModal, IonToggle, IonText, IonSpinner } from '@ionic/react';
import { LocalNotifications } from '@capacitor/local-notifications';
import { refreshDevocionales } from '../services/devocionalService';
import { refreshEstudios } from '../services/estudioService';
import { getSettings, saveSettings, applyTheme, getFontSizeClass, AppSettings } from '../services/settingsService';
import './Tab3.css';

const Tab3: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>(getSettings());
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<string>('');

  useEffect(() => {
    applyTheme(settings.theme);
    document.body.classList.remove('font-small', 'font-medium', 'font-large');
    document.body.classList.add(getFontSizeClass(settings.fontSize));
    
    const stored = localStorage.getItem('last_update');
    if (stored) {
      setLastUpdate(stored);
    }
  }, []);

  const handleThemeChange = (event: any) => {
    const theme = event.detail?.value || event.target?.value;
    console.log('Theme changed to:', theme);
    if (theme) {
      const newSettings = { ...settings, theme };
      setSettings(newSettings);
      saveSettings(newSettings);
      applyTheme(theme);
    }
  };

  const handleUpdateContent = async () => {
    setUpdating(true);
    try {
      await refreshDevocionales();
      await refreshEstudios();
      const now = new Date().toLocaleString();
      setLastUpdate(now);
      localStorage.setItem('last_update', now);
    } catch (error) {
      console.error('Error updating content:', error);
    } finally {
      setUpdating(false);
    }
  };

  const handleFontSizeChange = (event: any) => {
    const fontSize = event.detail?.value || event.target?.value;
    if (fontSize) {
      const newSettings = { ...settings, fontSize };
      setSettings(newSettings);
      saveSettings(newSettings);
      document.body.classList.remove('font-small', 'font-medium', 'font-large');
      document.body.classList.add(getFontSizeClass(fontSize));
    }
  };

  const handleNotificationsToggle = async (enabled: boolean) => {
    const newSettings = { ...settings, notificationsEnabled: enabled };
    setSettings(newSettings);
    saveSettings(newSettings);

    if (enabled) {
      try {
        await LocalNotifications.requestPermissions();
      } catch (error) {
        console.error('Error requesting permissions:', error);
      }
    }
  };

  const handleTimeChange = async (time: string) => {
    const newSettings = { ...settings, notificationTime: time };
    setSettings(newSettings);
    saveSettings(newSettings);
    setShowTimePicker(false);
    await scheduleNotification(time);
  };

  const scheduleNotification = async (time: string) => {
    try {
      const now = new Date();
      const [hours, minutes] = time.split(':').map(Number);
      const scheduledTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes);
      
      if (scheduledTime <= now) {
        scheduledTime.setDate(scheduledTime.getDate() + 1);
      }
      
      await LocalNotifications.schedule({
        notifications: [{
          id: 1,
          title: '📖 Devocional Diario',
          body: 'Es hora de leer tu devocional del día',
          schedule: { at: scheduledTime },
          sound: 'default'
        }]
      });
    } catch (error) {
      console.error('Error scheduling notification:', error);
    }
  };

  const fontSizeLabels = {
    small: 'Pequeño',
    medium: 'Mediano',
    large: 'Grande'
  };

  const themeLabels = {
    light: 'Claro',
    dark: 'Oscuro',
    system: 'Sistema'
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Configuración</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen className="config-content">
        <div className="config-section">
          <h2 className="section-title">Apariencia</h2>
          <IonList lines="none">
            <IonItem>
              <IonLabel>
                <h3>Tema</h3>
                <p>{themeLabels[settings.theme]}</p>
              </IonLabel>
            </IonItem>
            <div className="segment-container">
              <IonSegment value={settings.theme} onIonChange={handleThemeChange}>
                <IonSegmentButton value="light">
                  <IonText>Claro</IonText>
                </IonSegmentButton>
                <IonSegmentButton value="dark">
                  <IonText>Oscuro</IonText>
                </IonSegmentButton>
                <IonSegmentButton value="system">
                  <IonText>Sistema</IonText>
                </IonSegmentButton>
              </IonSegment>
            </div>
          </IonList>
        </div>

        <div className="config-section">
          <h2 className="section-title">Texto</h2>
          <IonList lines="none">
            <IonItem>
              <IonLabel>
                <h3>Tamaño de letra</h3>
                <p>{fontSizeLabels[settings.fontSize]}</p>
              </IonLabel>
            </IonItem>
            <div className="segment-container">
              <IonSegment value={settings.fontSize} onIonChange={handleFontSizeChange}>
                <IonSegmentButton value="small">
                  <IonText>A-</IonText>
                </IonSegmentButton>
                <IonSegmentButton value="medium">
                  <IonText>A</IonText>
                </IonSegmentButton>
                <IonSegmentButton value="large">
                  <IonText>A+</IonText>
                </IonSegmentButton>
              </IonSegment>
            </div>
          </IonList>
        </div>

        <div className="config-section">
          <h2 className="section-title">Notificaciones</h2>
          <IonList lines="none">
            <IonItem>
              <IonLabel>
                <h3>Recordatorio diario</h3>
                <p>{settings.notificationsEnabled ? 'Activado' : 'Desactivado'}</p>
              </IonLabel>
              <IonToggle 
                slot="end" 
                checked={settings.notificationsEnabled}
                onIonChange={(e) => handleNotificationsToggle(e.detail.checked)}
              />
            </IonItem>
            {settings.notificationsEnabled && (
              <IonItem button onClick={() => setShowTimePicker(true)}>
                <IonLabel>
                  <h3>Hora de recordatorio</h3>
                  <p>{settings.notificationTime}</p>
                </IonLabel>
              </IonItem>
            )}
          </IonList>
        </div>

        <div className="config-section">
          <h2 className="section-title">Contenido</h2>
          <IonList lines="none">
            <IonItem>
              <IonLabel>
                <h3>Actualizar datos</h3>
                {lastUpdate && <p>Última actualización: {lastUpdate}</p>}
              </IonLabel>
              <IonButton 
                slot="end" 
                onClick={handleUpdateContent} 
                disabled={updating}
                fill="outline"
                size="small"
              >
                {updating ? <IonSpinner name="dots" /> : 'Actualizar'}
              </IonButton>
            </IonItem>
          </IonList>
        </div>

        <IonModal isOpen={showTimePicker} onDidDismiss={() => setShowTimePicker(false)}>
          <IonContent>
            <IonDatetime
              presentation="time"
              value={settings.notificationTime}
              onIonChange={(e) => handleTimeChange(e.detail.value as string)}
              showDefaultButtons
            />
          </IonContent>
        </IonModal>
      </IonContent>
    </IonPage>
  );
};

export default Tab3;