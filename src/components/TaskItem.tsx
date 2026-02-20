import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Pressable } from 'react-native';
import type { Task } from '../types/task';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';

interface TaskItemProps {
  task: Task;
  onToggleStatus: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskItem({ task, onToggleStatus, onEdit, onDelete }: TaskItemProps): React.JSX.Element {
  const isCompleted = task.status === 'Completed';

  return (
    <View style={styles.card}>
      <Pressable
        style={({ pressed }) => [styles.mainRow, pressed && styles.mainRowPressed]}
        onPress={() => onToggleStatus(task.id)}
        android_ripple={null}
      >
        <TouchableOpacity
          style={[styles.checkbox, isCompleted && styles.checkboxCompleted]}
          onPress={() => onToggleStatus(task.id)}
          activeOpacity={0.7}
        >
          {isCompleted ? (
            <Text style={styles.checkmark}>✓</Text>
          ) : null}
        </TouchableOpacity>
        <View style={styles.content}>
          <Text
            style={[styles.title, isCompleted && styles.titleCompleted]}
            numberOfLines={1}
          >
            {task.title}
          </Text>
          {task.description ? (
            <Text style={styles.description} numberOfLines={2}>
              {task.description}
            </Text>
          ) : null}
          <View style={styles.meta}>
            <View style={[styles.statusPill, isCompleted ? styles.statusPillDone : styles.statusPillPending]}>
              <Text style={[styles.statusText, isCompleted ? styles.statusTextDone : styles.statusTextPending]}>
                {task.status}
              </Text>
            </View>
            <Text style={styles.date}>
              {formatRelativeTime(task.lastUpdated)}
            </Text>
            {!task.isSynced ? (
              <View style={styles.syncBadge}>
                <Text style={styles.syncBadgeText}>Pending sync</Text>
              </View>
            ) : null}
          </View>
        </View>
      </Pressable>
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => onEdit(task)}
          activeOpacity={0.7}
        >
          <Text style={styles.actionText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, styles.actionBtnDanger]}
          onPress={() => onDelete(task)}
          activeOpacity={0.7}
        >
          <Text style={styles.actionTextDanger}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function formatRelativeTime(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return d.toLocaleDateString();
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.sm,
    padding: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  mainRowPressed: {
    opacity: 0.96,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.checkboxEmpty,
    marginRight: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxCompleted: {
    backgroundColor: colors.checkboxDone,
    borderColor: colors.checkboxDone,
  },
  checkmark: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: '700',
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
    letterSpacing: 0.2,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  },
  description: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    lineHeight: 20,
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  statusPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  statusPillPending: {
    backgroundColor: colors.pendingSyncBg,
  },
  statusPillDone: {
    backgroundColor: colors.successMuted,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  statusTextPending: {
    color: colors.pendingSync,
  },
  statusTextDone: {
    color: colors.success,
  },
  date: {
    fontSize: 12,
    color: colors.textMuted,
  },
  syncBadge: {
    backgroundColor: colors.pendingSyncBg,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  syncBadgeText: {
    fontSize: 11,
    color: colors.pendingSync,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  actionBtn: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.background,
    borderRadius: radius.md,
  },
  actionBtnDanger: {
    backgroundColor: colors.dangerMuted,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  actionTextDanger: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.danger,
  },
});
