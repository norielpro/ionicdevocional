export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  fontSize: 'small' | 'medium' | 'large';
  notificationsEnabled: boolean;
  notificationTime: string;
}

const STORAGE_KEY = 'app_settings';

export const getSettings = (): AppSettings => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  return {
    theme: 'system',
    fontSize: 'medium',
    notificationsEnabled: false,
    notificationTime: '08:00'
  };
};

export const saveSettings = (settings: AppSettings): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
};

export const applyTheme = (theme: 'light' | 'dark' | 'system'): void => {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = theme === 'dark' || (theme === 'system' && prefersDark);
  
  const html = document.documentElement;
  const body = document.body;
  
  html.classList.remove('ion-palette-dark', 'ion-palette-light');
  body.classList.remove('ion-palette-dark', 'ion-palette-light');
  
  if (isDark) {
    html.classList.add('ion-palette-dark');
    body.classList.add('ion-palette-dark');
  } else {
    html.classList.add('ion-palette-light');
    body.classList.add('ion-palette-light');
  }
};

export const getFontSizeClass = (fontSize: 'small' | 'medium' | 'large'): string => {
  const sizes = {
    small: 'font-small',
    medium: 'font-medium',
    large: 'font-large'
  };
  return sizes[fontSize];
};