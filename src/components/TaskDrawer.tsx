import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  useWindowDimensions,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { TaskForm } from './TaskForm';
import type { Task } from '../types/task';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';

function getDrawerHeight(width: number, height: number): number {
  const isLandscape = width > height;
  if (isLandscape) {
    return Math.floor(height * 0.92);
  }
  return Math.min(Math.floor(height * 0.7), 520);
}

interface TaskDrawerProps {
  visible: boolean;
  task: Task | null;
  onClose: () => void;
  onSubmit: (title: string, description: string) => void;
}

export function TaskDrawer({
  visible,
  task,
  onClose,
  onSubmit,
}: TaskDrawerProps): React.JSX.Element {
  const { width, height } = useWindowDimensions();
  const drawerHeight = getDrawerHeight(width, height);
  const slideAnim = useRef(new Animated.Value(600)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  const isEdit = Boolean(task?.id);

  useEffect(() => {
    if (!visible) {
      slideAnim.setValue(drawerHeight);
    }
  }, [visible, drawerHeight, slideAnim]);

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 65,
          friction: 11,
        }),
        Animated.timing(backdropAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: drawerHeight,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, drawerHeight, slideAnim, backdropAnim]);

  const backdropOpacity = backdropAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.5],
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.modal}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableWithoutFeedback onPress={onClose}>
          <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]} />
        </TouchableWithoutFeedback>
        <Animated.View
          style={[
            styles.drawer,
            {
              height: drawerHeight,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.handle} />
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
              <Text style={styles.closeText}>Close</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>
              {isEdit ? 'Edit task' : 'New task'}
            </Text>
            <View style={styles.closeBtn} />
          </View>
          <TaskForm
            initialTask={task}
            onSubmit={onSubmit}
            onCancel={onClose}
            submitLabel={isEdit ? 'Save changes' : 'Add task'}
          />
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modal: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
  },
  drawer: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    overflow: 'hidden',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginTop: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  closeBtn: {
    minWidth: 56,
  },
  closeText: {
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
