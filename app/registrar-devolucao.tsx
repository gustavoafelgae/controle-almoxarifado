import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  FlatList,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Ferramenta = {
  nome: string;
  status: 'Disponível' | 'Emprestado';
  emprestadoPara?: string;
  dataEmprestimo?: string;
};

type Caixa = {
  id: string;
  nomeCaixa: string;
  ferramentas: Ferramenta[];
  dataCadastro: string;
};

export default function RegistrarDevolucaoScreen() {
  const params = useLocalSearchParams<{ caixaId: string }>();
  const router = useRouter();
  
  const [caixa, setCaixa] = useState<Caixa | null>(null);
  const [ferramentaSelecionada, setFerramentaSelecionada] = useState<string | null>(null);

  useEffect(() => {
    const carregarDadosCaixa = async () => {
      if (!params.caixaId) return;
      try {
        const historicoJSON = await AsyncStorage.getItem('historico_caixas');
        if (historicoJSON) {
          const historico: Caixa[] = JSON.parse(historicoJSON);
          const caixaEncontrada = historico.find(c => c.id === params.caixaId);
          if (caixaEncontrada) setCaixa(caixaEncontrada);
        }
      } catch {
        Alert.alert("Erro", "Falha ao carregar dados.", [{ text: "OK", onPress: () => router.back() }]);
      }
    };
    carregarDadosCaixa();
  }, [params.caixaId]);

  const handleRegistrarDevolucao = async () => {
    if (!ferramentaSelecionada || !caixa) {
      Alert.alert("Atenção", "Selecione uma ferramenta para devolver.");
      return;
    }

    try {
        const historicoJSON = await AsyncStorage.getItem('historico_caixas');
        if (!historicoJSON) throw new Error("Histórico não encontrado");
        
        let historico: Caixa[] = JSON.parse(historicoJSON);
        const indiceCaixa = historico.findIndex(c => c.id === caixa.id);
        if (indiceCaixa === -1) throw new Error("Caixa não encontrada");

        const indiceFerramenta = historico[indiceCaixa].ferramentas.findIndex(f => f.nome === ferramentaSelecionada);
        if (indiceFerramenta === -1) throw new Error("Ferramenta não encontrada");
        
        // Limpa os dados do empréstimo e atualiza o estado
        historico[indiceCaixa].ferramentas[indiceFerramenta].status = 'Disponível';
        delete historico[indiceCaixa].ferramentas[indiceFerramenta].emprestadoPara;
        delete historico[indiceCaixa].ferramentas[indiceFerramenta].dataEmprestimo;
        
        await AsyncStorage.setItem('historico_caixas', JSON.stringify(historico));
        
        Alert.alert("Sucesso!", "Devolução registada.", [
            { text: "OK", onPress: () => router.back() }
        ]);
        
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Ocorreu um erro";
        Alert.alert("Erro", `Não foi possível registrar a devolução. ${errorMessage}`);
    }
  };

  if (!caixa) {
    return <SafeAreaView style={styles.container}><Text>A carregar...</Text></SafeAreaView>;
  }

  const ferramentasEmprestadas = caixa.ferramentas.filter(f => f.status === 'Emprestado');

  return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.subtitle}>Selecione a ferramenta a ser devolvida:</Text>
        <FlatList
          data={ferramentasEmprestadas}
          keyExtractor={(item) => item.nome}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[styles.ferramentaButton, ferramentaSelecionada === item.nome && styles.ferramentaSelecionada]} 
              onPress={() => setFerramentaSelecionada(item.nome)}
            >
              <Text style={ferramentaSelecionada === item.nome ? styles.ferramentaTextoSelecionado : styles.ferramentaTexto}>
                {item.nome} (com {item.emprestadoPara})
              </Text>
            </TouchableOpacity>
          )}
        />
        <TouchableOpacity style={styles.registrarButton} onPress={handleRegistrarDevolucao}>
          <Text style={styles.registrarButtonText}>Confirmar Devolução</Text>
        </TouchableOpacity>
      </SafeAreaView>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
    subtitle: { fontSize: 18, fontWeight: '600', color: '#333', marginBottom: 10, marginTop: 10 },
    ferramentaButton: { backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 10, borderWidth: 1, borderColor: '#ddd' },
    ferramentaSelecionada: { backgroundColor: '#1D3D47', borderColor: '#1D3D47' },
    ferramentaTexto: { fontSize: 16 },
    ferramentaTextoSelecionado: { fontSize: 16, color: '#fff', fontWeight: 'bold' },
    registrarButton: { backgroundColor: '#007bff', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 'auto' },
    registrarButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});
