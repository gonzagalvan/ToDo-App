import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task } from '../types/task';

const TASKS_KEY = '@todo/tasks';

/** Campos agregados después del Parcial 1: las tareas viejas no los tienen. */
const TASK_DEFAULTS = {
    dueDate: null,
    reminderAt: null,
    creationNotificationId: null,
    dueDateNotificationId: null,
    photoUri: null,
    location: null,
    contact: null,
    calendarEventId: null,
} as const;

function normalizeTask(raw: Task): Task {
    return { ...TASK_DEFAULTS, ...raw };
}

async function readAll(): Promise<Task[]> {
    const data = await AsyncStorage.getItem(TASKS_KEY);

    if (!data) {
        return [];
    }

    return (JSON.parse(data) as Task[]).map(normalizeTask);
}

async function writeAll(tasks: Task[]): Promise<void> {
    await AsyncStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

async function getTasks(userId: string): Promise<Task[]> {
    const tasks = await readAll();

    return tasks.filter(task => task.userId === userId);
}

async function addTask(task: Task): Promise<void> {
    const tasks = await readAll();

    await writeAll([...tasks, task]);
}

async function updateTask(
    taskId: string,
    userId: string,
    changes: Partial<Omit<Task, 'id' | 'userId'>>,
): Promise<void> {
    const tasks = await readAll();

    await writeAll(
        tasks.map(task =>
            task.id === taskId && task.userId === userId
                ? { ...task, ...changes }
                : task,
        ),
    );
}

async function deleteTask(taskId: string, userId: string): Promise<void> {
    const tasks = await readAll();

    await writeAll(
        tasks.filter(task => !(task.id === taskId && task.userId === userId)),
    );
}

export const taskService = {
    getTasks,
    addTask,
    updateTask,
    deleteTask,
};
