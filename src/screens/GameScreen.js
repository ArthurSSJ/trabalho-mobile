import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  Dimensions, 
  SafeAreaView,
  PanResponder
} from 'react-native';

// Obtemos a largura da tela do dispositivo para ajustar o layout do jogo
const { width: LARGURA_DISPOSITIVO } = Dimensions.get('window');

// Definições físicas fixas do jogo (limitado a 480px para telas grandes/PC)
const LARGURA_JOGO = LARGURA_DISPOSITIVO > 480 ? 480 : LARGURA_DISPOSITIVO;
const ALTURA_JOGO = 400; // Altura fixa da nossa área de movimentação
const LARGURA_JOGADOR = 60; // 1.5x o tamanho do item (40 * 1.5 = 60)
const ALTURA_JOGADOR = 18;  // Espessura da barra do jogador
const TAMANHO_ITEM = 40;

export default function GameScreen() {
  // Estados para atualização do placar na tela
  const [score, setScore] = useState(0);
  const [vidas, setVidas] = useState(3);
  const [gameOver, setGameOver] = useState(false);
  const [jogoIniciado, setJogoIniciado] = useState(false);

  // Usamos Refs para as posições físicas porque a atualização no requestAnimationFrame 
  // acontece a 60 FPS e usar estados geraria atrasos e renderizações excessivas.
  const jogadorX = useRef(LARGURA_JOGO / 2 - LARGURA_JOGADOR / 2);
  const itemX = useRef(Math.random() * (LARGURA_JOGO - TAMANHO_ITEM));
  const itemY = useRef(0);
  
  // Direção do movimento do jogador (-1 para esquerda, 0 parado, 1 para direita)
  const direcaoMovimento = useRef(0);
  
  // Velocidade inicial e parâmetros físicos
  const velocidadeItem = useRef(1.2); // Começa ainda mais lento (1.2 pixels por frame)
  const velocidadeJogador = 8;
  const tempoInicio = useRef(null); // Guarda o timestamp de quando o jogo começou

  // Refs espelho dos estados, para uso dentro do PanResponder
  // (o PanResponder é criado uma única vez e não vê atualizações de estado)
  const jogoAtivo = useRef(false);
  const gameOverRef = useRef(false);

  // Estados locais criados apenas para forçar a re-renderização visual do cenário a cada frame
  const [renderTrigger, setRenderTrigger] = useState(0);

  // PanResponder: captura o arrasto do dedo (mobile) ou do mouse (desktop)
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => jogoAtivo.current && !gameOverRef.current,
      onMoveShouldSetPanResponder: () => jogoAtivo.current && !gameOverRef.current,
      onPanResponderMove: (evento) => {
        const toqueX = evento.nativeEvent.locationX;
        let novoX = toqueX - LARGURA_JOGADOR / 2;
        if (novoX < 0) novoX = 0;
        if (novoX > LARGURA_JOGO - LARGURA_JOGADOR) novoX = LARGURA_JOGO - LARGURA_JOGADOR;
        jogadorX.current = novoX;
      },
    })
  ).current;

  // Função para resetar as posições do jogo e inicializar variáveis
  const resetarJogo = () => {
    jogadorX.current = LARGURA_JOGO / 2 - LARGURA_JOGADOR / 2;
    itemX.current = Math.random() * (LARGURA_JOGO - TAMANHO_ITEM);
    itemY.current = 0;
    direcaoMovimento.current = 0;
    velocidadeItem.current = 1.2;
    tempoInicio.current = Date.now();
    jogoAtivo.current = true;
    gameOverRef.current = false;
    setScore(0);
    setVidas(3);
    setGameOver(false);
    setJogoIniciado(true);
  };

  // Game Loop com requestAnimationFrame
  useEffect(() => {
    let animationFrameId;

    const gameLoop = () => {
      if (jogoIniciado && !gameOver) {
        // 1. Mover o jogador com base na direção atual
        if (direcaoMovimento.current !== 0) {
          let proximoX = jogadorX.current + direcaoMovimento.current * velocidadeJogador;
          
          // Impede o jogador de sair das bordas da tela
          if (proximoX >= 0 && proximoX <= LARGURA_JOGO - LARGURA_JOGADOR) {
            jogadorX.current = proximoX;
          }
        }

        // 2. Aumentar a velocidade com base nos segundos decorridos
        if (tempoInicio.current) {
          const segundosDecorridos = (Date.now() - tempoInicio.current) / 1000;
          // Começa em 1.2 e aumenta 0.03 por segundo decorrido (ex: 30s = +0.9 de vel)
          velocidadeItem.current = 1.2 + segundosDecorridos * 0.03;
        }

        // Aplicar gravidade (queda) ao item caindo
        itemY.current += velocidadeItem.current;

        // 3. Detecção de Colisão AABB (Axis-Aligned Bounding Box)
        // Posição Y do jogador é fixa no chão da área de jogo (a barra do jogador)
        const jogadorY = ALTURA_JOGO - ALTURA_JOGADOR - 5;
        
        const colidiu = 
          itemX.current < jogadorX.current + LARGURA_JOGADOR &&
          itemX.current + TAMANHO_ITEM > jogadorX.current &&
          itemY.current < jogadorY + ALTURA_JOGADOR &&
          itemY.current + TAMANHO_ITEM > jogadorY;

        if (colidiu) {
          // Aumenta pontuação simples
          setScore(prev => prev + 1);
          
          // Reseta o item de volta ao topo em uma posição horizontal aleatória
          itemY.current = 0;
          itemX.current = Math.random() * (LARGURA_JOGO - TAMANHO_ITEM);
        }

        // 4. Verificação se o item passou da tela (Ponto perdido)
        if (itemY.current > ALTURA_JOGO) {
          setVidas(prev => {
            const novasVidas = prev - 1;
            if (novasVidas <= 0) {
              gameOverRef.current = true;
              setGameOver(true);
            }
            return novasVidas;
          });

          // Reseta o item de volta ao topo mesmo que perca vida
          itemY.current = 0;
          itemX.current = Math.random() * (LARGURA_JOGO - TAMANHO_ITEM);
        }

        // Força a re-renderização visual do componente React Native
        setRenderTrigger(prev => prev + 1);
      }

      // Agenda a execução do loop para o próximo frame
      animationFrameId = requestAnimationFrame(gameLoop);
    };

    gameLoop();

    // Limpeza ao desmontar o componente
    return () => cancelAnimationFrame(animationFrameId);
  }, [jogoIniciado, gameOver]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Placar do Jogo */}
      <View style={styles.placarContainer}>
        <View style={styles.placarItem}>
          <Text style={styles.placarTitulo}>PONTUAÇÃO</Text>
          <Text style={styles.placarValor}>{score}</Text>
        </View>
        <View style={styles.placarItem}>
          <Text style={styles.placarTitulo}>VIDAS</Text>
          <Text style={styles.placarValor}>{'❤️'.repeat(vidas) || '🖤'}</Text>
        </View>
      </View>

      {/* Área de Jogo 2D */}
      <View style={styles.areaJogo} {...panResponder.panHandlers}>
        {/* Caso o jogo não tenha iniciado ou dê game over */}
        {!jogoIniciado ? (
          <View style={styles.overlayTela}>
            <Text style={styles.tituloJogo}>PEGUE OS ÍCONES!</Text>
            <Text style={styles.subtituloJogo}>Use a barra azul na base para coletar os ícones que caem do céu!</Text>
            <TouchableOpacity style={styles.botaoIniciar} onPress={resetarJogo}>
              <Text style={styles.textoBotaoIniciar}>JOGAR</Text>
            </TouchableOpacity>
          </View>
        ) : gameOver ? (
          <View style={styles.overlayTela}>
            <Text style={styles.textoGameOver}>FIM DE JOGO!</Text>
            <Text style={styles.subtituloJogo}>Pontuação Final: {score}</Text>
            <TouchableOpacity style={styles.botaoIniciar} onPress={resetarJogo}>
              <Text style={styles.textoBotaoIniciar}>JOGAR NOVAMENTE</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* O Item caindo (Círculo verde) */}
            <View
              style={[
                styles.itemCaindo,
                {
                  left: itemX.current,
                  top: itemY.current,
                }
              ]}
            />

            {/* O Jogador na base (Barra estilizada, 1.5x o tamanho do item) */}
            <View 
              style={[
                styles.jogador,
                {
                  left: jogadorX.current,
                  top: ALTURA_JOGO - ALTURA_JOGADOR - 5,
                }
              ]}
            />
          </>
        )}
      </View>

      {/* Painel de Controle (Botões de movimentação) */}
      <View style={styles.controlesContainer}>
        <TouchableOpacity 
          style={styles.botaoDirecao} 
          disabled={!jogoIniciado || gameOver}
          onPressIn={() => { direcaoMovimento.current = -1; }} // Move para a esquerda ao tocar
          onPressOut={() => { direcaoMovimento.current = 0; }} // Para de mover ao soltar
        >
          <Text style={styles.textoBotaoDirecao}>◀ ESQ</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.botaoDirecao} 
          disabled={!jogoIniciado || gameOver}
          onPressIn={() => { direcaoMovimento.current = 1; }} // Move para a direita ao tocar
          onPressOut={() => { direcaoMovimento.current = 0; }} // Para de mover ao soltar
        >
          <Text style={styles.textoBotaoDirecao}>DIR ▶</Text>
        </TouchableOpacity>
      </View>
      
      <Text style={styles.rodapeAjuda}>Segure os botões para movimentar a barra.</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#333', // Fundo escuro estilo arcade
    justifyContent: 'space-between',
  },
  placarContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#222',
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderColor: '#444',
  },
  placarItem: {
    alignItems: 'center',
  },
  placarTitulo: {
    color: '#aaa',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  placarValor: {
    color: '#00d2ff',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 4,
  },
  areaJogo: {
    height: ALTURA_JOGO,
    width: LARGURA_JOGO,
    backgroundColor: '#111', // Cenário interno do jogo
    overflow: 'hidden',
    position: 'relative',
    borderBottomWidth: 3,
    borderBottomColor: '#28a745', // Linha do chão (verde)
  },
  itemCaindo: {
    position: 'absolute',
    width: TAMANHO_ITEM,
    height: TAMANHO_ITEM,
    backgroundColor: '#28a745', // Verde
    borderRadius: TAMANHO_ITEM / 2, // Metade do tamanho = círculo perfeito
  },
  jogador: {
    position: 'absolute',
    width: LARGURA_JOGADOR,
    height: ALTURA_JOGADOR,
    backgroundColor: '#00d2ff', // Barra azul brilhante
    borderRadius: 9, // Cantos arredondados
    borderWidth: 1.5,
    borderColor: '#fff', // Borda de realce
  },
  overlayTela: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  tituloJogo: {
    color: '#00d2ff',
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  textoGameOver: {
    color: '#ff3b30',
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtituloJogo: {
    color: '#ccc',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
  },
  botaoIniciar: {
    backgroundColor: '#28a745',
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#fff',
  },
  textoBotaoIniciar: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  controlesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  botaoDirecao: {
    backgroundColor: '#555',
    width: 130,
    height: 70,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#777',
    // Sombra para dar aspecto de botão físico
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  textoBotaoDirecao: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  rodapeAjuda: {
    color: '#888',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 10,
  }
});
