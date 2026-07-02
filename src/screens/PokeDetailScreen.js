import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  Image, 
  ActivityIndicator, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView 
} from 'react-native';

// Reutilizando o componente da Fase 1, conforme exigido nas instruções
import InfoCard from '../components/InfoCard';

export default function PokeDetailScreen({ route, navigation }) {
  // Pegamos os parâmetros passados pela tela anterior
  const { nomePokemon, idPokemon } = route.params;

  const [detalhes, setDetalhes] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  // Busca as informações completas do Pokémon específico
  const buscarDetalhes = async () => {
    try {
      setCarregando(true);
      setErro(null);
      
      const resposta = await fetch(`https://pokeapi.co/api/v2/pokemon/${nomePokemon}`);
      
      if (!resposta.ok) {
        throw new Error('Falha ao obter detalhes do Pokémon.');
      }
      
      const dados = await resposta.json();
      setDetalhes(dados);
    } catch (err) {
      console.error(err);
      setErro('Não foi possível carregar os detalhes do Pokémon.');
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    buscarDetalhes();
  }, [nomePokemon]);

  // Formata strings para primeira letra maiúscula
  const formatarTexto = (texto) => {
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Botão de Voltar customizado ou topo */}
      <TouchableOpacity 
        style={styles.botaoVoltar} 
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.textoVoltar}>❮ Voltar para a lista</Text>
      </TouchableOpacity>

      {carregando ? (
        <View style={styles.centralizado}>
          <ActivityIndicator size="large" color="#0056b3" />
          <Text style={styles.textoStatus}>Buscando dados na PokeAPI...</Text>
        </View>
      ) : erro ? (
        <View style={styles.centralizado}>
          <Text style={styles.textoErro}>{erro}</Text>
          <TouchableOpacity style={styles.botaoTentar} onPress={buscarDetalhes}>
            <Text style={styles.textoBotaoTentar}>Tentar Novamente</Text>
          </TouchableOpacity>
        </View>
      ) : detalhes ? (
        <ScrollView contentContainerStyle={styles.conteudoScroll}>
          {/* Header com Nome e ID */}
          <View style={styles.topoCard}>
            <Text style={styles.nomePokemon}>{formatarTexto(detalhes.name)}</Text>
            <Text style={styles.numeroPokemon}>#{idPokemon}</Text>
          </View>

          {/* Sprite Oficial */}
          <View style={styles.containerImagem}>
            <Image 
              source={{ uri: detalhes.sprites.other['official-artwork'].front_default || detalhes.sprites.front_default }}
              style={styles.imagemPokemon}
              resizeMode="contain"
            />
          </View>

          {/* Características Físicas */}
          <View style={styles.rowInfo}>
            <View style={styles.quadroInfo}>
              <Text style={styles.rotuloInfo}>ALTURA</Text>
              {/* O valor da API vem em decímetros, dividimos por 10 para metros */}
              <Text style={styles.valorInfo}>{(detalhes.height / 10).toFixed(1)} m</Text>
            </View>
            <View style={styles.quadroInfo}>
              <Text style={styles.rotuloInfo}>PESO</Text>
              {/* O valor vem em hectogramas, dividimos por 10 para kg */}
              <Text style={styles.valorInfo}>{(detalhes.weight / 10).toFixed(1)} kg</Text>
            </View>
          </View>

          {/* Detalhes de Tipo e Habilidade reutilizando o InfoCard da Fase 1 */}
          <View style={styles.containerCards}>
            <InfoCard 
              titulo="Tipos do Pokémon" 
              descricao={detalhes.types.map(t => formatarTexto(t.type.name)).join(', ')} 
            />

            <InfoCard 
              titulo="Habilidades Principais" 
              descricao={detalhes.abilities.map(a => formatarTexto(a.ability.name)).join(', ')} 
            />
          </View>
        </ScrollView>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  botaoVoltar: {
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  textoVoltar: {
    color: '#0056b3',
    fontWeight: 'bold',
    fontSize: 16,
  },
  centralizado: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  textoStatus: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  textoErro: {
    fontSize: 16,
    color: 'red',
    textAlign: 'center',
    marginBottom: 15,
  },
  botaoTentar: {
    backgroundColor: '#0056b3',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  textoBotaoTentar: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  conteudoScroll: {
    padding: 20,
    alignItems: 'stretch',
  },
  topoCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 15,
  },
  nomePokemon: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  numeroPokemon: {
    fontSize: 20,
    fontWeight: '600',
    color: '#666',
  },
  containerImagem: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imagemPokemon: {
    width: 200,
    height: 200,
  },
  rowInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  quadroInfo: {
    backgroundColor: '#fff',
    flex: 1,
    marginHorizontal: 5,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#eee',
  },
  rotuloInfo: {
    fontSize: 12,
    color: '#888',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  valorInfo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  containerCards: {
    marginTop: 10,
  }
});
