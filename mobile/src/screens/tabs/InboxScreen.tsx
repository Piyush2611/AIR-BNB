import React, { useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext';
import { Colors, Radii } from '../../theme/tokens';

export function InboxScreen() {
  const { threads, sendMessage } = useApp();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  const activeThread = threads.find((t) => t.id === selectedId);

  if (activeThread) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.chatHeader}>
          <Pressable onPress={() => setSelectedId(null)} hitSlop={10}>
            <Ionicons name="chevron-back" size={24} color={Colors.ink} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.chatName}>{activeThread.hostName}</Text>
            <Text style={styles.chatSub}>{activeThread.statusLabel}</Text>
          </View>
        </View>

        <FlatList
          data={activeThread.messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.chatList}
          renderItem={({ item }) => (
            <View
              style={[
                styles.bubble,
                item.sender === 'guest' ? styles.guestBubble : styles.hostBubble,
              ]}
            >
              <Text
                style={[
                  styles.bubbleText,
                  item.sender === 'guest' ? { color: '#FFFFFF' } : { color: Colors.ink },
                ]}
              >
                {item.text}
              </Text>
              <Text
                style={[
                  styles.timestamp,
                  item.sender === 'guest' ? { color: '#E0E0E0' } : { color: Colors.muted },
                ]}
              >
                {item.timestamp}
              </Text>
            </View>
          )}
        />

        <View style={styles.composer}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder={`Write a message to ${activeThread.hostName}...`}
            placeholderTextColor={Colors.muted}
            style={styles.input}
          />
          <Pressable
            onPress={() => {
              if (!draft.trim()) return;
              sendMessage(activeThread.id, draft.trim());
              setDraft('');
            }}
            style={styles.sendBtn}
          >
            <Ionicons name="arrow-up" size={18} color="#FFFFFF" />
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.heading}>Inbox</Text>
      <FlatList
        data={threads}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 20 }}
        renderItem={({ item }) => {
          const last = item.messages[item.messages.length - 1];
          return (
            <Pressable onPress={() => setSelectedId(item.id)} style={styles.threadRow}>
              <Image source={{ uri: item.hostAvatar }} style={styles.avatar} />
              <View style={{ flex: 1 }}>
                <View style={styles.threadTop}>
                  <Text style={[styles.hostName, item.unread && { fontWeight: '700' }]}>
                    {item.hostName}
                  </Text>
                  <Text style={styles.dateLabel}>{item.dateRangeLabel}</Text>
                </View>
                <Text style={styles.preview} numberOfLines={1}>
                  {last?.text}
                </Text>
                <Text style={styles.status}>{item.statusLabel}</Text>
              </View>
              {item.unread ? <View style={styles.unreadDot} /> : null}
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  heading: { fontSize: 30, fontWeight: '700', color: Colors.ink, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 14 },
  threadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  avatar: { width: 52, height: 52, borderRadius: 26 },
  threadTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hostName: { fontSize: 16, fontWeight: '600', color: Colors.ink },
  dateLabel: { fontSize: 12, color: Colors.muted },
  preview: { fontSize: 14, color: Colors.muted, marginTop: 2 },
  status: { fontSize: 12, color: Colors.muted, marginTop: 2 },
  unreadDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: Colors.brandDeep },
  chatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  chatName: { fontSize: 16, fontWeight: '700', color: Colors.ink },
  chatSub: { fontSize: 12, color: Colors.muted },
  chatList: { padding: 18, gap: 12 },
  bubble: { maxWidth: '80%', borderRadius: 16, padding: 12 },
  hostBubble: { alignSelf: 'flex-start', backgroundColor: Colors.surface },
  guestBubble: { alignSelf: 'flex-end', backgroundColor: Colors.ink },
  bubbleText: { fontSize: 14, lineHeight: 20 },
  timestamp: { fontSize: 10, marginTop: 4, alignSelf: 'flex-end' },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radii.pill,
    paddingHorizontal: 16,
    height: 44,
    fontSize: 14,
    color: Colors.ink,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
