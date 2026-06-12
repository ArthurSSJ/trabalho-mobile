import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function InfoCard({ titulo, descricao }) {
  return (
    <View style={styles.cartao}>
      <Text style={styles.tituloCartao}>{titulo}</Text>
      <Text style={styles.descricaoCartao}>{descricao}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  cartao: {
    backgroundColor: '#f8f9fa', // Cinza bem clarinho
    padding: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#dee2e6',
    marginVertical: 10,
  },
  tituloCartao: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  descricaoCartao: {
    fontSize: 14,
    color: '#666',
  }
});
