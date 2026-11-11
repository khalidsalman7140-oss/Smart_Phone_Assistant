import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  Alert,
  ImageBackground,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { appColors } from '@/constants/colors';

type ThemeMode = 'dark' | 'light';
type ActivityItem = { id: string; label: string; time: string };

const THEME_KEY = 'khaled-assistant-theme';
const HISTORY_KEY = 'khaled-assistant-activity';
const OWNER_PHONE = '+967783701365';

const contactActions = [
  {
    id: 'phone',
    label: 'اتصال هاتفي',
    detail: 'يفتح لوحة الاتصال بالرقم',
    icon: 'call-outline' as const,
    color: '#27B797',
    url: `tel:${OWNER_PHONE}`,
  },
  {
    id: 'whatsapp',
    label: 'واتساب',
    detail: 'يفتح محادثة المهندس خالد',
    icon: 'logo-whatsapp' as const,
    color: '#25B66A',
    url: 'https://wa.me/967783701365',
  },
  {
    id: 'telegram',
    label: 'تلغرام',
    detail: 'يفتح الحساب مباشرة',
    icon: 'paper-plane-outline' as const,
    color: '#2899D5',
    url: 'https://t.me/tqgskek',
  },
];

function formatTime(value: string) {
  try {
    return new Intl.DateTimeFormat('ar', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(value));
  } catch {
    return '';
  }
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [recent, setRecent] = useState<ActivityItem[]>([]);
  const [ready, setReady] = useState(false);
  const colors = appColors[theme];
  const isDark = theme === 'dark';

  useEffect(() => {
    let active = true;
    Promise.all([AsyncStorage.getItem(THEME_KEY), AsyncStorage.getItem(HISTORY_KEY)])
      .then(([savedTheme, savedHistory]) => {
        if (!active) return;
        if (savedTheme === 'light' || savedTheme === 'dark') setTheme(savedTheme);
        if (savedHistory) {
          try {
            const parsed = JSON.parse(savedHistory) as ActivityItem[];
            if (Array.isArray(parsed)) setRecent(parsed.slice(0, 4));
          } catch {
            setRecent([]);
          }
        }
      })
      .catch(() => {
        // The dashboard remains usable if local storage is unavailable.
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleTheme = async () => {
    const next: ThemeMode = isDark ? 'light' : 'dark';
    setTheme(next);
    try {
      await AsyncStorage.setItem(THEME_KEY, next);
      await Haptics.selectionAsync();
    } catch {
      // Theme still changes for this session when storage or haptics are unavailable.
    }
  };

  const openContact = async (action: (typeof contactActions)[number]) => {
    const item: ActivityItem = {
      id: `${Date.now()}`,
      label: action.label,
      time: new Date().toISOString(),
    };
    const next = [item, ...recent].slice(0, 4);
    setRecent(next);
    void AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next)).catch(() => {});
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await Linking.openURL(action.url);
    } catch {
      Alert.alert(
        'تعذر فتح التطبيق',
        'تحقق من تثبيت التطبيق أو من إعدادات الاتصال، ثم حاول مرة أخرى.',
      );
    }
  };

  const showFeatureInfo = (feature: 'voice' | 'gestures') => {
    const voiceMessage =
      'هذه النسخة لا تستمع إلى الميكروفون ولا تنفذ الأوامر الصوتية بعد. يتطلب ذلك خدمة Android أصلية يفعّلها المستخدم من إعدادات إمكانية الوصول، ثم اختبارها على جهاز فعلي. لا يوجد تشغيل أو تسجيل في الخلفية.';
    const gestureMessage =
      'التحكم بإشارات اليد والكاميرا غير مفعّل في هذه النسخة. يحتاج إلى إضافة Android أصلية للكاميرا وخدمة إمكانية الوصول، مع طلب الإذن وموافقة المستخدم قبل التحكم.';
    Alert.alert(
      feature === 'voice' ? 'التحكم الصوتي' : 'إشارات اليد',
      feature === 'voice' ? voiceMessage : gestureMessage,
      [{ text: 'حسنًا' }],
    );
  };

  const topInset =
    Platform.OS === 'web' ? Math.max(insets.top, 67) : insets.top + 8;
  const bottomInset =
    Platform.OS === 'web' ? Math.max(insets.bottom, 34) : insets.bottom + 18;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: topInset, paddingBottom: bottomInset },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ImageBackground
          source={require('../assets/images/ambient-background.png')}
          imageStyle={styles.heroImage}
          style={styles.hero}
          resizeMode="cover"
        >
          <LinearGradient
            colors={['rgba(5, 20, 27, 0.42)', 'rgba(5, 20, 27, 0.94)']}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.heroTop}>
            <View style={styles.brandMark}>
              <Ionicons name="sparkles-outline" size={18} color="#A6F2DC" />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isDark ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الليلي'}
              testID="theme-toggle"
              onPress={toggleTheme}
              style={({ pressed }) => [
                styles.themeButton,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name={isDark ? 'sunny-outline' : 'moon-outline'}
                size={20}
                color="#F4FFFC"
              />
            </Pressable>
          </View>
          <View style={styles.ownerRow}>
            <Image
              source={require('../assets/images/owner-khaled.jpg')}
              contentFit="cover"
              style={styles.ownerImage}
              accessibilityLabel="صورة المهندس خالد سلمان"
            />
            <View style={styles.ownerCopy}>
              <Text style={styles.eyebrow}>مساعد المهندس</Text>
              <Text style={styles.ownerName}>خالد سلمان</Text>
              <View style={styles.onlineRow}>
                <View style={styles.onlineDot} />
                <Text style={styles.onlineText}>مساعدك الشخصي</Text>
              </View>
            </View>
          </View>
          <View style={styles.heroMessage}>
            <Text style={styles.heroTitle}>تواصل بخطوة واحدة</Text>
            <Text style={styles.heroSubtitle}>
              وصول سريع وواضح إلى طرق التواصل مع المهندس خالد.
            </Text>
          </View>
          <View style={styles.heroFoot}>
            <Ionicons name="shield-checkmark-outline" size={16} color="#A6F2DC" />
            <Text style={styles.heroFootText}>لا نفعّل الميكروفون أو الكاميرا بالخلفية</Text>
          </View>
        </ImageBackground>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              تواصل مباشر
            </Text>
            <Text style={[styles.sectionHint, { color: colors.mutedForeground }]}>
              اختر التطبيق المناسب لك
            </Text>
          </View>
          <View style={[styles.sectionIcon, { backgroundColor: colors.accent }]}>
            <Ionicons name="navigate-outline" size={19} color={colors.accentForeground} />
          </View>
        </View>

        <View style={styles.contactList}>
          {contactActions.map((action) => (
            <Pressable
              key={action.id}
              accessibilityRole="button"
              accessibilityLabel={`${action.label}: ${action.detail}`}
              testID={`contact-${action.id}`}
              onPress={() => void openContact(action)}
              style={({ pressed }) => [
                styles.contactCard,
                { backgroundColor: colors.card, borderColor: colors.border },
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.contactCopy}>
                <Text style={[styles.contactTitle, { color: colors.foreground }]}>
                  {action.label}
                </Text>
                <Text style={[styles.contactDetail, { color: colors.mutedForeground }]}>
                  {action.id === 'phone' ? OWNER_PHONE : action.detail}
                </Text>
              </View>
              <View style={[styles.contactIcon, { backgroundColor: `${action.color}1A` }]}>
                <Ionicons name={action.icon} size={22} color={action.color} />
              </View>
              <Ionicons
                name="arrow-back"
                size={17}
                color={colors.mutedForeground}
                style={styles.contactArrow}
              />
            </Pressable>
          ))}
        </View>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
              ميزات المساعدة
            </Text>
            <Text style={[styles.sectionHint, { color: colors.mutedForeground }]}>
              الحالة الحالية بوضوح
            </Text>
          </View>
          <View style={[styles.sectionIcon, { backgroundColor: colors.accent }]}>
            <Ionicons name="accessibility-outline" size={20} color={colors.accentForeground} />
          </View>
        </View>

        <View style={[styles.featureCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.featureRow}>
            <View style={[styles.featureIcon, { backgroundColor: colors.secondary }]}>
              <Ionicons name="mic-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.featureCopy}>
              <Text style={[styles.featureTitle, { color: colors.foreground }]}>
                الأوامر الصوتية
              </Text>
              <Text style={[styles.featureDetail, { color: colors.mutedForeground }]}>
                تحتاج خدمة Android أصلية
              </Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: colors.muted }]}>
              <Text style={[styles.statusText, { color: colors.mutedForeground }]}>غير مفعّلة</Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            testID="voice-feature-details"
            onPress={() => showFeatureInfo('voice')}
            style={({ pressed }) => [
              styles.featureAction,
              { borderTopColor: colors.border },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.featureActionText, { color: colors.primary }]}>
              تفاصيل التفعيل
            </Text>
            <Ionicons name="arrow-back" size={16} color={colors.primary} />
          </Pressable>
        </View>

        <View style={[styles.featureCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.featureRow}>
            <View style={[styles.featureIcon, { backgroundColor: colors.secondary }]}>
              <Ionicons name="hand-left-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.featureCopy}>
              <Text style={[styles.featureTitle, { color: colors.foreground }]}>
                إشارات اليد
              </Text>
              <Text style={[styles.featureDetail, { color: colors.mutedForeground }]}>
                الكاميرا لا تعمل في الخلفية
              </Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: colors.muted }]}>
              <Text style={[styles.statusText, { color: colors.mutedForeground }]}>غير مفعّلة</Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            testID="gesture-feature-details"
            onPress={() => showFeatureInfo('gestures')}
            style={({ pressed }) => [
              styles.featureAction,
              { borderTopColor: colors.border },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.featureActionText, { color: colors.primary }]}>
              تفاصيل التفعيل
            </Text>
            <Ionicons name="arrow-back" size={16} color={colors.primary} />
          </Pressable>
        </View>

        <View style={styles.historyHeading}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>آخر نشاط</Text>
            <Text style={[styles.sectionHint, { color: colors.mutedForeground }]}>
              محفوظ على هذا الجهاز فقط
            </Text>
          </View>
          <Ionicons name="time-outline" size={20} color={colors.mutedForeground} />
        </View>
        <View style={[styles.historyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {!ready ? (
            <Text style={[styles.emptyHistory, { color: colors.mutedForeground }]}>جارٍ تحميل السجل…</Text>
          ) : recent.length === 0 ? (
            <View style={styles.emptyRow}>
              <Ionicons name="radio-button-off-outline" size={19} color={colors.mutedForeground} />
              <Text style={[styles.emptyHistory, { color: colors.mutedForeground }]}>
                ستظهر هنا محاولات فتح وسائل التواصل
              </Text>
            </View>
          ) : (
            recent.slice(0, 3).map((item, index) => (
              <View
                key={item.id}
                style={[
                  styles.historyRow,
                  index > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
                ]}
              >
                <View style={[styles.historyDot, { backgroundColor: colors.primary }]} />
                <Text style={[styles.historyLabel, { color: colors.foreground }]}>{item.label}</Text>
                <Text style={[styles.historyTime, { color: colors.mutedForeground }]}>
                  {formatTime(item.time)}
                </Text>
              </View>
            ))
          )}
        </View>

        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          <Text style={[styles.footerTitle, { color: colors.foreground }]}>المهندس خالد سلمان</Text>
          <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
            © 2027 خالد سلمان · إصدار تجريبي
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 18, gap: 0 },
  hero: {
    minHeight: 295,
    borderRadius: 26,
    overflow: 'hidden',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 20,
    justifyContent: 'space-between',
    backgroundColor: '#071B23',
    marginBottom: 26,
  },
  heroImage: { borderRadius: 26 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandMark: {
    width: 36,
    height: 36,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(166, 242, 220, 0.13)',
  },
  themeButton: {
    width: 38,
    height: 38,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  ownerRow: { flexDirection: 'row', alignItems: 'center', gap: 13, marginTop: 14 },
  ownerImage: {
    width: 68,
    height: 68,
    borderRadius: 23,
    borderWidth: 2,
    borderColor: 'rgba(185, 245, 225, 0.8)',
  },
  ownerCopy: { alignItems: 'flex-start', gap: 3 },
  eyebrow: { color: '#B4D9D1', fontSize: 12, writingDirection: 'rtl' },
  ownerName: { color: '#FFFFFF', fontSize: 20, fontWeight: '700', writingDirection: 'rtl' },
  onlineRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  onlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#6BE0B1' },
  onlineText: { color: '#C2DED7', fontSize: 11, writingDirection: 'rtl' },
  heroMessage: { alignItems: 'flex-start', marginTop: 20 },
  heroTitle: { color: '#FFFFFF', fontSize: 23, fontWeight: '700', writingDirection: 'rtl' },
  heroSubtitle: {
    color: '#C1D8D3',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 5,
    maxWidth: 280,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  heroFoot: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 16 },
  heroFootText: { color: '#C3E3D9', fontSize: 11, writingDirection: 'rtl' },
  sectionHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', textAlign: 'right', writingDirection: 'rtl' },
  sectionHint: { fontSize: 12, marginTop: 3, textAlign: 'right', writingDirection: 'rtl' },
  sectionIcon: {
    height: 38,
    width: 38,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactList: { gap: 10, marginBottom: 25 },
  contactCard: {
    minHeight: 76,
    borderRadius: 19,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  contactCopy: { flex: 1, alignItems: 'flex-start', gap: 4 },
  contactTitle: { fontSize: 14, fontWeight: '700', textAlign: 'right', writingDirection: 'rtl' },
  contactDetail: { fontSize: 11, textAlign: 'right', writingDirection: 'rtl' },
  contactIcon: { width: 42, height: 42, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  contactArrow: { marginLeft: 2 },
  featureCard: { borderRadius: 19, borderWidth: 1, marginBottom: 10, overflow: 'hidden' },
  featureRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
  featureIcon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  featureCopy: { flex: 1, alignItems: 'flex-start', gap: 4 },
  featureTitle: { fontSize: 13, fontWeight: '700', textAlign: 'right', writingDirection: 'rtl' },
  featureDetail: { fontSize: 11, textAlign: 'right', writingDirection: 'rtl' },
  statusBadge: { borderRadius: 20, paddingHorizontal: 9, paddingVertical: 6 },
  statusText: { fontSize: 10, fontWeight: '600', writingDirection: 'rtl' },
  featureAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  featureActionText: { fontSize: 12, fontWeight: '600', writingDirection: 'rtl' },
  historyHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 11,
  },
  historyCard: { borderWidth: 1, borderRadius: 18, paddingHorizontal: 14 },
  emptyRow: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 58 },
  emptyHistory: { fontSize: 11, textAlign: 'right', writingDirection: 'rtl' },
  historyRow: { minHeight: 45, flexDirection: 'row', alignItems: 'center', gap: 9 },
  historyDot: { width: 7, height: 7, borderRadius: 4 },
  historyLabel: { flex: 1, fontSize: 12, textAlign: 'right', writingDirection: 'rtl' },
  historyTime: { fontSize: 10 },
  footer: {
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: 25,
    paddingTop: 16,
    gap: 5,
  },
  footerTitle: { fontSize: 12, fontWeight: '700', writingDirection: 'rtl' },
  footerText: { fontSize: 10, writingDirection: 'rtl' },
  pressed: { opacity: 0.78, transform: [{ scale: 0.99 }] },
});
