import { fireEvent, render, screen } from '@testing-library/react-native';
import TaskItem from '../components/TaskItem';
import { Task } from '../types/task';

const baseTask: Task = {
  id: '1',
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
};

describe('TaskItem', () => {
  it('renderiza el título y el estado pendiente', async () => {
    await render(
      <TaskItem task={baseTask} onDelete={jest.fn()} onToggleComplete={jest.fn()} />,
    );

    expect(screen.getByText('Comprar pan')).toBeTruthy();
    expect(screen.getByText(/Pendiente/)).toBeTruthy();
  });

  it('muestra "Completada" si la tarea está completa', async () => {
    await render(
      <TaskItem
        task={{ ...baseTask, completed: true }}
        onDelete={jest.fn()}
        onToggleComplete={jest.fn()}
      />,
    );

    expect(screen.getByText(/Completada/)).toBeTruthy();
  });

  it('llama a onDelete con el id al tocar "Eliminar"', async () => {
    const onDelete = jest.fn();
    await render(
      <TaskItem task={baseTask} onDelete={onDelete} onToggleComplete={jest.fn()} />,
    );

    await fireEvent.press(screen.getByLabelText('Eliminar tarea'));

    expect(onDelete).toHaveBeenCalledWith('1');
  });

  it('llama a onToggleComplete con el id al tocar el checkbox', async () => {
    const onToggle = jest.fn();
    await render(
      <TaskItem task={baseTask} onDelete={jest.fn()} onToggleComplete={onToggle} />,
    );

    await fireEvent.press(screen.getByLabelText('Marcar tarea como completada'));

    expect(onToggle).toHaveBeenCalledWith('1');
  });

  it('muestra la foto, el lugar, el contacto y el calendario cuando la tarea los tiene', async () => {
    await render(
      <TaskItem
        task={{
          ...baseTask,
          photoUri: 'file:///foto.jpg',
          location: { latitude: -34.6, longitude: -58.4, address: 'Av. Mitre 123' },
          contact: { id: 'c1', name: 'Ana', phone: '1155550000' },
          calendarEventId: 'event-1',
        }}
        onDelete={jest.fn()}
        onToggleComplete={jest.fn()}
      />,
    );

    expect(screen.getByLabelText('Foto de la tarea')).toBeTruthy();
    expect(screen.getByText(/Av\. Mitre 123/)).toBeTruthy();
    expect(screen.getByText(/Ana/)).toBeTruthy();
    expect(screen.getByText(/En el calendario/)).toBeTruthy();
  });

  it('no muestra foto ni lugar si la tarea no los tiene', async () => {
    await render(
      <TaskItem task={baseTask} onDelete={jest.fn()} onToggleComplete={jest.fn()} />,
    );

    expect(screen.queryByLabelText('Foto de la tarea')).toBeNull();
    expect(screen.queryByLabelText('Abrir ubicación en el mapa')).toBeNull();
  });

  it('muestra una ubicación ingresada a mano y permite abrirla en el mapa', async () => {
    await render(
      <TaskItem
        task={{
          ...baseTask,
          location: { latitude: null, longitude: null, address: 'Calle Falsa 123' },
        }}
        onDelete={jest.fn()}
        onToggleComplete={jest.fn()}
      />,
    );

    expect(screen.getByText(/Calle Falsa 123/)).toBeTruthy();
    expect(screen.getByLabelText('Abrir ubicación en el mapa')).toBeTruthy();
  });
});