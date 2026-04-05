import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NotesListScreen } from '../screens/NotesListScreen';
import { NoteEditorScreen } from '../screens/NoteEditorScreen';
import { NoteViewerScreen } from '../screens/NoteViewerScreen';
import type { RootStackParamList } from '../types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function Navigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="NotesList"
        screenOptions={{
          headerStyle: { backgroundColor: '#0f1117' },
          headerTintColor: '#e0e4f0',
          headerTitleStyle: { fontWeight: '700', fontSize: 16 },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: '#0f1117' },
          animation: 'slide_from_right',
        }}>
        <Stack.Screen
          name="NotesList"
          component={NotesListScreen}
          options={{ title: 'DevNotes', headerLargeTitle: false }}
        />
        <Stack.Screen
          name="NoteEditor"
          component={NoteEditorScreen}
          options={{ title: 'Edit', presentation: 'card' }}
        />
        <Stack.Screen
          name="NoteViewer"
          component={NoteViewerScreen}
          options={{ title: 'Note', presentation: 'card' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
