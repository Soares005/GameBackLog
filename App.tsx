import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { LibraryProvider } from './src/features/library/context/LibraryContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <LibraryProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <AppNavigator />
      </GestureHandlerRootView>
      <StatusBar style="light" />
    </LibraryProvider>
  );
}
