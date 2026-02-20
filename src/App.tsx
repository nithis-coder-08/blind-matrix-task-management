import React, { useEffect } from 'react';
import { StatusBar, View } from 'react-native';
import { Provider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { store } from './store';
import { RootNavigator } from './navigation/RootNavigator';
import { loadTasksFromDb } from './store/taskSlice';
import { useNetworkSync } from './hooks/useNetworkSync';
import { openDatabase } from './services/database';
import { SyncingBadge } from './components/SyncingBadge';
import BootSplash from 'react-native-bootsplash';

function AppContent(): React.JSX.Element {
  useNetworkSync();

  useEffect(() => {
    openDatabase()
      .then(() => store.dispatch(loadTasksFromDb()))
      .catch((e) => console.warn('Failed to open DB or load tasks', e));
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: '#ffffff' }}>
      <NavigationContainer onReady={() => BootSplash.hide({ fade: true })}>
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
        <RootNavigator />
      </NavigationContainer>
      <SyncingBadge />
    </View>
  );
}

export default function App(): React.JSX.Element {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}
