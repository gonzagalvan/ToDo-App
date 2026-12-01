import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTaskStore } from '../store/taskStore';
import { taskService } from '../services/taskService';
import { notificationService } from '../services/notificationService';
import { calendarService } from '../services/calendarService';
import { Task } from '../types/task';

jest.mock('../services/notificationService');
jest.mock('../services/calendarService');

const inOneHour = () => new Date(Date.now() + 60 * 60 * 1000);

const makeTask = (overrides: Partial<Task> = {}): Task => ({
  id: 't1',
  userId: 'u1',
  title: 'Comprar pan',
  completed: false,
  createdAt: new Date().toISOString(),
  dueDate: null,
  reminderAt: null,
  creationNotificationId: null,
  dueDateNotificationId: null,
  photoUri: null,
  location: null,
  contact: null,
  calendarEventId: null,
  ...overrides,
});

describe('taskStore', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
    useTaskStore.getState().reset();
  });

  it('createTask agrega la tarea al store con foto, lugar, contacto y evento, y la persiste', async () => {
    const task = await useTaskStore.getState().createTask({
      userId: 'u1',
      title: '  Entregar informe  ',
      dueDate: inOneHour(),
      photoUri: 'file:///foto.jpg',
      location: { latitude: -34.6, longitude: -58.4, address: 'Av. Mitre 123' },
      contact: { id: 'c1', name: 'Ana', phone: '1155550000' },
      addToCalendar: true,
    });

    expect(task.title).toBe('Entregar informe');
    expect(task.calendarEventId).toBe('event-1');
    expect(calendarService.createTaskEvent).toHaveBeenCalledTimes(1);

    // Está en el store...
    expect(useTaskStore.getState().tasks).toHaveLength(1);
    expect(useTaskStore.getState().tasks[0].photoUri).toBe('file:///foto.jpg');

    // ...y en el almacenamiento.
    const saved = await taskService.getTasks('u1');
    expect(saved[0].contact?.name).toBe('Ana');
    expect(saved[0].location?.address).toBe('Av. Mitre 123');
  });

  it('createTask no crea evento de calendario si no se pidió', async () => {
    await useTaskStore.getState().createTask({
      userId: 'u1',
      title: 'Sin calendario',
      dueDate: inOneHour(),
      photoUri: null,
      location: null,
      contact: null,
      addToCalendar: false,
    });

    expect(calendarService.createTaskEvent).not.toHaveBeenCalled();
  });

  it('updateTask modifica la tarea en el store y en el almacenamiento', async () => {
    await taskService.addTask(makeTask());
    await useTaskStore.getState().loadTasks('u1');

    await useTaskStore.getState().updateTask('t1', { photoUri: 'file:///nueva.jpg' });

    expect(useTaskStore.getState().tasks[0].photoUri).toBe('file:///nueva.jpg');
    expect((await taskService.getTasks('u1'))[0].photoUri).toBe('file:///nueva.jpg');
  });

  it('toggleCompleted marca como completada y cancela el aviso de vencimiento', async () => {
    await taskService.addTask(makeTask({ dueDateNotificationId: 'due-1' }));
    await useTaskStore.getState().loadTasks('u1');

    await useTaskStore.getState().toggleCompleted('t1');

    const [task] = useTaskStore.getState().tasks;
    expect(task.completed).toBe(true);
    expect(task.dueDateNotificationId).toBeNull();
    expect(notificationService.cancelNotification).toHaveBeenCalledWith('due-1');
  });

  it('removeTask elimina la tarea y cancela notificaciones y evento de calendario', async () => {
    await taskService.addTask(
      makeTask({
        creationNotificationId: 'now-1',
        dueDateNotificationId: 'due-1',
        calendarEventId: 'event-9',
      }),
    );
    await useTaskStore.getState().loadTasks('u1');

    await useTaskStore.getState().removeTask('t1');

    expect(useTaskStore.getState().tasks).toHaveLength(0);
    expect(await taskService.getTasks('u1')).toHaveLength(0);
    expect(notificationService.cancelNotification).toHaveBeenCalledWith('now-1');
    expect(notificationService.cancelNotification).toHaveBeenCalledWith('due-1');
    expect(calendarService.deleteEvent).toHaveBeenCalledWith('event-9');
  });

  it('loadTasks completa los campos nuevos de tareas guardadas en el Parcial 1', async () => {
    const oldTask = {
      id: 'old',
      userId: 'u1',
      title: 'Tarea vieja',
      completed: false,
      createdAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem('@todo/tasks', JSON.stringify([oldTask]));

    await useTaskStore.getState().loadTasks('u1');

    const [task] = useTaskStore.getState().tasks;
    expect(task.photoUri).toBeNull();
    expect(task.location).toBeNull();
    expect(task.contact).toBeNull();
    expect(task.calendarEventId).toBeNull();
  });

  it('loadTasks reprograma el aviso de una tarea futura que quedó sin notificación', async () => {
    await taskService.addTask(
      makeTask({ dueDate: inOneHour().toISOString(), dueDateNotificationId: null }),
    );

    await useTaskStore.getState().loadTasks('u1');

    expect(notificationService.scheduleNotificationAtDate).toHaveBeenCalledTimes(1);
    expect(useTaskStore.getState().tasks[0].dueDateNotificationId).toBe('notif-due');
  });

  it('createTask guarda una ubicación y un contacto cargados a mano (fallbacks) y usa la dirección en el evento', async () => {
    const task = await useTaskStore.getState().createTask({
      userId: 'u1',
      title: 'Retirar paquete',
      dueDate: inOneHour(),
      photoUri: null,
      location: { latitude: null, longitude: null, address: 'Calle Falsa 123' },
      contact: { id: 'manual-1', name: 'Marta', phone: null },
      addToCalendar: true,
    });

    expect(task.location?.latitude).toBeNull();
    expect((await taskService.getTasks('u1'))[0].contact?.name).toBe('Marta');
    expect(calendarService.createTaskEvent).toHaveBeenCalledWith(
      expect.objectContaining({ location: 'Calle Falsa 123' }),
    );
  });
});
