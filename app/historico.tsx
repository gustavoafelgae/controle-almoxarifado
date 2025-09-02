import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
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

export default function HistoricoCaixasScreen() {
  const [dados, setDados] = useState<Caixa[]>([]);
  const router = useRouter();

  useFocusEffect(
    React.useCallback(() => {
      const carregarHistorico = async () => {
        try {
          const historicoJSON = await AsyncStorage.getItem('historico_caixas');
          setDados(historicoJSON ? JSON.parse(historicoJSON) : []);
        } catch (error) {
          Alert.alert('Erro', 'Não foi possível carregar o histórico de caixas.');
        }
      };
      carregarHistorico();
    }, [])
  );

  const limparHistorico = () => {
    Alert.alert(
      "Confirmar",
      "Tem a certeza de que deseja apagar todo o histórico de caixas?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Apagar Tudo", 
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('historico_caixas');
              setDados([]);
              Alert.alert("Sucesso", "O histórico de caixas foi apagado.");
            } catch (error) {
              Alert.alert("Erro", "Não foi possível apagar o histórico.");
            }
          },
          style: "destructive" 
        }
      ]
    );
  };


  if (dados.length === 0) {
    return (
      <SafeAreaView style={styles.containerVazio}>
        <Ionicons name="archive-outline" size={60} color="#ccc" />
        <Text style={styles.textoVazio}>Nenhuma caixa foi cadastrada ainda.</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back-outline" size={22} color="#fff" />
          <Text style={styles.backButtonText}>Voltar ao Menu</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={dados}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.nomeCaixa}>{item.nomeCaixa}</Text>
            <View style={styles.listaFerramentas}>
              {item.ferramentas.map((ferramenta) => (
                // --- CORREÇÃO APLICADA AQUI ---
                // Usamos o nome da ferramenta como 'key', que é uma chave única e mais estável que o índice.
                <View key={ferramenta.nome} style={styles.ferramentaRow}>
                    <Text style={styles.ferramenta}>• {ferramenta.nome}</Text>
                    <Text style={{color: ferramenta.status === 'Disponível' ? 'green' : 'red'}}>
                        {ferramenta.status}
                    </Text>
                </View>
              ))}
            </View>
            <View style={styles.footer}>
              <Ionicons name="calendar-outline" size={16} color="#006494" />
              <Text style={styles.data}>Cadastrado em: {item.dataCadastro}</Text>
            </View>
          </View>
        )}
        ListHeaderComponent={(
          <View style={styles.header}>
            <Text style={styles.title}>Histórico de Caixas</Text>
            <TouchableOpacity onPress={limparHistorico}>
              <Ionicons name="trash-outline" size={24} color="#c0392b" />
            </TouchableOpacity>
          </View>
        )}
        ListFooterComponent={(
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back-outline" size={22} color="#fff" />
            <Text style={styles.backButtonText}>Voltar ao Menu</Text>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f5f5f5' 
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: { 
    fontSize: 26, 
    fontWeight: 'bold', 
    color: '#1D3D47'
  },
  card: { 
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 15,
    elevation: 3,
  },
  nomeCaixa: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1D3D47',
    marginBottom: 15,
  },
  listaFerramentas: {
    marginBottom: 15,
  },
  ferramenta: {
    fontSize: 16,
    color: '#333',
    marginBottom: 5,
  },
  ferramentaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee'
  },
  data: {
    fontSize: 14,
    color: '#006494',
    marginLeft: 8,
    fontStyle: 'italic',
  },
  containerVazio: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  textoVazio: {
    marginTop: 15,
    fontSize: 18,
    color: '#aaa',
    textAlign: 'center',
  },
  backButton: {
    backgroundColor: '#6c757d',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 15,
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});

