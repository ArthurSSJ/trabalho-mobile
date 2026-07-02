import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  FlatList, 
  TextInput, 
  ActivityIndicator, 
  TouchableOpacity, 
  SafeAreaView 
} from 'react-native';

// Esta tela consome a PokeAPI e mostra uma lista de Pokémons
export default function PokeListScreen({ navigation }) {
  const [pokemons, setPokemons] = useState([]);
  const [pesquisa, setPesquisa] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  // Função para buscar os dados na PokeAPI
  const buscarPokemons = async () => {
    try {
      setCarregando(true);
      setErro(null);
      
      // Fazendo a requisição HTTP usando fetch nativo
      const resposta = await fetch('https://pokeapi.co/api/v2/pokemon?limit=100');
      
      if (!resposta.ok) {
        throw new Error('Não foi possível carregar os dados da API.');
      }
      
      const dados = await resposta.json();
      
      // Armazena a lista de pokemons no estado
      setPokemons(dados.results);
    } catch (err) {
      console.error(err);
      setErro('Erro de conexão. Verifique sua internet!');
    } finally {
      setCarregando(false);
    }
  };

  // useEffect: Executa a busca assim que a tela é montada
  useEffect(() => {
    buscarPokemons();
  }, []);

  // Filtra os pokémons localmente de acordo com a pesquisa do usuário
  const pokemonsFiltrados = pokemons.filter(pokemon => 
    pokemon.name.toLowerCase().includes(pesquisa.toLowerCase())
  );

  // Formata o nome do Pokémon para primeira letra maiúscula
  const formatarNome = (nome) => {
    return nome.charAt(0).toUpperCase() + nome.slice(1);
  };

  // Função para renderizar cada Pokémon na FlatList
  const renderItem = ({ item, index }) => {
    // A PokeAPI não traz o ID diretamente no result, mas podemos tirar da URL
    const partesUrl = item.url.split('/');
    const id = partesUrl[partesUrl.length - 2];
    
    return (
      <TouchableOpacity 
        style={styles.cartao}
        onPress={() => navigation.navigate('PokeDetail', { nomePokemon: item.name, idPokemon: id })}
      >
        <View style={styles.circuloId}>
          <Text style={styles.textoId}>#{id}</Text>
        </View>
        <Text style={styles.nomePokemon}>{formatarNome(item.name)}</Text>
        <Text style={styles.seta}>➔</Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Campo de pesquisa simples */}
      <TextInput 
        style={styles.inputBusca}
        placeholder="Pesquisar Pokémon..."
        placeholderTextColor="#999"
        value={pesquisa}
        onChangeText={setPesquisa}
      />

      {/* Controle de Estados: Carregando, Erro ou Conteúdo */}
      {carregando ? (
        <View style={styles.centralizado}>
          <ActivityIndicator size="large" color="#0056b3" />
          <Text style={styles.textoStatus}>Carregando Pokémons...</Text>
        </View>
      ) : erro ? (
        <View style={styles.centralizado}>
          <Text style={styles.textoErro}>{erro}</Text>
          <TouchableOpacity style={styles.botaoTentar} onPress={buscarPokemons}>
            <Text style={styles.textoBotaoTentar}>Tentar Novamente</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList 
          data={pokemonsFiltrados}
          keyExtractor={(item) => item.name}
          renderItem={renderItem}
          contentContainerStyle={styles.lista}
          ListEmptyComponent={
            <Text style={styles.textoSemResultado}>Nenhum Pokémon encontrado.</Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  inputBusca: {
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingVertical: 12,
    margin: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    fontSize: 16,
    color: '#333',
  },
  lista: {
    paddingHorizontal: 15,
    paddingBottom: 20,
  },
  cartao: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    // Sombra leve para destacar os cards
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  circuloId: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#0056b3',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  textoId: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  nomePokemon: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  seta: {
    fontSize: 18,
    color: '#0056b3',
    fontWeight: 'bold',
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
  textoSemResultado: {
    textAlign: 'center',
    marginTop: 20,
    color: '#888',
    fontSize: 16,
  }
});
