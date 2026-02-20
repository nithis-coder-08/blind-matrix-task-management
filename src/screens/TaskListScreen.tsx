import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,

  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { updateTask, deleteTask, addTask, requestSync } from '../store/taskSlice';
import { TaskItem } from '../components/TaskItem';
import { TaskDrawer } from '../components/TaskDrawer';
import type { Task } from '../types/task';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

type TaskListScreenNavProp = NativeStackNavigationProp<RootStackParamList, 'TaskList'>;

interface TaskListScreenProps {
  _navigation?: TaskListScreenNavProp;
}

export function TaskListScreen({ _navigation }: TaskListScreenProps): React.JSX.Element {
  const dispatch = useAppDispatch();
  const { items, loading, error } = useAppSelector((s) => s.tasks);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const handleToggleStatus = useCallback(
    (id: string) => {
      const task = items.find((t) => t.id === id);
      if (!task) return;
      const newStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
      dispatch(updateTask({ id, updates: { status: newStatus } }));
      dispatch(requestSync());
    },
    [dispatch, items]
  );

  const handleEdit = useCallback((task: Task) => {
    setEditingTask(task);
    setDrawerVisible(true);
  }, []);

  const handleDelete = useCallback(
    (task: Task) => {
      Alert.alert(
        'Confirm Delete',
        `Are you sure you want to delete "${task.title}"?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: () => dispatch(deleteTask(task.id)) },
        ]
      );
    },
    [dispatch]
  );

  const handleAdd = useCallback(() => {
    setEditingTask(null);
    setDrawerVisible(true);
  }, []);

  const handleDrawerClose = useCallback(() => {
    setDrawerVisible(false);
    setEditingTask(null);
  }, []);

  const handleDrawerSubmit = useCallback(
    (title: string, description: string) => {
      if (editingTask) {
        dispatch(updateTask({ id: editingTask.id, updates: { title, description } }));
      } else {
        dispatch(addTask({ title, description }));
      }
      dispatch(requestSync());
      setDrawerVisible(false);
      setEditingTask(null);
    },
    [dispatch, editingTask]
  );

  const renderItem = useCallback(
    ({ item }: { item: Task }) => (
      <TaskItem
        task={item}
        onToggleStatus={handleToggleStatus}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    ),
    [handleToggleStatus, handleEdit, handleDelete]
  );

  const keyExtractor = useCallback((item: Task) => item.id, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Loading tasks...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorTitle}>Something went wrong</Text>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  const completedCount = items.filter((t) => t.status === 'Completed').length;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Tasks</Text>
            <Text style={styles.subtitle}>
              {items.length === 0
                ? 'No tasks'
                : `${completedCount} of ${items.length} completed`}
            </Text>
          </View>
        </View>
        {items.length === 0 ? (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Text style={styles.emptyIconText}>✓</Text>
            </View>
            <Text style={styles.emptyTitle}>No tasks yet</Text>
            <Text style={styles.emptyText}>
              Tap the + button below to create your first task.
            </Text>
          </View>
        ) : (
          <FlatList
            data={items}
            renderItem={renderItem}
            keyExtractor={keyExtractor}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
        <TouchableOpacity
          style={styles.fab}
          onPress={handleAdd}
          activeOpacity={0.9}
        >
          <Text style={styles.fabIcon}>+</Text>
        </TouchableOpacity>
        <TaskDrawer
          visible={drawerVisible}
          task={editingTask}
          onClose={handleDrawerClose}
          onSubmit={handleDrawerSubmit}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: spacing.xxl,
  },
  loadingText: {
    marginTop: spacing.lg,
    fontSize: 16,
    color: colors.textSecondary,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  errorText: {
    fontSize: 15,
    color: colors.danger,
    textAlign: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    paddingBottom: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  fab: {
    position: 'absolute',
    bottom: spacing.xxl,
    right: spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  fabIcon: {
    fontSize: 28,
    fontWeight: '300',
    color: colors.surface,
    lineHeight: 32,
  },
  listContent: {
    paddingVertical: spacing.lg,
    paddingBottom: spacing.section + 72,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xxl,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  emptyIconText: {
    fontSize: 32,
    color: colors.textMuted,
    fontWeight: '300',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  emptyText: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});
