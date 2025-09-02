import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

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

export default function CaixaDetalhesScreen() {
  const params = useLocalSearchParams<{ caixaId: string }>();
  const router = useRouter();
  const [caixa, setCaixa] = useState<Caixa | null>(null);

  const carregarDadosCaixa = async () => {
    if (!params.caixaId) return;
    try {
      const historicoJSON = await AsyncStorage.getItem('historico_caixas');
      if (historicoJSON) {
        const historico: Caixa[] = JSON.parse(historicoJSON);
        const caixaEncontrada = historico.find(c => c.id === params.caixaId);
        if (caixaEncontrada) {
          setCaixa(caixaEncontrada);
        } else {
          Alert.alert("Erro", "Caixa não encontrada no histórico.", [{ text: "OK", onPress: () => router.back() }]);
        }
      }
    } catch {
      Alert.alert("Erro", "Falha ao carregar dados.", [{ text: "OK", onPress: () => router.back() }]);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      carregarDadosCaixa();
    }, [params.caixaId])
  );

  if (!caixa) {
    return <SafeAreaView style={styles.container}><Text>A carregar...</Text></SafeAreaView>;
  }
  
  const handleRegistrarSaida = () => {
      const temDisponivel = caixa.ferramentas.some(f => f.status === 'Disponível');
      if (!temDisponivel) {
          Alert.alert("Aviso", "Não há ferramentas disponíveis para registrar saída.");
          return;
      }
      router.push({ pathname: '/registrar-emprestimo', params: { caixaId: caixa.id } });
  };

  const handleRegistrarDevolucao = () => {
      const temEmprestado = caixa.ferramentas.some(f => f.status === 'Emprestado');
      if (!temEmprestado) {
          Alert.alert("Aviso", "Não há ferramentas emprestadas para registrar devolução.");
          return;
      }
      router.push({ pathname: '/registrar-devolucao', params: { caixaId: caixa.id } });
  };


  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>{caixa.nomeCaixa}</Text>
      <FlatList
        data={caixa.ferramentas}
        keyExtractor={(item) => item.nome}
        ListHeaderComponent={<Text style={styles.listHeader}>Estado das Ferramentas:</Text>}
        renderItem={({ item }) => (
          <View style={styles.ferramentaItem}>
            <Text style={styles.ferramentaTexto}>{item.nome}</Text>
            <View style={[styles.statusBadge, { backgroundColor: item.status === 'Disponível' ? '#28a745' : '#dc3545' }]}>
              <Text style={styles.statusTexto}>{item.status}</Text>
            </View>
          </View>
        )}
      />
      <View style={styles.actionsContainer}>
        <TouchableOpacity style={styles.actionButton} onPress={handleRegistrarSaida}>
            <Ionicons name="arrow-up-circle-outline" size={24} color="#fff" />
            <Text style={styles.actionButtonText}>Registrar Saída</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={handleRegistrarDevolucao}>
            <Ionicons name="arrow-down-circle-outline" size={24} color="#fff" />
            <Text style={styles.actionButtonText}>Registrar Devolução</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
    title: { fontSize: 26, fontWeight: 'bold', color: '#1D3D47', marginBottom: 20, textAlign: 'center' },
    listHeader: { fontSize: 18, fontWeight: '600', color: '#333', marginBottom: 10 },
    ferramentaItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 10 },
    ferramentaTexto: { fontSize: 16, flex: 1 },
    statusBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 15 },
    statusTexto: { color: '#fff', fontWeight: 'bold' },
    actionsContainer: { marginTop: 'auto', paddingTop: 10 },
    actionButton: { backgroundColor: '#1D3D47', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 8, marginBottom: 10 },
    actionButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold', marginLeft: 10 },
});
