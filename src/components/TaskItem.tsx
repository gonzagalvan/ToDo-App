import { memo } from 'react';
import { Image, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Task } from '../types/task';
import { formatDueDate } from '../utils/validation';
import { formatLocation, mapsUrl } from '../utils/location';
import { colors } from '../theme';

interface TaskItemProps {
  task: Task;
  onDelete: (taskId: string) => void;
  onToggleComplete: (taskId: string) => void;
}

function TaskItem({ task, onDelete, onToggleComplete }: TaskItemProps) {
  const due = formatDueDate(task.dueDate);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        accessibilityRole="checkbox"
        accessibilityLabel="Marcar tarea como completada"
        accessibilityState={{ checked: task.completed }}
        onPress={() => onToggleComplete(task.id)}
        style={[styles.checkbox, task.completed && styles.checkboxChecked]}
      >
        {task.completed ? <Text style={styles.checkMark}>✓</Text> : null}
      </TouchableOpacity>

      {task.photoUri ? (
        <Image
          source={{ uri: task.photoUri }}
          style={styles.photo}
          accessibilityLabel="Foto de la tarea"
        />
      ) : null}

      <View style={styles.textContainer}>
        <Text style={[styles.title, task.completed && styles.completed]}>
          {task.title}
        </Text>

        <Text style={styles.subtitle}>
          {task.completed ? 'Completada' : 'Pendiente'}
          {due ? ` · Vence: ${due}` : ''}
        </Text>

        {task.location ? (
          <TouchableOpacity
            accessibilityRole="link"
            accessibilityLabel="Abrir ubicación en el mapa"
            onPress={() => Linking.openURL(mapsUrl(task.location!))}
          >
            <Text style={styles.link}>📍 {formatLocation(task.location)}</Text>
          </TouchableOpacity>
        ) : null}

        {task.contact ? (
          <Text style={styles.subtitle}>
            👤 {task.contact.name}
            {task.contact.phone ? ` · ${task.contact.phone}` : ''}
          </Text>
        ) : null}

        {task.calendarEventId ? (
          <Text style={styles.subtitle}>📅 En el calendario del dispositivo</Text>
        ) : null}
      </View>

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Eliminar tarea"
        onPress={() => onDelete(task.id)}
        style={styles.deleteButton}
      >
        <Text style={styles.deleteText}>Eliminar</Text>
      </TouchableOpacity>
    </View>
  );
}

// memo: los handlers vienen del store (referencias estables), así la lista
// solo vuelve a renderizar los ítems que cambian.
export default memo(TaskItem);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginVertical: 4,
    borderRadius: 8,
    backgroundColor: colors.surface,
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
  },
  checkMark: {
    color: colors.primaryText,
    fontWeight: '700',
  },
  photo: {
    width: 52,
    height: 52,
    borderRadius: 8,
    backgroundColor: colors.border,
  },
  textContainer: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 16,
    color: colors.text,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textMuted,
  },
  link: {
    fontSize: 12,
    color: colors.primary,
    textDecorationLine: 'underline',
  },
  completed: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  },
  deleteButton: {
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  deleteText: {
    color: colors.error,
    fontWeight: '600',
  },
});
