import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { addTask, updateTask, requestSync } from '../store/taskSlice';
import { TaskForm } from '../components/TaskForm';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

type AddEditTaskScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'AddEditTask'>;
  route: RouteProp<RootStackParamList, 'AddEditTask'>;
};

export function AddEditTaskScreen({
  navigation,
  route,
}: AddEditTaskScreenProps): React.JSX.Element {
  const dispatch = useAppDispatch();
  const task = route.params?.task;
  const isEdit = Boolean(task?.id);

  const handleSubmit = useCallback(
    (title: string, description: string) => {
      if (isEdit && task) {
        dispatch(updateTask({ id: task.id, updates: { title, description } }));
      } else {
        dispatch(addTask({ title, description }));
      }
      dispatch(requestSync());
      navigation.goBack();
    },
    [dispatch, isEdit, task, navigation]
  );

  const handleCancel = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={handleCancel}
            style={styles.backBtn}
            activeOpacity={0.7}
          >
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {isEdit ? 'Edit task' : 'New task'}
          </Text>
          <View style={styles.backBtn} />
        </View>
        <TaskForm
          initialTask={task ?? null}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          submitLabel={isEdit ? 'Save changes' : 'Add task'}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    paddingBottom: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingTop: spacing.xxl,
  },
  backBtn: {
    minWidth: 64,
  },
  backText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.primary,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.text,
  },
});
