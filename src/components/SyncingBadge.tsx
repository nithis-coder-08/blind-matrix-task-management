import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useAppSelector } from '../hooks/useAppSelector';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';

export function SyncingBadge(): React.JSX.Element | null {
  const isSyncing = useAppSelector((s) => s.tasks.isSyncing);

  if (!isSyncing) return null;

  return (
    <View style={styles.wrapper} pointerEvents="none">
      <View style={styles.badge}>
        <ActivityIndicator size="small" color={colors.surface} />
        <Text style={styles.text}>Syncing...</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    bottom: spacing.xxl,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.text,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.full,
    gap: spacing.sm,
  },
  text: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.surface,
  },
});
