import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function Header({ titulo }) {
  return (
    <View style={styles.container}>
      <Text style={styles.texto}>{titulo}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#0056b3', // Cor azul simples
    paddingTop: 40, // Para descer um pouco do topo do celular
    paddingBottom: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texto: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  }
});
