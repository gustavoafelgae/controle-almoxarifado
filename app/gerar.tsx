import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Keyboard,
  TouchableWithoutFeedback,
  FlatList,
} from 'react-native';
// Corrigido: O nome do pacote agora tem apenas um hífen
import QRCode from 'react-native-qrcode-svg';
import { Ionicons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Estrutura de dados para uma ferramenta individual
type Ferramenta = {
  nome: string;
  status: 'Disponível' | 'Emprestado';
  emprestadoPara?: string;
  dataEmprestimo?: string;
};

// Estrutura de dados para uma caixa de ferramentas
type Caixa = {
  id: string;
  nomeCaixa: string;
  ferramentas: Ferramenta[];
  dataCadastro: string;
};

// Tipo para a ref do QR Code, para que o TypeScript entenda o método toDataURL
type QRCodeRef = {
  toDataURL: (callback: (dataURL: string) => void) => void;
};

export default function GerarCaixaScreen() {
  const [nomeCaixa, setNomeCaixa] = useState('');
  const [ferramentaAtual, setFerramentaAtual] = useState('');
  const [listaFerramentas, setListaFerramentas] = useState<Ferramenta[]>([]);
  const [qrCodeValue, setQrCodeValue] = useState('');

  const qrCodeRef = useRef<QRCodeRef | null>(null);

  const handleAdicionarFerramenta = () => {
    if (ferramentaAtual.trim() === '') {
      Alert.alert('Atenção', 'Digite o nome da ferramenta.');
      return;
    }
    const novaFerramenta: Ferramenta = {
      nome: ferramentaAtual.trim(),
      status: 'Disponível',
    };
    setListaFerramentas([...listaFerramentas, novaFerramenta]);
    setFerramentaAtual('');
    Keyboard.dismiss();
  };

  const handleRemoverFerramenta = (index: number) => {
    const novaLista = [...listaFerramentas];
    novaLista.splice(index, 1);
    setListaFerramentas(novaLista);
  };

  const handleGerarQRCode = async () => {
    if (nomeCaixa.trim() === '' || listaFerramentas.length === 0) {
      Alert.alert('Erro', 'Preencha o nome da caixa e adicione pelo menos uma ferramenta.');
      return;
    }
    const dadosCaixa: Caixa = {
      id: `${nomeCaixa.trim()}-${Date.now()}`, // ID Único para encontrar a caixa depois
      nomeCaixa: nomeCaixa.trim(),
      ferramentas: listaFerramentas,
      dataCadastro: new Date().toLocaleString('pt-BR'),
    };

    try {
      const historicoJSON = await AsyncStorage.getItem('historico_caixas');
      const historico: Caixa[] = historicoJSON ? JSON.parse(historicoJSON) : [];
      historico.unshift(dadosCaixa);
      await AsyncStorage.setItem('historico_caixas', JSON.stringify(historico));
      Alert.alert('Sucesso', 'Etiqueta da caixa foi salva no histórico!');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar a etiqueta no histórico.');
    }

    setQrCodeValue(JSON.stringify(dadosCaixa));
    Keyboard.dismiss();
  };
  
  const handleSaveAsPDF = () => {
    if (!qrCodeRef.current || !qrCodeValue) {
      Alert.alert('Erro', 'Não há QR Code para salvar.');
      return;
    }
    
    qrCodeRef.current.toDataURL(async (data) => {
      const dadosCaixa: Caixa = JSON.parse(qrCodeValue);
      const ferramentasHtmlList = dadosCaixa.ferramentas.map((item: Ferramenta) => `<li>${item.nome}</li>`).join('');
      const htmlContent = `
        <html>
          <body style="font-family: Arial, sans-serif; padding: 30px;">
            <div style="text-align: center; border: 2px solid black; padding: 20px; border-radius: 10px;">
              <h1>Etiqueta de Caixa de Ferramentas</h1>
              <h2 style="color: #333;">${dadosCaixa.nomeCaixa}</h2>
              <img src="data:image/png;base64,${data}" style="width: 250px; height: 250px; margin: 20px auto;"/>
              <div style="text-align: left; display: inline-block; margin-top: 15px;">
                <h3>Ferramentas Inclusas:</h3>
                <ul style="font-size: 16px;">${ferramentasHtmlList}</ul>
              </div>
              <p style="font-size: 12px; color: #888; margin-top: 30px;">ID da Caixa: ${dadosCaixa.id}</p>
            </div>
          </body>
        </html>
      `;
      try {
        const { uri } = await Print.printToFileAsync({ html: htmlContent });
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Salvar Etiqueta' });
      } catch (error) {
        Alert.alert("Erro", "Não foi possível gerar o PDF.");
      }
    });
  };

  if (!qrCodeValue) {
    return (
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <SafeAreaView style={styles.container}>
          <TextInput style={styles.input} placeholder="Nome ou ID da Caixa" value={nomeCaixa} onChangeText={setNomeCaixa} />
          <View style={styles.addFerramentaContainer}>
            <TextInput style={styles.inputFerramenta} placeholder="Nome da ferramenta" value={ferramentaAtual} onChangeText={setFerramentaAtual} />
            <TouchableOpacity style={styles.addButton} onPress={handleAdicionarFerramenta}>
              <Ionicons name="add-circle" size={32} color="#1D3D47" />
            </TouchableOpacity>
          </View>
          <FlatList
            data={listaFerramentas}
            keyExtractor={(item) => item.nome}
            renderItem={({ item, index }) => (
              <View style={styles.ferramentaItem}>
                <Text style={styles.ferramentaTexto}>{item.nome}</Text>
                <TouchableOpacity onPress={() => handleRemoverFerramenta(index)}>
                  <Ionicons name="trash-bin-outline" size={22} color="#c0392b" />
                </TouchableOpacity>
              </View>
            )}
            ListHeaderComponent={listaFerramentas.length > 0 ? <Text style={styles.listHeader}>Ferramentas na Caixa:</Text> : null}
          />
          <TouchableOpacity style={styles.button} onPress={handleGerarQRCode}>
            <Text style={styles.buttonText}>Gerar QR Code da Caixa</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </TouchableWithoutFeedback>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.qrContainer}>
        <Text style={styles.title}>Etiqueta da Caixa Gerada</Text>
        <View style={styles.qrCodeBox}>
          <QRCode
            getRef={(c) => (qrCodeRef.current = c as QRCodeRef)}
            value={qrCodeValue}
            size={250}
          />
        </View>
        <TouchableOpacity style={styles.pdfButton} onPress={handleSaveAsPDF}>
          <Text style={styles.buttonText}>Salvar Etiqueta como PDF</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={() => setQrCodeValue('')}>
          <Text style={styles.buttonText}>Cadastrar Nova Caixa</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f5f5f5' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1D3D47', marginLeft: 10, textAlign: 'center' },
  input: { backgroundColor: '#fff', padding: 15, borderRadius: 8, fontSize: 16, marginBottom: 15, borderWidth: 1, borderColor: '#ddd' },
  addFerramentaContainer: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  inputFerramenta: { flex: 1, backgroundColor: '#fff', padding: 15, borderRadius: 8, fontSize: 16, borderWidth: 1, borderColor: '#ddd' },
  addButton: { marginLeft: 10, padding: 5 },
  listHeader: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 10 },
  ferramentaItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 8, marginBottom: 10 },
  ferramentaTexto: { fontSize: 16 },
  button: { backgroundColor: '#1D3D47', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 'auto' },
  pdfButton: { backgroundColor: '#006494', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 20 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  qrContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  qrCodeBox: { padding: 20, backgroundColor: 'white', borderRadius: 10, marginTop: 20, elevation: 5 },
});

