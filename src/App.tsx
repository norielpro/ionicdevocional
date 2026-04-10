import { Redirect, Route } from 'react-router-dom';
import { useEffect } from 'react';
import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { book, school, settingsOutline } from 'ionicons/icons';
import Devocionales from './pages/Devocionales';
import DevocionalDetalle from './pages/DevocionalDetalle';
import Tab2 from './pages/Tab2';
import Tab3 from './pages/Tab3';
import EstudioDetalle from './pages/EstudioDetalle';
import { getSettings, applyTheme, getFontSizeClass } from './services/settingsService';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/**
 * Ionic Dark/Light Mode
 */
import '@ionic/react/css/palettes/dark.class.css';

/* Theme variables */
import './theme/variables.css';

setupIonicReact({ backButtonDefaultHref: '/devocionales' });

const App: React.FC = () => {
  useEffect(() => {
    const settings = getSettings();
    applyTheme(settings.theme);
    document.body.classList.add(getFontSizeClass(settings.fontSize));
  }, []);

  return (
  <IonApp>
    <IonReactRouter>
      <IonTabs>
        <IonRouterOutlet>
          <Route exact path="/devocionales">
            <Devocionales />
          </Route>
          <Route exact path="/devocional/:id">
            <DevocionalDetalle />
          </Route>
          <Route exact path="/tab2">
            <Tab2 />
          </Route>
          <Route exact path="/estudio/:id">
            <EstudioDetalle />
          </Route>
          <Route path="/tab3">
            <Tab3 />
          </Route>
          <Route exact path="/">
            <Redirect to="/devocionales" />
          </Route>
        </IonRouterOutlet>
        <IonTabBar slot="bottom">
          <IonTabButton tab="devocionales" href="/devocionales">
            <IonIcon aria-hidden="true" icon={book} />
            <IonLabel>Devocionales</IonLabel>
          </IonTabButton>
          <IonTabButton tab="tab2" href="/tab2">
            <IonIcon aria-hidden="true" icon={school} />
            <IonLabel>Estudios</IonLabel>
          </IonTabButton>
          <IonTabButton tab="tab3" href="/tab3">
            <IonIcon aria-hidden="true" icon={settingsOutline} />
            <IonLabel>Config</IonLabel>
          </IonTabButton>
        </IonTabBar>
      </IonTabs>
    </IonReactRouter>
  </IonApp>
  );
};

export default App;
