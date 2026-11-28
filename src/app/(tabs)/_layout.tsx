// Tabs = navegação por abas embaixo da tela
import { Tabs } from 'expo-router/js-tabs';
import { StyleSheet, View, type ColorValue } from 'react-native';

import { BrandGradient, Icon, type IconName } from '@/components/ui';
import { useTheme } from '@/providers/ThemeProvider';

// função que devolve um componente de ícone para cada aba
function tabIcon(name: IconName) {
  // a aba passa a cor e o tamanho certos para o ícone
  return function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <Icon name={name} color={typeof color === 'string' ? color : '#7b3ff2'} size={size} />;
  };
}

/** Botão central "Publicar" com o gradiente da marca — a ação principal do produto. */
function PublishIcon({ focused }: { focused: boolean }) {
  return (
    <View style={[styles.publish, focused && styles.publishFocused]}>
      <BrandGradient style={StyleSheet.absoluteFill} />
      <Icon name="plus" size={18} color="#fff" strokeWidth={2.5} />
    </View>
  );
}

export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    // configurações que valem para todas as abas
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.line },
        tabBarLabelStyle: { fontWeight: '600', fontSize: 11 },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      {/* uma Tabs.Screen para cada arquivo dentro da pasta (tabs) */}
      <Tabs.Screen name="index" options={{ title: 'Início', tabBarIcon: tabIcon('home') }} />
      <Tabs.Screen name="projetos" options={{ title: 'Projetos', tabBarIcon: tabIcon('grid') }} />
      <Tabs.Screen
        name="publicar"
        options={{ title: 'Publicar', tabBarIcon: PublishIcon, tabBarAccessibilityLabel: 'Publicar projeto' }}
      />
      <Tabs.Screen name="comunidade" options={{ title: 'Comunidade', tabBarIcon: tabIcon('users') }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarIcon: tabIcon('user') }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  publish: { width: 36, height: 24, borderRadius: 10, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  publishFocused: { transform: [{ scale: 1.06 }] },
});
