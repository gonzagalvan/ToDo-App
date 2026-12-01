import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '../store/authStore';
import { useTaskStore } from '../store/taskStore';
import { authService } from '../services/authService';
import { taskService } from '../services/taskService';
import { notificationService } from '../services/notificationService';

jest.mock('../services/notificationService');
jest.mock('../services/calendarService');

describe('authStore', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
    useAuthStore.setState({ user: null, loading: true });
    useTaskStore.getState().reset();
  });

  it('restoreSession deja user en null y termina la carga si no hay sesión', async () => {
    await useAuthStore.getState().restoreSession();

    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().loading).toBe(false);
  });

  it('login guarda la sesión y restoreSession la recupera', async () => {
    await authService.register('ana', '1234');
    const user = await authService.login('ana', '1234');

    await useAuthStore.getState().login(user);
    expect(useAuthStore.getState().user?.username).toBe('ana');

    useAuthStore.setState({ user: null, loading: true });
    await useAuthStore.getState().restoreSession();

    expect(useAuthStore.getState().user?.id).toBe(user.id);
  });

  it('logout cierra la sesión, vacía las tareas y cancela sus recordatorios', async () => {
    await authService.register('ana', '1234');
    const user = await authService.login('ana', '1234');
    await useAuthStore.getState().login(user);

    await taskService.addTask({
      id: 't1',
      userId: user.id,
      title: 'Con aviso',
      completed: false,
      createdAt: new Date().toISOString(),
      dueDate: new Date(Date.now() + 3600000).toISOString(),
      reminderAt: null,
      creationNotificationId: null,
      dueDateNotificationId: 'due-1',
      photoUri: null,
      location: null,
      contact: null,
      calendarEventId: null,
    });
    await useTaskStore.getState().loadTasks(user.id);

    await useAuthStore.getState().logout();

    expect(useAuthStore.getState().user).toBeNull();
    expect(useTaskStore.getState().tasks).toHaveLength(0);
    expect(await authService.getSessionUser()).toBeNull();
    expect(notificationService.cancelNotification).toHaveBeenCalledWith('due-1');
  });
});
