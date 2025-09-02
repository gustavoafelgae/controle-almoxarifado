import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  FlatList,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

// Define a estrutura de dados para uma ferramenta
type Ferramenta = {
  nome: string;
  status: 'Disponível' | 'Emprestado';
  emprestadoPara?: string;
  dataEmprestimo?: string;
};

// Define a estrutura de dados para uma caixa de ferramentas
type Caixa = {
  id: string;
  nomeCaixa: string;
  ferramentas: Ferramenta[];
  dataCadastro: string;
};

export default function RegistrarEmprestimoScreen() {
  // Obtém o ID da caixa passado como parâmetro na navegação
  const params = useLocalSearchParams<{ caixaId: string }>();
  const router = useRouter();
  
  const [caixa, setCaixa] = useState<Caixa | null>(null);
  const [ferramentaSelecionada, setFerramentaSelecionada] = useState<string | null>(null);
  const [usuarioEmprestimo, setUsuarioEmprestimo] = useState('');

  // useEffect é executado quando a tela carrega para buscar os dados da caixa
  useEffect(() => {
    const carregarDadosCaixa = async () => {
      if (!params.caixaId) return;
      try {
        const historicoJSON = await AsyncStorage.getItem('historico_caixas');
        if (historicoJSON) {
          const historico: Caixa[] = JSON.parse(historicoJSON);
          // Encontra a caixa específica no histórico usando o ID
          const caixaEncontrada = historico.find(c => c.id === params.caixaId);
          if (caixaEncontrada) {
            setCaixa(caixaEncontrada);
          }
        }
      } catch {
        Alert.alert("Erro", "Falha ao carregar os dados da caixa.", [{ text: "OK", onPress: () => router.back() }]);
      }
    };
    carregarDadosCaixa();
  }, [params.caixaId]);

  // Função chamada ao pressionar o botão "Confirmar Saída"
  const handleRegistrarEmprestimo = async () => {
    if (!ferramentaSelecionada || !usuarioEmprestimo.trim() || !caixa) {
      Alert.alert("Atenção", "Por favor, selecione uma ferramenta e preencha o nome do utilizador.");
      return;
    }

    try {
        const historicoJSON = await AsyncStorage.getItem('historico_caixas');
        if (!historicoJSON) throw new Error("Histórico não encontrado");
        
        let historico: Caixa[] = JSON.parse(historicoJSON);
        // Encontra o índice da nossa caixa no array do histórico
        const indiceCaixa = historico.findIndex(c => c.id === caixa.id);
        if (indiceCaixa === -1) throw new Error("Caixa não encontrada no histórico");

        // Encontra o índice da ferramenta selecionada dentro da caixa
        const indiceFerramenta = historico[indiceCaixa].ferramentas.findIndex(f => f.nome === ferramentaSelecionada);
        if (indiceFerramenta === -1) throw new Error("Ferramenta não encontrada na caixa");
        
        // --- AQUI ACONTECE A ATUALIZAÇÃO ---
        // Altera o estado da ferramenta para 'Emprestado'
        historico[indiceCaixa].ferramentas[indiceFerramenta].status = 'Emprestado';
        // Adiciona para quem foi emprestada
        historico[indiceCaixa].ferramentas[indiceFerramenta].emprestadoPara = usuarioEmprestimo.trim();
        // Adiciona a data e hora do empréstimo
        historico[indiceCaixa].ferramentas[indiceFerramenta].dataEmprestimo = new Date().toLocaleString('pt-BR');
        
        // Salva o array completo e atualizado de volta no AsyncStorage
        await AsyncStorage.setItem('historico_caixas', JSON.stringify(historico));
        
        Alert.alert("Sucesso!", "Saída registada com sucesso.", [
            // Volta para a tela de detalhes, que agora mostrará o estado atualizado
            { text: "OK", onPress: () => router.back() } 
        ]);
        
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Ocorreu um erro desconhecido";
        Alert.alert("Erro", `Não foi possível registrar a saída. Detalhes: ${errorMessage}`);
    }
  };

  // Se os dados da caixa ainda não foram carregados, exibe uma mensagem
  if (!caixa) {
    return <SafeAreaView style={styles.container}><Text>A carregar dados da caixa...</Text></SafeAreaView>;
  }

  // Filtra a lista para mostrar apenas as ferramentas com o estado "Disponível"
  const ferramentasDisponiveis = caixa.ferramentas.filter(f => f.status === 'Disponível');

  return (
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <SafeAreaView style={styles.container}>
          <Text style={styles.title}>Registrar Saída da Caixa:</Text>
          <Text style={styles.caixaNome}>{caixa.nomeCaixa}</Text>
          
          <Text style={styles.subtitle}>1. Selecione a ferramenta a ser retirada:</Text>
          <FlatList
            data={ferramentasDisponiveis}
            keyExtractor={(item) => item.nome}
            renderItem={({ item }) => (
              <TouchableOpacity 
                style={[
                  styles.ferramentaButton,
                  // Estilo diferente para o item selecionado
                  ferramentaSelecionada === item.nome && styles.ferramentaSelecionada
                ]} 
                onPress={() => setFerramentaSelecionada(item.nome)}
              >
                <Text style={
                  ferramentaSelecionada === item.nome ? styles.ferramentaTextoSelecionado : styles.ferramentaTexto
                }>{item.nome}</Text>
              </TouchableOpacity>
            )}
            // Mostra uma mensagem se não houver ferramentas disponíveis
            ListEmptyComponent={<Text style={styles.emptyText}>Nenhuma ferramenta disponível nesta caixa.</Text>}
          />
          
          <Text style={styles.subtitle}>2. Para quem será emprestada?</Text>
          <TextInput
            style={styles.input}
            placeholder="Nome do utilizador"
            value={usuarioEmprestimo}
            onChangeText={setUsuarioEmprestimo}
          />
          
          <TouchableOpacity style={styles.registrarButton} onPress={handleRegistrarEmprestimo}>
            <Ionicons name="checkmark-circle-outline" size={22} color="#fff" />
            <Text style={styles.registrarButtonText}>Confirmar Saída</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
    container: { 
      flex: 1, 
      padding: 20, 
      backgroundColor: '#f5f5f5' 
    },
    title: { 
      fontSize: 24, 
      fontWeight: 'bold', 
      color: '#1D3D47' 
    },
    caixaNome: { 
      fontSize: 20, 
      color: '#006494', 
      marginBottom: 20, 
      fontWeight: '600' 
    },
    subtitle: { 
      fontSize: 18, 
      fontWeight: '600', 
      color: '#333', 
      marginBottom: 10, 
      marginTop: 10 
    },
    ferramentaButton: { 
      backgroundColor: '#fff', 
      padding: 15, 
      borderRadius: 8, 
      marginBottom: 10, 
      borderWidth: 1, 
      borderColor: '#ddd' 
    },
    ferramentaSelecionada: { 
      backgroundColor: '#1D3D47', 
      borderColor: '#1D3D47' 
    },
    ferramentaTexto: { 
      fontSize: 16 
    },
    ferramentaTextoSelecionado: { 
      fontSize: 16, 
      color: '#fff', 
      fontWeight: 'bold' 
    },
    input: { 
      backgroundColor: '#fff', 
      padding: 15, 
      borderRadius: 8, 
      fontSize: 16, 
      borderWidth: 1, 
      borderColor: '#ddd' 
    },
    registrarButton: { 
      backgroundColor: '#28a745',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 15, 
      borderRadius: 8, 
      marginTop: 'auto', // Empurra o botão para a parte de baixo
    },
    registrarButtonText: { 
      color: '#fff', 
      fontSize: 18, 
      fontWeight: 'bold',
      marginLeft: 10,
    },
    emptyText: {
      textAlign: 'center',
      marginTop: 20,
      fontSize: 16,
      color: '#888'
    }
});

