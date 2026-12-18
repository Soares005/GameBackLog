import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../features/home/screens/HomeScreen';
import DiscoverScreen from '../features/discover/screens/DiscoverScreen';
import LibraryScreen from '../features/library/screens/LibraryScreen';
import GameDetailsScreen from '../features/games/screens/GameDetailsScreen';
import ManageLibraryEntryScreen from '../features/library/screens/ManageLibraryEntryScreen';
import { Colors } from '../theme/colors';
import { Typography } from '../theme/typography';
import type { RootStackParamList } from './types';

const Stack = createStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: Colors.background,
            borderBottomWidth: 1,
            borderBottomColor: Colors.border,
            elevation: 0,
            shadowOpacity: 0,
          },
          headerTintColor: Colors.accent,
          headerTitleStyle: { ...Typography.navigationTitle, color: Colors.text },
          headerBackTitle: 'Voltar',
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'GameBacklog' }} />
        <Stack.Screen name="Discover" component={DiscoverScreen} options={{ title: 'Explorar' }} />
        <Stack.Screen name="Library" component={LibraryScreen} options={{ title: 'Minha biblioteca' }} />
        <Stack.Screen name="GameDetails" component={GameDetailsScreen} options={{ title: 'Detalhes' }} />
        <Stack.Screen
          name="ManageLibraryEntry"
          component={ManageLibraryEntryScreen}
          options={{ title: 'Gerir entrada' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
