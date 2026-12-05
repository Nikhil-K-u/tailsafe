import { Link } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { Button, ErrorText, Field, styles } from '../../components/ui';
import { colors } from '../../components/theme';

export default function RegisterScreen() {
  const { register } = useAuth();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    setError(null);
    setLoading(true);
    try {
      await register({ ...form, email: form.email.trim() });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const valid = form.fullName && form.email && form.phone && form.password.length >= 6;

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: 24, flexGrow: 1, justifyContent: 'center' }}>
          <Text style={{ fontSize: 28, fontWeight: '800', color: colors.text, marginBottom: 24 }}>Create your account</Text>
          <Field label="Full name" value={form.fullName} onChangeText={set('fullName')} autoComplete="name" />
          <Field label="Email" value={form.email} onChangeText={set('email')} autoCapitalize="none" keyboardType="email-address" />
          <Field label="Phone" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" />
          <Field label="Password (min 6 characters)" value={form.password} onChangeText={set('password')} secureTextEntry />
          <ErrorText error={error} />
          <Button title="Create account" onPress={submit} loading={loading} disabled={!valid} />
          <View style={{ marginTop: 20, alignItems: 'center' }}>
            <Link href="/login" style={{ color: colors.primary, fontWeight: '600' }}>
              Already have an account? Sign in
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
