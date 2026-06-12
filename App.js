import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, SafeAreaView, ActivityIndicator } from 'react-native';

// Importando nossos componentes personalizados (Fase 1)
import Header from './src/components/Header';
import Button from './src/components/Button';
import InfoCard from './src/components/InfoCard';

export default function App() {
  // useState: Gerenciando estados locais da nossa aplicação
  const [contador, setContador] = useState(0);
  const [carregando, setCarregando] = useState(true);

  // useEffect: Simulando um carregamento inicial (ciclo de vida)
  useEffect(() => {
    // Esse código roda assim que o App é montado na tela
    console.log("App iniciou!");
    
    const timer = setTimeout(() => {
      setCarregando(false); // Depois de 2.5s, tira o estado de carregando
    }, 2500);

    // Limpeza do timer caso o componente seja desmontado
    return () => clearTimeout(timer);
  }, []); // [] significa que roda só uma vez na inicialização

  const aumentarContador = () => {
    setContador(contador + 1);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header titulo="Pokédex Utilitário" />
      
      <View style={styles.conteudo}>
        {carregando ? (
          <View style={styles.centralizado}>
            <ActivityIndicator size="large" color="#0056b3" />
            <Text style={styles.textoCarregando}>Carregando sistema...</Text>
          </View>
        ) : (
          <View style={styles.containerCartoes}>
            <InfoCard 
              titulo="Bem-vindo à Fase 1!" 
              descricao="Aqui estamos mostrando UI (Flexbox), Componentização (Header, Button, InfoCard) e Estado (useState, useEffect)." 
            />
            
            <InfoCard 
              titulo="Contador de Interações" 
              descricao={`Você clicou no botão abaixo ${contador} vezes.`} 
            />

            <Button titulo="Clique aqui para testar o estado" onPress={aumentarContador} />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

// Estilização usando Flexbox, obrigatório na Fase 1
const styles = StyleSheet.create({
  container: {
    flex: 1, // Ocupa a tela toda
    backgroundColor: '#fff',
  },
  conteudo: {
    flex: 1, // Ocupa o restante da tela abaixo do header
    padding: 20,
    justifyContent: 'center', // Alinha conteúdo ao centro verticalmente se houver espaço
  },
  centralizado: {
    alignItems: 'center', // Centraliza itens horizontalmente
    justifyContent: 'center',
  },
  textoCarregando: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  containerCartoes: {
    flex: 1,
    justifyContent: 'flex-start', // Começa os cartões de cima para baixo
  }
});
