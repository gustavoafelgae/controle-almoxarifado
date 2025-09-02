import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/useColorScheme';

// Impede que a tela de splash desapareça automaticamente antes de tudo carregar
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    // Carrega a fonte personalizada do seu projeto
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    // Esconde a tela de splash assim que as fontes estiverem carregadas
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  // Se as fontes ainda não carregaram, não renderiza nada
  if (!loaded) {
    return null;
  }

  return (
    // Fornece o tema (claro ou escuro) para toda a aplicação
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      {/* Stack é o tipo de navegação principal, em "pilha" */}
      <Stack>
        {/* Define todas as telas que fazem parte da navegação */}

        {/* Tela de Início: sem cabeçalho visível */}
        <Stack.Screen name="index" options={{ headerShown: false }} />
        
        {/* Telas restantes com os seus respectivos títulos no cabeçalho */}
        <Stack.Screen name="menu" options={{ title: 'Menu Principal' }} />
        <Stack.Screen name="gerar" options={{ title: 'Cadastrar Caixa' }} />
        <Stack.Screen name="escanear" options={{ title: 'Escanear Código' }} />
        <Stack.Screen name="historico" options={{ title: 'Histórico de Caixas' }} />
        <Stack.Screen name="caixa-detalhes" options={{ title: 'Detalhes da Caixa' }} />
        <Stack.Screen name="registrar-emprestimo" options={{ title: 'Registrar Saída' }} />
        <Stack.Screen name="registrar-devolucao" options={{ title: 'Registrar Devolução' }} />
      </Stack>
    </ThemeProvider>
  );
}

