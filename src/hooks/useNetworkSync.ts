import { useEffect, useRef, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { sync } from '../services/sync';
import { useAppDispatch } from './useAppDispatch';
import { useAppSelector } from './useAppSelector';
import { loadTasksFromDb, setSyncing, clearSyncRequest } from '../store/taskSlice';

function isOnline(state: { isConnected?: boolean | null; isInternetReachable?: boolean | null }): boolean {
  const connected = state.isConnected ?? false;
  if (!connected) return false;
  if (state.isInternetReachable === false) return false;
  return true;
}

export function useNetworkSync(): void {
  const dispatch = useAppDispatch();
  const syncRequested = useAppSelector((s) => s.tasks.syncRequested);
  const wasOnlineRef = useRef<boolean | null>(null);
  const [online, setOnline] = useState<boolean>(false);

  useEffect(() => {
    function runSyncAndRefresh(): void {
      dispatch(setSyncing(true));
      sync()
        .then(() => dispatch(loadTasksFromDb()))
        .catch((e) => console.warn('Sync failed', e))
        .finally(() => {
          dispatch(setSyncing(false));
          dispatch(clearSyncRequest());
        });
    }

    NetInfo.fetch().then((state) => {
      const ok = isOnline(state);
      wasOnlineRef.current = ok;
      setOnline(ok);
      if (ok) runSyncAndRefresh();
    });

    const unsubscribe = NetInfo.addEventListener((state) => {
      const ok = isOnline(state);
      const previouslyOnline = wasOnlineRef.current;
      wasOnlineRef.current = ok;
      setOnline(ok);
      if (ok && previouslyOnline === false) runSyncAndRefresh();
    });

    return () => unsubscribe();
  }, [dispatch]);

  useEffect(() => {
    if (syncRequested <= 0 || !online) return;
    dispatch(setSyncing(true));
    sync()
      .then(() => dispatch(loadTasksFromDb()))
      .catch((e) => console.warn('Sync failed', e))
      .finally(() => {
        dispatch(setSyncing(false));
        dispatch(clearSyncRequest());
      });
  }, [syncRequested, online, dispatch]);
}
