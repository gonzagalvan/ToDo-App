import { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/navigation/AppNavigator';
import { useAuthStore } from './src/store/authStore';
import { notificationService } from './src/services/notificationService';

export default function App() {
  const restoreSession = useAuthStore(state => state.restoreSession);

  // Al arrancar la app: restaurar la sesión guardada.
  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  // Al arrancar la app: crear el canal de Android y pedir permiso de notificaciones.
  useEffect(() => {
    notificationService.init().catch(err => {
      console.warn('No se pudieron inicializar las notificaciones:', err);
    });
  }, []);

  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <AppNavigator />
    </NavigationContainer>
  );
}
