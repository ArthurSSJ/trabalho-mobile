import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ActivityIndicator, SafeAreaView } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Importando nossos componentes e telas
import Header from './src/components/Header';
import PokeListScreen from './src/screens/PokeListScreen';
import PokeDetailScreen from './src/screens/PokeDetailScreen';
import GameScreen from './src/screens/GameScreen';

// Criamos as instâncias dos navegadores (React Navigation v7)
const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// 1. Stack Navigator: Controla a navegação de pilha dentro da aba Pokédex
function PokeStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false // Ocultamos o header padrão do Stack pois usaremos o do Tab ou customizado
      }}
    >
      <Stack.Screen name="PokeList" component={PokeListScreen} />
      <Stack.Screen name="PokeDetail" component={PokeDetailScreen} />
    </Stack.Navigator>
  );
}

// 2. Componente Principal do App
export default function App() {
  const [carregando, setCarregando] = useState(true);

  // useEffect (Fase 1): Simula um carregamento de inicialização do sistema
  useEffect(() => {
    const timer = setTimeout(() => {
      setCarregando(false); // Libera o app após 2.5 segundos
    }, 2500);

    return () => clearTimeout(timer); // Limpeza de memória
  }, []);

  // Tela de Splash inicial personalizada (Fase 1)
  if (carregando) {
    return (
      <View style={styles.webWrapper}>
        <SafeAreaView style={[styles.splashContainer, styles.appContainer]}>
          <Header titulo="Iniciando App..." />
          <View style={styles.centralizado}>
            <ActivityIndicator size="large" color="#0056b3" />
            <Text style={styles.textoCarregando}>Carregando componentes acadêmicos...</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  // Após o splash, carregamos o Container de Navegação com Abas e Pilhas (Fase 2)
  return (
    <View style={styles.webWrapper}>
      <View style={styles.appContainer}>
        <NavigationContainer>
          <Tab.Navigator
            screenOptions={{
              tabBarActiveTintColor: '#0056b3',
              tabBarInactiveTintColor: '#666',
              tabBarLabelStyle: {
                fontSize: 14,
                fontWeight: 'bold',
                paddingBottom: 5,
              },
              tabBarStyle: {
                height: 60,
                paddingTop: 5,
              }
            }}
          >
            {/* Aba 1: Jogo 2D (Agora aparece primeiro) */}
            <Tab.Screen
              name="GameTab"
              component={GameScreen}
              options={{
                tabBarLabel: 'Jogo 2D',
                // Reutilizando o componente Header da Fase 1
                header: () => <Header titulo="Pegue os Logos!" />,
                tabBarIcon: ({ color }) => (
                  <Text style={{ color, fontSize: 20 }}>🎮</Text>npm 
                )
              }}
            />

            {/* Aba 2: Pokédex Utilitária (Agora fica à direita) */}
            <Tab.Screen
              name="PokeTab"
              component={PokeStack}
              options={{
                tabBarLabel: 'Pokédex',
                // Reutilizando o componente Header da Fase 1 como Header oficial da aba
                header: () => <Header titulo="Pokédex Utilitário" />,
                // Renderiza um caractere simples como ícone para não importar bibliotecas pesadas de terceiros
                tabBarIcon: ({ color }) => (
                  <Text style={{ color, fontSize: 20 }}>📱</Text>
                )
              }}
            />
          </Tab.Navigator>
        </NavigationContainer>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  webWrapper: {
    flex: 1,
    backgroundColor: '#eaeaea', // Cor cinza de fundo no PC
    justifyContent: 'center',
    alignItems: 'center',
  },
  appContainer: {
    flex: 1,
    width: '100%',
    maxWidth: 480, // Limita a largura ao tamanho de um celular
    backgroundColor: '#fff',
    alignSelf: 'center',
    // Sombra fina no computador
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 5,
  },
  splashContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centralizado: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoCarregando: {
    marginTop: 15,
    fontSize: 16,
    color: '#666',
  }
});
