import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';

interface Props {
  isSearching: boolean;
}

export function EmptyState({ isSearching }: Props) {
  return (
    <View style={styles.container}>
      <Icon
        name={isSearching ? 'search' : 'file-text'}
        size={48}
        color="#252c3a"
        style={styles.icon}
      />
      <Text style={styles.title}>
        {isSearching ? 'No results' : 'No notes yet'}
      </Text>
      <Text style={styles.subtitle}>
        {isSearching
          ? 'Try a different search term'
          : 'Tap + to create your first note'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 80,
  },
  icon: { marginBottom: 16 },
  title: {
    color: '#4a5268',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 6,
  },
  subtitle: {
    color: '#353d52',
    fontSize: 14,
    textAlign: 'center',
  },
});
