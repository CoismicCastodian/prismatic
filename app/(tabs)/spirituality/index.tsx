import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, StyleSheet } from 'react-native';

export default function Screen() {
  return (
    <SafeAreaView style={s.wrap}>
      <Text style={s.title}>Spirituality</Text>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '600' },
});