import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function MenuScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Image
          source={require('../assets/images/icon.png')} // Certifique-se que o caminho está correto
          style={styles.logo}
        />
        <Text style={styles.title}>Controle de Almoxarifado</Text>
        <Text style={styles.subtitle}>Selecione uma opção para continuar</Text>
      </View>

      <View style={styles.menuContainer}>
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => router.push('/gerar')}>
          <Ionicons name="qr-code-outline" size={40} color="#fff" />
          <Text style={styles.menuButtonText}>Gerar Novo Código</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => router.push('/escanear')}>
          <Ionicons name="scan-outline" size={40} color="#fff" />
          <Text style={styles.menuButtonText}>Escanear QR Code</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.menuButton, styles.historyButton]}
          onPress={() => router.push('/historico')}>
          <Ionicons name="archive-outline" size={40} color="#fff" />
          <Text style={styles.menuButtonText}>Ver Histórico</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 60,
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1D3D47',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: '#666',
    marginTop: 10,
    textAlign: 'center',
  },
  menuContainer: {
    width: '100%',
  },
  menuButton: {
    backgroundColor: '#1D3D47',
    padding: 20,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  historyButton: {
    backgroundColor: '#006494', // Cor diferente para o histórico
  },
  menuButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 20,
  },
});
