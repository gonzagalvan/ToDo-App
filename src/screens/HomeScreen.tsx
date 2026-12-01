import { useCallback, useEffect } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuthStore } from '../store/authStore';
import { useTaskStore } from '../store/taskStore';
import { Task } from '../types/task';
import { RootStackParamList } from '../types/navigation';
import TaskItem from '../components/TaskItem';
import AppButton from '../components/AppButton';
import { colors } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  // La pantalla solo lee y modifica el estado a través de los stores.
  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);

  const tasks = useTaskStore(state => state.tasks);
  const error = useTaskStore(state => state.error);
  const loadTasks = useTaskStore(state => state.loadTasks);
  const removeTask = useTaskStore(state => state.removeTask);
  const toggleCompleted = useTaskStore(state => state.toggleCompleted);

  const userId = user?.id;

  useEffect(() => {
    if (userId) loadTasks(userId);
  }, [userId, loadTasks]);

  const renderItem = useCallback(
    ({ item }: { item: Task }) => (
      <TaskItem
        task={item}
        onDelete={removeTask}
        onToggleComplete={toggleCompleted}
      />
    ),
    [removeTask, toggleCompleted],
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>¡Bienvenido a ToDo App!</Text>
      <Text style={styles.greeting}>Hola, {user?.username ?? 'usuario'}</Text>

      <AppButton
        title="Nueva tarea"
        onPress={() => navigation.navigate('CreateTask')}
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        style={styles.list}
        data={tasks}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Todavía no tenés tareas. ¡Creá la primera!
          </Text>
        }
      />

      <AppButton title="Cerrar sesión" variant="outline" onPress={logout} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    paddingTop: 32,
    gap: 16,
    backgroundColor: colors.background,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  greeting: {
    fontSize: 16,
    color: colors.textMuted,
  },
  list: {
    flex: 1,
    width: '100%',
  },
  empty: {
    textAlign: 'center',
    marginTop: 24,
    color: colors.textMuted,
  },
  error: {
    color: colors.error,
  },
});
