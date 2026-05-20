import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  StyleSheet, Animated, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bot, User, Send, ShieldAlert, Zap, Paperclip } from 'lucide-react-native';
import { colors, getThemeColors } from '../constants/colors';
import { glassCard } from '../constants/styles';
import { useThemeLanguage } from '../contexts/ThemeLanguageContext';
import { getGeminiResponse, getSystemPrompt } from '../services/gemini';
import { useUserContext } from '../contexts/UserContext';

interface Message {
  id: string;
  text: string;
  sender: 'ai' | 'user';
  timestamp: Date | string;
}

export default function AICrisisAssistant() {
  const { t, lang, theme } = useThemeLanguage();
  const tc = getThemeColors(theme);
  const { profile, chatMessages, setChatMessages } = useUserContext();
  const insets = useSafeAreaInsets();

  const initialMessage = { id: '1', text: t('ai_initial_message'), sender: 'ai' as const, timestamp: new Date() };
  const messages: Message[] = chatMessages.length > 0 ? chatMessages as Message[] : [initialMessage];
  const setMessages = (updater: any) => {
    const next = typeof updater === 'function' ? updater(messages) : updater;
    setChatMessages(next);
  };

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [severity, setSeverity] = useState<'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL'>('LOW');
  const flatRef = useRef<FlatList>(null);

  // Typing indicator bounce animations — cleanup on unmount/stop
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!isLoading) {
      dot1.stopAnimation();
      dot2.stopAnimation();
      dot3.stopAnimation();
      return;
    }
    const bounce = (v: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(v, { toValue: -6, duration: 300, useNativeDriver: true }),
          Animated.timing(v, { toValue: 0, duration: 300, useNativeDriver: true }),
        ])
      ).start();
    bounce(dot1, 0);
    bounce(dot2, 150);
    bounce(dot3, 300);
    return () => {
      dot1.stopAnimation();
      dot2.stopAnimation();
      dot3.stopAnimation();
    };
  }, [isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const lower = input.toLowerCase();

    // Tighter severity detection
    if (
      lower.includes('critical') ||
      lower.includes('phans') ||
      lower.includes('bachao') ||
      lower.includes('rescue me') ||
      lower.includes('drowning') ||
      lower.includes('trapped') ||
      lower.includes('emergency')
    ) {
      setSeverity('CRITICAL');
    } else if (lower.includes('flood') || lower.includes('fire') || lower.includes('injured')) {
      setSeverity('HIGH');
    } else if (lower.includes('safe')) {
      setSeverity('LOW');
    }

    const userMsg: Message = { id: Date.now().toString(), text: input, sender: 'user', timestamp: new Date() };
    setMessages((prev: Message[]) => [...prev, userMsg]);
    const currentInput = input;
    setInput('');
    setIsLoading(true);
    try {
      const response = await getGeminiResponse(currentInput, getSystemPrompt(profile));
      const aiMsg: Message = { id: (Date.now() + 1).toString(), text: response ?? '', sender: 'ai', timestamp: new Date() };
      setMessages((prev: Message[]) => [...prev, aiMsg]);
    } catch {
      const errMsg: Message = { id: (Date.now() + 1).toString(), text: 'I encountered an error processing your request. Please try again.', sender: 'ai', timestamp: new Date() };
      setMessages((prev: Message[]) => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const severityColor =
    severity === 'CRITICAL' ? colors.emergencyRed
    : severity === 'HIGH' ? colors.emergencyOrange
    : '#34D399';

  const isDark = theme === 'dark';
  const headerBg = isDark ? 'transparent' : 'rgba(0,0,0,0.03)';
  const headerText = tc.text;
  const chatSubText = tc.mutedText;
  const inputBg = tc.cardBgDark;
  const inputColor = tc.text;
  const inputBorder = tc.cardBorder;
  const bubbleAIBg = tc.cardBg;
  const bubbleAIBorder = tc.cardBorder;
  const bubbleAIText = tc.text;
  const iconColor = tc.mutedText;

  const renderMessage = ({ item: m }: { item: Message }) => {
    // Defensive: timestamp may have been serialized to string
    const ts = m.timestamp instanceof Date ? m.timestamp : new Date(m.timestamp);
    return (
      <View style={[styles.msgRow, m.sender === 'user' ? styles.msgRowRight : styles.msgRowLeft]}>
        {m.sender === 'ai' && (
          <View style={styles.avatarAI}><Bot size={16} color="#fff" /></View>
        )}
        <View style={[
          styles.bubble,
          m.sender === 'ai'
            ? [styles.bubbleAI, { backgroundColor: bubbleAIBg, borderColor: bubbleAIBorder }]
            : styles.bubbleUser,
        ]}>
          <Text style={[
            styles.bubbleText,
            m.sender === 'user' ? { color: '#fff' } : { color: bubbleAIText }
          ]}>
            {m.text}
          </Text>
          <Text style={[styles.ts, { color: tc.fadedText }, m.sender === 'user' && { textAlign: 'right' }]}>
            {ts.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
        {m.sender === 'user' && (
          <View style={styles.avatarUser}><User size={16} color="#fff" /></View>
        )}
      </View>
    );
  };

  return (
    // ROOT = KeyboardAvoidingView — the single source of truth for keyboard handling
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Chat header */}
      <View style={[styles.chatHeader, { backgroundColor: headerBg, borderBottomColor: tc.cardBorder }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={styles.botAvatar}><Bot size={22} color="#fff" /></View>
          <View>
            <Text style={[styles.chatTitle, { color: headerText }]}>CIRO Intelligence</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={styles.greenDot} />
              <Text style={[styles.chatSub, { color: chatSubText }]}>ACTIVE NODE: {profile.city ? profile.city.toUpperCase() : 'PAKISTAN'}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* HUD Bar */}
      <View style={styles.hud}>
        <View style={[styles.hudPill, { borderColor: `${severityColor}50`, backgroundColor: `${severityColor}12` }]}>
          <ShieldAlert size={13} color={severityColor} />
          <Text style={[styles.hudLabel, { color: tc.mutedText }]}>Severity</Text>
          <Text style={[styles.hudValue, { color: severityColor }]}>{severity}</Text>
        </View>
        <View style={[styles.hudPill, { borderColor: tc.cardBorder, backgroundColor: tc.cardBg }]}>
          <Zap size={13} color={colors.emergencyBlue} />
          <Text style={[styles.hudLabel, { color: tc.mutedText }]}>Confidence</Text>
          <Text style={[styles.hudValue, { color: colors.emergencyBlue }]}>94.2%</Text>
        </View>
      </View>

      {/* Messages — flex:1 so it fills remaining space and compresses when keyboard opens */}
      <View style={{ flex: 1 }}>
        <FlatList
          ref={flatRef}
          data={messages}
          keyExtractor={m => m.id}
          renderItem={renderMessage}
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: 20, paddingTop: 12, paddingHorizontal: 16 }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated: true })}
          onLayout={() => flatRef.current?.scrollToEnd({ animated: false })}
          ListEmptyComponent={
            <Text style={{ color: tc.mutedText, textAlign: 'center', marginTop: 40, fontFamily: 'Inter_400Regular', fontSize: 13 }}>
              Start a conversation...
            </Text>
          }
          ListHeaderComponent={
            /* Quick reply chips rendered at top of list area */
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 8 }}>
              {['Flood help', 'Safe zone near me', 'Request rescue', 'Medical emergency'].map(chip => (
                <TouchableOpacity key={chip} style={[styles.replyChip, { backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]} onPress={() => setInput(chip)}>
                  <Text style={[styles.replyChipText, { color: tc.subText }]}>{chip}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          }
          ListFooterComponent={isLoading ? (
            <View style={styles.msgRowLeft}>
              <View style={styles.avatarAI}><Bot size={16} color="#fff" /></View>
              <View style={[styles.bubble, styles.bubbleAI, { flexDirection: 'row', gap: 4, paddingVertical: 14 }]}>
                {[dot1, dot2, dot3].map((d, i) => (
                  <Animated.View key={i} style={[styles.typingDot, { transform: [{ translateY: d }], backgroundColor: severityColor }]} />
                ))}
              </View>
            </View>
          ) : null}
        />
      </View>

      {/* Input bar — direct sibling to FlatList, NOT inside it, NOT absolutely positioned */}
      <View style={[styles.inputBar, {
        borderTopColor: tc.cardBorder,
        paddingBottom: Platform.OS === 'ios' ? insets.bottom + 10 : 16,
      }]}>
        <TouchableOpacity style={[glassCard, { padding: 10, borderRadius: 16, backgroundColor: tc.cardBg, borderColor: tc.cardBorder }]}>
          <Paperclip size={18} color={iconColor} />
        </TouchableOpacity>
        <TextInput
          style={[styles.input, { color: inputColor, backgroundColor: inputBg, borderColor: inputBorder }]}
          value={input}
          onChangeText={setInput}
          placeholder={t('chat_placeholder')}
          placeholderTextColor={chatSubText}
          onSubmitEditing={handleSend}
          returnKeyType="send"
          textAlign={lang !== 'en' ? 'right' : 'left'}
          editable={!isLoading}
        />
        <TouchableOpacity onPress={handleSend} disabled={!input.trim() || isLoading} style={[styles.sendBtn, (!input.trim() || isLoading) && { opacity: 0.4 }]}>
          <Send size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  hud: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 8 },
  hudPill: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  hudLabel: { fontFamily: 'Inter_400Regular', fontSize: 9, textTransform: 'uppercase', letterSpacing: 1 },
  hudValue: { fontFamily: 'Inter_400Regular', fontSize: 10, fontWeight: '700', marginLeft: 'auto' },
  replyChip: { paddingHorizontal: 12, paddingVertical: 8, backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', borderRadius: 999 },
  replyChipText: { fontFamily: 'Inter_400Regular', fontSize: 11, color: 'rgba(255,255,255,0.7)' },
  msgRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 16, gap: 8 },
  msgRowLeft: { justifyContent: 'flex-start' },
  msgRowRight: { justifyContent: 'flex-end' },
  avatarAI: { width: 32, height: 32, borderRadius: 10, backgroundColor: colors.emergencyBlue, alignItems: 'center', justifyContent: 'center' },
  avatarUser: { width: 32, height: 32, borderRadius: 10, backgroundColor: colors.emergencyGreen, alignItems: 'center', justifyContent: 'center' },
  bubble: { maxWidth: '78%', borderRadius: 18, padding: 14 },
  bubbleAI: { backgroundColor: 'rgba(255,255,255,0.07)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', borderBottomLeftRadius: 4 },
  bubbleUser: { backgroundColor: colors.emergencyBlue, borderBottomRightRadius: 4 },
  bubbleText: { fontFamily: 'Inter_400Regular', fontSize: 13, color: 'rgba(255,255,255,0.9)', lineHeight: 20 },
  ts: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 8, color: 'rgba(255,255,255,0.3)', marginTop: 6 },
  typingDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: colors.emergencyBlue },
  inputBar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.07)' },
  input: { flex: 1, backgroundColor: 'rgba(255,255,255,0.08)', color: '#fff', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, fontFamily: 'Inter_400Regular', fontSize: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  sendBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.emergencyBlue, alignItems: 'center', justifyContent: 'center' },
  chatHeader: { padding: 14, paddingHorizontal: 16, borderBottomWidth: 1 },
  botAvatar: { width: 40, height: 40, borderRadius: 14, backgroundColor: colors.emergencyBlue, alignItems: 'center', justifyContent: 'center' },
  chatTitle: { fontFamily: 'Orbitron_700Bold', fontSize: 16, color: '#fff' },
  chatSub: { fontFamily: 'JetBrainsMono_400Regular', fontSize: 9, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 2 },
  greenDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#34C759' },
});
