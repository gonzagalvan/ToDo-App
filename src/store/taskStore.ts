import { create } from 'zustand';
import { Task, TaskContact, TaskLocation } from '../types/task';
import { taskService } from '../services/taskService';
import { notificationService } from '../services/notificationService';
import { calendarService } from '../services/calendarService';
import { formatLocation } from '../utils/location';

export type TaskChanges = Partial<Omit<Task, 'id' | 'userId'>>;

export interface NewTaskInput {
    userId: string;
    title: string;
    dueDate: Date | null;
    photoUri: string | null;
    location: TaskLocation | null;
    contact: TaskContact | null;
    addToCalendar: boolean;
}

interface TaskState {
    tasks: Task[];
    error: string | null;
    loadTasks: (userId: string) => Promise<void>;
    createTask: (input: NewTaskInput) => Promise<Task>;
    updateTask: (taskId: string, changes: TaskChanges) => Promise<void>;
    removeTask: (taskId: string) => Promise<void>;
    toggleCompleted: (taskId: string) => Promise<void>;
    /** Cancela los recordatorios pendientes (se usa al cerrar sesión). */
    cancelAllReminders: () => Promise<void>;
    reset: () => void;
}

function isFuture(iso: string | null): iso is string {
    return iso !== null && new Date(iso).getTime() > Date.now();
}

function scheduleDueReminder(task: Pick<Task, 'title' | 'dueDate'>): Promise<string | null> {
    return notificationService.scheduleNotificationAtDate(
        'Tarea pendiente',
        `Vence ahora: ${task.title}`,
        new Date(task.dueDate as string),
    );
}

export const useTaskStore = create<TaskState>((set, get) => ({
    tasks: [],
    error: null,

    loadTasks: async userId => {
        try {
            const saved = await taskService.getTasks(userId);
            set({ tasks: saved, error: null });

            // Reprograma los recordatorios futuros que quedaron sin notificación
            // (por ejemplo, tras cerrar sesión y volver a entrar).
            const restored = await Promise.all(
                saved.map(async task => {
                    const needsReminder =
                        !task.completed &&
                        task.dueDateNotificationId === null &&
                        isFuture(task.dueDate);

                    if (!needsReminder) return task;

                    const id = await scheduleDueReminder(task);
                    if (id === null) return task;

                    await taskService.updateTask(task.id, task.userId, {
                        dueDateNotificationId: id,
                    });
                    return { ...task, dueDateNotificationId: id };
                }),
            );

            set({ tasks: restored });
        } catch {
            set({ error: 'No se pudieron cargar las tareas.' });
        }
    },

    createTask: async input => {
        const title = input.title.trim();

        const creationNotificationId = await notificationService.notifyNow(
            'Tarea creada',
            `Tarea guardada: ${title}`,
        );

        const dueDateNotificationId = input.dueDate
            ? await notificationService.scheduleNotificationAtDate(
                  'Tarea pendiente',
                  `Vence ahora: ${title}`,
                  input.dueDate,
              )
            : null;

        let calendarEventId: string | null = null;
        if (input.addToCalendar && input.dueDate) {
            const result = await calendarService.createTaskEvent({
                title,
                startDate: input.dueDate,
                notes: input.contact ? `Responsable: ${input.contact.name}` : null,
                location: input.location ? formatLocation(input.location) : null,
            });

            if (result.status === 'ok') calendarEventId = result.data;
        }

        const task: Task = {
            id: Date.now().toString(),
            userId: input.userId,
            title,
            completed: false,
            createdAt: new Date().toISOString(),
            dueDate: input.dueDate ? input.dueDate.toISOString() : null,
            reminderAt: creationNotificationId ? new Date().toISOString() : null,
            creationNotificationId,
            dueDateNotificationId,
            photoUri: input.photoUri,
            location: input.location,
            contact: input.contact,
            calendarEventId,
        };

        await taskService.addTask(task);
        set(state => ({ tasks: [...state.tasks, task], error: null }));

        return task;
    },

    updateTask: async (taskId, changes) => {
        const task = get().tasks.find(t => t.id === taskId);
        if (!task) return;

        try {
            await taskService.updateTask(taskId, task.userId, changes);
            set(state => ({
                tasks: state.tasks.map(t => (t.id === taskId ? { ...t, ...changes } : t)),
                error: null,
            }));
        } catch {
            set({ error: 'No se pudo actualizar la tarea.' });
        }
    },

    removeTask: async taskId => {
        const task = get().tasks.find(t => t.id === taskId);
        if (!task) return;

        try {
            await taskService.deleteTask(taskId, task.userId);
            set(state => ({
                tasks: state.tasks.filter(t => t.id !== taskId),
                error: null,
            }));

            await notificationService.cancelNotification(task.creationNotificationId);
            await notificationService.cancelNotification(task.dueDateNotificationId);
            await calendarService.deleteEvent(task.calendarEventId);
        } catch {
            set({ error: 'No se pudo eliminar la tarea.' });
        }
    },

    toggleCompleted: async taskId => {
        const task = get().tasks.find(t => t.id === taskId);
        if (!task) return;

        try {
            const completed = !task.completed;
            const changes: TaskChanges = { completed };

            if (completed) {
                // Completada: el aviso de vencimiento ya no tiene sentido.
                await notificationService.cancelNotification(task.dueDateNotificationId);
                changes.dueDateNotificationId = null;
            } else if (isFuture(task.dueDate)) {
                // Reabierta con fecha futura: se vuelve a programar el aviso.
                changes.dueDateNotificationId = await scheduleDueReminder(task);
            }

            await get().updateTask(taskId, changes);
        } catch {
            set({ error: 'No se pudo actualizar la tarea.' });
        }
    },

    cancelAllReminders: async () => {
        const pending = get().tasks.filter(t => t.dueDateNotificationId !== null);

        await Promise.all(
            pending.map(async task => {
                await notificationService.cancelNotification(task.dueDateNotificationId);
                await taskService.updateTask(task.id, task.userId, {
                    dueDateNotificationId: null,
                });
            }),
        );
    },

    reset: () => set({ tasks: [], error: null }),
}));
