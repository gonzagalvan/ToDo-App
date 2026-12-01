# Mi ToDo — Aplicaciones Móviles

## Opción elegida
✅ **Gestor de tareas** (React Native + Expo + TypeScript).

## Cómo ejecutar la app

Requisitos:
- Node.js.
- La app **Expo Go** en el celular. El proyecto usa **Expo SDK 58**, así que Expo Go tiene que ser la versión para SDK 58 (la de la tienda actualizada). Con otra versión Expo Go muestra "Project is incompatible with this version of Expo Go".

```bash
npm install
npx expo start -c
```

Escaneá el código QR con Expo Go. Si el proyecto abre en modo "development build" en lugar de Expo Go, presioná `s` en la terminal para cambiar a Expo Go.

> Las notificaciones y los recursos del dispositivo (cámara, galería, ubicación, contactos, calendario) piden permiso la primera vez que se usan: aceptalos para probar todas las funciones.

## Nuevas funcionalidades

| Requisito | Implementación |
|---|---|
| **Permisos** | `src/services/permissionService.ts` (`ensurePermission`) unifica el flujo para todos los recursos y distingue los tres estados: **concedido**, **denegado** y **pendiente**. Si se rechaza, `src/utils/resourceFeedback.ts` muestra un mensaje claro y, si el sistema ya no vuelve a preguntar, ofrece **Abrir ajustes**. |
| **Fallbacks ante permisos denegados** | Cámara denegada → elegir de la galería. Ubicación denegada → ingresar la dirección a mano. Contactos denegados → cargar el responsable manualmente. (`ManualLocationForm`, `ManualContactForm`, `utils/manualEntry.ts`). |
| **Cámara y galería** | `expo-image-picker` (`mediaService`). Se puede tomar una foto o elegir una de la galería; queda adjunta a la tarea y se muestra como miniatura en la lista. |
| **Ubicación (GPS)** | `expo-location` (`locationService`). Guarda coordenadas y dirección aproximada (geocodificación inversa), o una dirección ingresada a mano si se denegó el permiso. En la lista se muestra el lugar y, al tocarlo, se abre en el mapa. |
| **Contactos** | `expo-contacts` (`contactService`). Se elige el **responsable** de la tarea desde la agenda del dispositivo. |
| **Calendario** | `expo-calendar` (`calendarService`). Crea un evento en el calendario del dispositivo con la fecha de vencimiento y una alarma 15 minutos antes (y lo borra si se elimina la tarea). |
| **Estado global** | **Zustand**: `src/store/taskStore.ts` (tareas: agregar, actualizar, eliminar, completar) y `src/store/authStore.ts` (sesión). Las pantallas leen y modifican el estado con selectores del store; se eliminó `AuthContext`. |
| **Testing (Jest)** | Ver sección *Tests*. |

### Estructura

```
src/
  store/        taskStore.ts, authStore.ts        (Zustand)
  services/     mediaService, locationService, contactService,
                calendarService, permissionService, taskService,
                authService, notificationService
  components/   TaskItem, AttachmentField, ManualLocationForm,
                ManualContactForm, AppButton, FormInput
  screens/      Home, CreateTask, Login, Register
  utils/        location.ts, manualEntry.ts, resourceFeedback.ts, validation.ts
  __tests__/    tests de Jest
```

### Notas técnicas

- **Calendario y contactos:** desde SDK 57 la API que funciona en Expo Go se importa desde `expo-calendar/legacy` y `expo-contacts/legacy`. La importación desde la raíz del paquete corresponde a la API nueva, que requiere un development build.
- **Notificaciones:** `notificationService` importa archivos internos de `expo-notifications` (`expo-notifications/build/...`) para poder ejecutarse en Expo Go, donde el import normal del paquete falla en Android. En un development build se puede usar `import * as Notifications from 'expo-notifications'`.
- **Fotos:** se guarda la URI que devuelve el selector de imágenes.
- **Cierre de sesión:** al cerrar sesión se cancelan los recordatorios pendientes del usuario; al volver a entrar se reprograman los que vencen a futuro.

## Tests

Las dependencias de testing están declaradas en `package.json`, así que `npm install` alcanza. Con SDK 58, `jest-expo` necesita además `@react-native/jest-preset` (en la misma versión que `react-native`) y `react-test-renderer` en la misma versión que `react`.

Ejecutar:

```bash
npm test
```

<img width="522" height="433" alt="image" src="https://github.com/user-attachments/assets/c9736c57-23be-4ca3-b1de-4dfa5fe8e00e" />

Incluye tests de componentes (`TaskItem`, `AppButton`) y de lógica: validaciones, `authService`, **stores de Zustand** (`taskStore`, `authStore`), **estados de permisos** (`permissionService`), **mensajes y fallbacks ante permisos rechazados** (`resourceFeedback`, `manualEntry`), `mediaService` y utilidades de ubicación.

## Funcionalidades implementadas

- **Registro y login locales** con usuario y contraseña guardados en AsyncStorage.
- **Sesión persistente**: al abrir la app se restaura la sesión; sin sesión no se puede acceder a Home ni a crear tareas.
- **Navegación** con React Navigation (Stack): Login, Registro, Home y Alta de tarea.
- **Tareas**: crear (título + fecha/hora de vencimiento opcional), listar, marcar como completada y eliminar. Se guardan en AsyncStorage y se mantienen al cerrar la app.
- **Notificaciones locales**: aviso inmediato al crear una tarea y aviso a la fecha/hora de vencimiento; se cancelan al eliminar o completar la tarea.
- **Componentes básicos de RN** (`View`, `Text`, `TextInput`, `TouchableOpacity`) con `StyleSheet`, y componentes reutilizables (`AppButton`, `FormInput`, `TaskItem`).
- **Parcial 2**: foto, ubicación, contacto responsable y evento de calendario por tarea, con manejo de permisos, alternativas cuando se deniegan y estado global con Zustand (ver sección anterior).
- **useEffect**: restaurar sesión (`restoreSession` del `authStore`, en `App`), inicializar permisos y canal de notificaciones (`App`), cargar las tareas del usuario (`HomeScreen`) y limpiar errores de formulario al escribir.

## Video DEMO
- Parcial 1: **https://youtube.com/shorts/hXRrEn0RV4g**
- Parcial 2: **https://youtube.com/shorts/LNPrfBuUOQ0**

## IA aplicada al desarrollo

- **Herramientas:** Claude (asistente de IA) para generar y refactorizar código y revisar la arquitectura.
- **Prompts utilizados:** un prompt de rol y auditoría (arquitecto de software, principios SOLID/Clean Code/DRY/YAGNI, informe estructurado) y un prompt de refactorización indicando el PDF de la consigna y el código existente.
- **Código generado vs. código final:** el código generado se revisó y ajustó antes de integrarlo; por ejemplo, se verificó en la documentación oficial de Expo que `expo-calendar` y `expo-contacts` debían importarse desde `/legacy` para funcionar en Expo Go, y se acotó la propuesta de arquitectura a lo que el proyecto necesita (sin capas de dominio ni repositorios) por el principio YAGNI.
