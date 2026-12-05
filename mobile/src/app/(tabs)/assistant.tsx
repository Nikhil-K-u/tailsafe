import { useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Text, TextInput, View } from 'react-native';
import { aiApi, petApi } from '../../api/services';
import { Chips } from '../../components/Chips';
import { Button, styles } from '../../components/ui';
import { colors } from '../../components/theme';
import { useAsync } from '../../components/useAsync';

type Msg = { id: number; text: string; isUser: boolean };

export default function AssistantScreen() {
  const { data: pets } = useAsync(petApi.list);
  const [petId, setPetId] = useState<number | 0>(0);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    { id: 0, isUser: false, text: "Hi! I'm the TailSafe assistant. Ask me about your pet's health or your coverage." },
  ]);
  const list = useRef<FlatList<Msg>>(null);

  const send = async () => {
    const text = input.trim();
    if (!text) return;
    setInput('');
    setMessages((m) => [...m, { id: Date.now(), text, isUser: true }]);
    setSending(true);
    try {
      const res = await aiApi.chat(text, petId || undefined);
      setMessages((m) => [...m, { id: Date.now() + 1, text: res.response, isUser: false }]);
    } catch {
      setMessages((m) => [...m, { id: Date.now() + 1, text: 'Sorry, I could not reach the assistant. Please try again.', isUser: false }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      {pets?.length ? (
        <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
          <Chips
            options={[{ label: 'General', value: 0 }, ...pets.map((p) => ({ label: p.name, value: p.id }))]}
            value={petId}
            onChange={setPetId}
          />
        </View>
      ) : null}
      <FlatList
        ref={list}
        data={messages}
        keyExtractor={(m) => String(m.id)}
        contentContainerStyle={{ padding: 16, gap: 8 }}
        onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
        renderItem={({ item }) => (
          <View
            style={{
              alignSelf: item.isUser ? 'flex-end' : 'flex-start',
              backgroundColor: item.isUser ? colors.primary : '#fff',
              borderRadius: 16,
              padding: 12,
              maxWidth: '85%',
            }}>
            <Text style={{ color: item.isUser ? '#fff' : colors.text }}>{item.text}</Text>
          </View>
        )}
      />
      <View style={{ flexDirection: 'row', gap: 8, padding: 12, borderTopWidth: 1, borderColor: colors.border, backgroundColor: '#fff' }}>
        <TextInput
          style={[styles.input, { flex: 1 }]}
          value={input}
          onChangeText={setInput}
          placeholder="Ask about your pet…"
          placeholderTextColor={colors.muted}
          onSubmitEditing={send}
          returnKeyType="send"
        />
        <View style={{ width: 90 }}>
          <Button title="Send" onPress={send} loading={sending} disabled={!input.trim()} />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
