import React, { useState } from 'react';
import { View, Text, Button, StyleSheet, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const router = useRouter();

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    // Impede que o scanner leia o mesmo código várias vezes em rápida sucessão
    setScanned(true); 
    try {
      const dadosCaixa = JSON.parse(data);

      // Verifica se o QR Code contém um 'id', que é a informação crucial
      if (dadosCaixa.id && dadosCaixa.nomeCaixa && Array.isArray(dadosCaixa.ferramentas)) {
        
        // Se o código for válido, navega para a tela de detalhes da caixa,
        // passando o ID único da caixa como parâmetro.
        // Usamos 'replace' para que o utilizador não possa voltar para a tela do scanner.
        router.replace({
          pathname: '/caixa-detalhes',
          params: { caixaId: dadosCaixa.id },
        });

      } else {
        // Se o QR Code não tiver os dados esperados, exibe um erro
        Alert.alert('QR Code Inválido', 'Este código não parece ser de uma caixa de ferramentas válida.', [
          { text: 'Escanear Novamente', onPress: () => setScanned(false) }, // Permite tentar de novo
        ]);
      }
    } catch (error) {
      // Se ocorrer um erro ao tentar ler os dados (ex: não é um JSON)
      Alert.alert('Erro de Leitura', 'Não foi possível interpretar os dados do QR Code. Tente novamente.', [
        { text: 'OK', onPress: () => setScanned(false) },
      ]);
    }
  };

  // Lida com o estado das permissões da câmara
  if (!permission) {
    // Permissões ainda estão a ser carregadas
    return <View />;
  }

  if (!permission.granted) {
    // Permissões foram negadas, mostra um botão para pedi-las novamente
    return (
      <View style={styles.container}>
        <Text style={styles.permissionText}>
          Precisamos da sua permissão para usar a câmara.
        </Text>
        <Button onPress={requestPermission} title="Conceder Permissão" />
      </View>
    );
  }

  // Se as permissões foram concedidas, mostra a câmara
  return (
    <View style={styles.cameraContainer}>
      <CameraView
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
        style={StyleSheet.absoluteFillObject}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center', 
    padding: 20 
  },
  permissionText: { 
    textAlign: 'center', 
    marginBottom: 20, 
    fontSize: 16 
  },
  cameraContainer: { 
    flex: 1 
  },
});

