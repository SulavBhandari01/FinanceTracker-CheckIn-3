import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { api, type AuthResponse, type AuthUser } from './src/api';
import { storage } from './src/storage';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
type Tab = 'home' | 'analytics' | 'support' | 'settings';
type TransactionType = 'INCOME' | 'EXPENSE';
type DemoTransaction = { id: string; merchant: string; category: string; amount: string; icon: IconName; type: TransactionType; date: string };

const darkColors = {
  background: '#101010',
  surface: '#1B1B1B',
  surfaceRaised: '#242424',
  surfaceSoft: '#303030',
  white: '#F8F7F2',
  muted: '#9A9998',
  lavender: '#B6B8F5',
  lavenderBright: '#DAD7FF',
  green: '#A4D98E',
  orange: '#F5B47B',
};

const lightColors = {
  background: '#F3F2F8',
  surface: '#FFFFFF',
  surfaceRaised: '#E8E7F0',
  surfaceSoft: '#D8D7E2',
  white: '#16161A',
  muted: '#6B6974',
  lavender: '#7D80E8',
  lavenderBright: '#5A5DC9',
  green: '#4C8B39',
  orange: '#B86A2D',
};

let colors = darkColors;
let styles: ReturnType<typeof createStyles>;

const initialTransactions: DemoTransaction[] = [];

function Icon({ name, size = 20, color = colors.white }: { name: IconName; size?: number; color?: string }) {
  return <Ionicons name={name} size={size} color={color} />;
}

function AuthScreen({ onAuthenticated, themeMode, onToggleTheme }: { onAuthenticated: (result: AuthResponse) => Promise<void>; themeMode: 'dark' | 'light'; onToggleTheme: () => void }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async () => {
    setError('');
    if (!email || !password || (isSignUp && !username)) {
      setError(isSignUp ? 'Username, email, and password are required.' : 'Email and password are required.');
      return;
    }
    setIsSubmitting(true);
    try {
      const result = isSignUp ? await api.register({ username, email, password }) : await api.login({ email, password });
      await onAuthenticated(result);
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : 'Unable to authenticate right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <LinearGradient colors={themeMode === 'dark' ? ['#19191A', '#101010'] : ['#F2F1FA', '#E3E2F0']} style={styles.flex}>
      <StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} />
      <SafeAreaView style={styles.authSafe}>
        <View style={styles.authOrbLarge} />
        <View style={styles.authOrbSmall} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.authKeyboard}>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={styles.authContent}>
          <View style={styles.authTopRow}><View style={styles.brandMark}><Icon name="sparkles" size={20} color={colors.background} /></View><Pressable style={styles.themeButton} onPress={onToggleTheme}><Icon name={themeMode === 'dark' ? 'sunny-outline' : 'moon-outline'} size={19} color={colors.white} /></Pressable></View>
          <Text style={styles.authEyebrow}>FINANCE, SIMPLIFIED</Text>
          <Text style={styles.authTitle}>Your money,{`\n`}in a better light.</Text>
          <Text style={styles.authSubtitle}>A calmer way to understand your spending, wherever you are in the world.</Text>

          <View style={styles.authCard}>
            <View style={styles.authSwitch}>
              <Pressable style={[styles.authSwitchItem, !isSignUp && styles.authSwitchActive]} onPress={() => setIsSignUp(false)}>
                <Text style={[styles.authSwitchText, !isSignUp && styles.authSwitchTextActive]}>Sign in</Text>
              </Pressable>
              <Pressable style={[styles.authSwitchItem, isSignUp && styles.authSwitchActive]} onPress={() => setIsSignUp(true)}>
                <Text style={[styles.authSwitchText, isSignUp && styles.authSwitchTextActive]}>Create account</Text>
              </Pressable>
            </View>
            {isSignUp && <TextInput value={username} onChangeText={setUsername} autoCapitalize="none" placeholder="Username" placeholderTextColor={colors.muted} style={styles.input} />}
            <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="Email address" placeholderTextColor={colors.muted} style={styles.input} />
            <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="Password" placeholderTextColor={colors.muted} style={styles.input} />
            {!!error && <Text style={styles.authError}>{error}</Text>}
            <Pressable style={styles.primaryButton} onPress={submit}>
              {isSubmitting ? <ActivityIndicator color={colors.background} /> : <><Text style={styles.primaryButtonText}>{isSignUp ? 'Create account' : 'Continue'}</Text><Icon name="arrow-forward" size={18} color={colors.background} /></>}
            </Pressable>
          </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

function BalanceCard() {
  return (
    <LinearGradient colors={['#7D84DB', '#B49ED8', '#E7A87D']} start={{ x: 0, y: 0.15 }} end={{ x: 1, y: 0.8 }} style={styles.balanceCard}>
      <View style={styles.balanceGlow} />
      <View style={styles.balanceTopRow}>
        <View style={styles.cardPill}><Text style={styles.cardPillText}>Main card •••• 6510</Text><Icon name="chevron-down" size={14} color={colors.background} /></View>
        <View style={styles.cardCircles}><View style={styles.circleOne} /><View style={styles.circleTwo} /></View>
      </View>
      <View style={styles.balanceBottom}>
        <Text style={styles.balanceLabel}>Total balance</Text>
        <Text style={styles.balanceAmount}>$7,912.03</Text>
        <View style={styles.balanceMeta}><Text style={styles.balanceMetaText}>+$1,240.00 this month</Text><Icon name="eye-outline" size={18} color={colors.white} /></View>
      </View>
    </LinearGradient>
  );
}

function TransactionRow({ item }: { item: DemoTransaction }) {
  return (
    <View style={styles.transactionRow}>
      <View style={styles.transactionIcon}><Icon name={item.icon} size={20} color={colors.white} /></View>
      <View style={styles.transactionInfo}><Text style={styles.transactionMerchant}>{item.merchant}</Text><Text style={styles.transactionCategory}>{item.category}</Text></View>
      <Text style={[styles.transactionAmount, item.type === 'INCOME' && styles.incomeAmount]}>{item.amount}</Text>
    </View>
  );
}

function HomeScreen({ onAdd, userName, transactions }: { onAdd: () => void; userName?: string; transactions: DemoTransaction[] }) {
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View style={styles.homeHeader}>
        <View style={styles.profileRow}>
          <View style={styles.avatar}><Text style={styles.avatarText}>JQ</Text></View>
          <View><Text style={styles.welcomeText}>Welcome back,</Text><Text style={styles.userName}>{userName ?? 'there'}</Text></View>
        </View>
        <Pressable style={styles.iconButton}><Icon name="notifications-outline" size={22} /></Pressable>
      </View>

      <BalanceCard />

      <View style={styles.quickActions}>
        <QuickAction icon="arrow-up" label="Send" onPress={onAdd} />
        <QuickAction icon="arrow-down" label="Receive" onPress={onAdd} />
        <QuickAction icon="add" label="Top up" active onPress={onAdd} />
      </View>

      <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Recent transactions</Text><Pressable><Text style={styles.viewAll}>View all</Text></Pressable></View>
      <View style={styles.transactionList}>{transactions.length === 0 ? <Text style={styles.emptyListText}>No transactions yet. Add your first one above.</Text> : transactions.map((item) => <TransactionRow key={item.id} item={item} />)}</View>

      <View style={styles.tipCard}><View style={styles.tipIcon}><Icon name="bulb-outline" size={20} color={colors.background} /></View><View style={styles.tipCopy}><Text style={styles.tipTitle}>Small steps, big picture.</Text><Text style={styles.tipText}>You spent 12% less on dining this week.</Text></View><Icon name="chevron-forward" size={18} color={colors.muted} /></View>
    </ScrollView>
  );
}

function QuickAction({ icon, label, active, onPress }: { icon: IconName; label: string; active?: boolean; onPress: () => void }) {
  return <Pressable onPress={onPress} style={[styles.quickAction, active && styles.quickActionActive]}><Icon name={icon} size={19} color={active ? colors.background : colors.white} /><Text style={[styles.quickActionText, active && styles.quickActionTextActive]}>{label}</Text></Pressable>;
}

function AnalyticsScreen({ transactions }: { transactions: DemoTransaction[] }) {
  const bars = [54, 76, 42, 64, 56, 90, 48];
  const [mode, setMode] = useState<TransactionType>('EXPENSE');
  const visibleTransactions = transactions.filter((transaction) => transaction.type === mode);
  const total = visibleTransactions.reduce((sum, transaction) => sum + Math.abs(Number(transaction.amount.replace(/[^0-9.-]/g, ''))), 0);
  const categoryTotals = visibleTransactions.reduce<Record<string, number>>((totals, transaction) => {
    totals[transaction.category] = (totals[transaction.category] ?? 0) + Math.abs(Number(transaction.amount.replace(/[^0-9.-]/g, '')));
    return totals;
  }, {});
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View style={styles.pageHeader}><Text style={styles.pageTitle}>Analytics</Text><Pressable style={styles.iconButton}><Icon name="ellipsis-horizontal" size={22} /></Pressable></View>
      <View style={styles.segmented}><Pressable style={[styles.segmentItem, mode === 'EXPENSE' && styles.segmentActive]} onPress={() => setMode('EXPENSE')}><Text style={mode === 'EXPENSE' ? styles.segmentTextActive : styles.segmentText}>Expenses</Text></Pressable><Pressable style={[styles.segmentItem, mode === 'INCOME' && styles.segmentActive]} onPress={() => setMode('INCOME')}><Text style={mode === 'INCOME' ? styles.segmentTextActive : styles.segmentText}>Income</Text></Pressable></View>
      <View style={styles.chartCard}>
        <View style={styles.chartTop}><View><Text style={styles.chartLabel}>{mode === 'EXPENSE' ? 'Total spent' : 'Total income'}</Text><Text style={styles.chartAmount}>${total.toFixed(2)}</Text></View><View style={styles.periodPill}><Text style={styles.periodText}>All time</Text></View></View>
        {visibleTransactions.length === 0 ? <View style={styles.emptyChart}><Icon name={mode === 'EXPENSE' ? 'trending-down-outline' : 'trending-up-outline'} size={28} color={colors.muted} /><Text style={styles.emptyChartText}>No {mode === 'EXPENSE' ? 'expenses' : 'income'} recorded yet.</Text></View> : <View style={styles.chart}><View style={styles.chartGrid} />{bars.map((height, index) => <View key={index} style={styles.barColumn}><View style={[styles.bar, index === 5 && styles.barActive, { height }]} /><Text style={styles.barLabel}>{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index]}</Text></View>)}</View>}
      </View>
      <View style={styles.categoryGrid}>{Object.keys(categoryTotals).length === 0 ? <Text style={styles.emptyListText}>Your category breakdown will appear here.</Text> : Object.entries(categoryTotals).map(([label, amount]) => <View key={label} style={styles.categoryCard}><Text style={styles.categoryLabel}>{label}</Text><Text style={styles.categoryAmount}>${amount.toFixed(2)}</Text></View>)}</View>
    </ScrollView>
  );
}

function SimpleScreen({ tab, themeMode, onToggleTheme }: { tab: Exclude<Tab, 'home' | 'analytics'>; themeMode: 'dark' | 'light'; onToggleTheme: () => void }) {
  const copy = tab === 'support' ? ['Support', 'Need a hand with something?', 'We are here to help you make sense of your money.'] : ['Settings', 'Make it yours.', 'Manage your profile, currency, and notification preferences.'];
  return <View style={styles.emptyScreen}><View style={styles.emptyIcon}><Icon name={tab === 'support' ? 'chatbubbles-outline' : 'settings-outline'} size={28} color={colors.lavenderBright} /></View><Text style={styles.emptyTitle}>{copy[0]}</Text><Text style={styles.emptyHeadline}>{copy[1]}</Text><Text style={styles.emptyText}>{copy[2]}</Text>{tab === 'settings' ? <Pressable style={styles.themeRow} onPress={onToggleTheme}><View style={styles.themeRowCopy}><Icon name={themeMode === 'dark' ? 'moon-outline' : 'sunny-outline'} size={19} color={colors.lavenderBright} /><Text style={styles.themeRowText}>{themeMode === 'dark' ? 'Dark mode' : 'Light mode'}</Text></View><View style={[styles.themeSwitch, themeMode === 'light' && styles.themeSwitchLight]}><View style={[styles.themeSwitchKnob, themeMode === 'light' && styles.themeSwitchKnobLight]} /></View></Pressable> : <Pressable style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>Coming next</Text></Pressable>}</View>;
}

const transactionCategories: Array<{ name: string; icon: IconName; type: TransactionType }> = [
  { name: 'Subscription', icon: 'repeat-outline', type: 'EXPENSE' },
  { name: 'Food & Drinks', icon: 'cafe-outline', type: 'EXPENSE' },
  { name: 'Transport', icon: 'car-outline', type: 'EXPENSE' },
  { name: 'Shopping', icon: 'bag-outline', type: 'EXPENSE' },
  { name: 'Housing', icon: 'home-outline', type: 'EXPENSE' },
  { name: 'Education', icon: 'school-outline', type: 'EXPENSE' },
  { name: 'Salary', icon: 'cash-outline', type: 'INCOME' },
  { name: 'Scholarship', icon: 'school-outline', type: 'INCOME' },
  { name: 'Allowance', icon: 'wallet-outline', type: 'INCOME' },
];

function AddTransactionModal({ visible, onClose, onSave }: { visible: boolean; onClose: () => void; onSave: (transaction: DemoTransaction) => void }) {
  const [amount, setAmount] = useState('10.99');
  const [selectedCategory, setSelectedCategory] = useState(transactionCategories[0]);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [transactionType, setTransactionType] = useState<TransactionType>('EXPENSE');
  const [transactionDate, setTransactionDate] = useState(new Date().toISOString().slice(0, 10));
  const availableCategories = transactionCategories.filter((category) => category.type === transactionType);

  const save = () => {
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      Alert.alert('Enter an amount', 'Please enter an amount greater than zero.');
      return;
    }
    onSave({
      id: `${Date.now()}`,
      merchant: description.trim() || selectedCategory.name,
      category: selectedCategory.name,
      amount: `${transactionType === 'EXPENSE' ? '-' : '+'}$${numericAmount.toFixed(2)}`,
      icon: selectedCategory.icon,
      type: transactionType,
      date: transactionDate,
    });
    setAmount('10.99');
    setDescription('');
    setSelectedCategory(transactionCategories[0]);
    setCategoryOpen(false);
    setTransactionType('EXPENSE');
    setTransactionDate(new Date().toISOString().slice(0, 10));
    onClose();
  };

  return <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}><View style={styles.modalBackdrop}><KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalKeyboard}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.modalScrollContent}><View style={styles.modalCard}><View style={styles.modalHandle} /><View style={styles.modalHeader}><Text style={styles.modalTitle}>New transaction</Text><Pressable onPress={onClose}><Icon name="close" size={22} color={colors.muted} /></Pressable></View><View style={styles.transactionTypeSwitch}><Pressable style={[styles.transactionTypeItem, transactionType === 'EXPENSE' && styles.transactionTypeActive]} onPress={() => { setTransactionType('EXPENSE'); setSelectedCategory(transactionCategories[0]); }}><Text style={[styles.transactionTypeText, transactionType === 'EXPENSE' && styles.transactionTypeTextActive]}>Expense</Text></Pressable><Pressable style={[styles.transactionTypeItem, transactionType === 'INCOME' && styles.transactionTypeActive]} onPress={() => { setTransactionType('INCOME'); setSelectedCategory(transactionCategories.find((category) => category.type === 'INCOME') ?? transactionCategories[0]); }}><Text style={[styles.transactionTypeText, transactionType === 'INCOME' && styles.transactionTypeTextActive]}>Income</Text></Pressable></View><LinearGradient colors={['#7378D6', '#B197D7', '#E5A174']} style={styles.amountCard}><Text style={styles.amountCurrency}>USD</Text><TextInput value={amount} onChangeText={setAmount} keyboardType="decimal-pad" style={styles.amountInput} /><Text style={styles.changeAmount}><Icon name="pencil-outline" size={14} color={colors.white} /> Change amount</Text></LinearGradient><Text style={styles.fieldLabel}>Category</Text><Pressable style={styles.selectField} onPress={() => setCategoryOpen((open) => !open)}><View style={styles.selectCopy}><Icon name={selectedCategory.icon} size={18} color={colors.lavenderBright} /><Text style={styles.selectText}>{selectedCategory.name}</Text></View><Icon name={categoryOpen ? 'chevron-up' : 'chevron-down'} size={18} color={colors.muted} /></Pressable>{categoryOpen && <View style={styles.categoryMenu}>{availableCategories.map((category) => <Pressable key={category.name} style={styles.categoryOption} onPress={() => { setSelectedCategory(category); setCategoryOpen(false); }}><Icon name={category.icon} size={18} color={colors.lavenderBright} /><Text style={styles.categoryOptionText}>{category.name}</Text>{selectedCategory.name === category.name && <Icon name="checkmark" size={18} color={colors.green} />}</Pressable>)}</View>}<Text style={styles.fieldLabel}>Date</Text><TextInput value={transactionDate} onChangeText={setTransactionDate} placeholder="YYYY-MM-DD" placeholderTextColor={colors.muted} keyboardType="numbers-and-punctuation" style={styles.dateInput} /><Text style={styles.fieldLabel}>Description</Text><TextInput value={description} onChangeText={setDescription} multiline placeholder="Add a note" placeholderTextColor={colors.muted} style={[styles.descriptionInput, { textAlignVertical: 'top' }]} /><Pressable style={styles.saveButton} onPress={save}><Icon name="checkmark" size={20} color={colors.background} /><Text style={styles.saveButtonText}>Save transaction</Text></Pressable></View></ScrollView></KeyboardAvoidingView></View></Modal>;
}

function AppContent() {
  const [authenticated, setAuthenticated] = useState(false);
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<AuthUser>();
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>('dark');
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [showAdd, setShowAdd] = useState(false);
  const [transactions, setTransactions] = useState<DemoTransaction[]>(initialTransactions);
  useEffect(() => {
    let active = true;
    (async () => {
      const savedTheme = await storage.getTheme();
      const nextTheme = savedTheme === 'light' ? 'light' : 'dark';
      colors = nextTheme === 'light' ? lightColors : darkColors;
      styles = createStyles();
      if (active) setThemeMode(nextTheme);
      const token = await storage.getToken();
      if (token) {
        try {
          const result = await api.me(token);
          if (active) { setUser(result.user); setAuthenticated(true); }
        } catch {
          await storage.clearToken();
        }
      }
      if (active) setBooting(false);
    })();
    return () => { active = false; };
  }, []);

  const toggleTheme = () => {
    const nextTheme = themeMode === 'dark' ? 'light' : 'dark';
    colors = nextTheme === 'light' ? lightColors : darkColors;
    styles = createStyles();
    setThemeMode(nextTheme);
    void storage.setTheme(nextTheme);
  };

  const handleAuthenticated = async (result: AuthResponse) => {
    await storage.setToken(result.token);
    setUser(result.user);
    setAuthenticated(true);
  };

  if (booting) return <View style={styles.app}><StatusBar style="light" /><View style={styles.loadingScreen}><ActivityIndicator color={colors.lavender} /></View></View>;
  if (!authenticated) return <AuthScreen onAuthenticated={handleAuthenticated} themeMode={themeMode} onToggleTheme={toggleTheme} />;
  const screen = activeTab === 'home' ? <HomeScreen onAdd={() => setShowAdd(true)} userName={user?.name ?? user?.username} transactions={transactions} /> : activeTab === 'analytics' ? <AnalyticsScreen transactions={transactions} /> : <SimpleScreen tab={activeTab} themeMode={themeMode} onToggleTheme={toggleTheme} />;
  return <View style={styles.app}><StatusBar style={themeMode === 'dark' ? 'light' : 'dark'} /><SafeAreaView style={styles.appSafe}>{screen}<View style={styles.tabBar}>{([['home', 'grid-outline', 'Home'], ['analytics', 'stats-chart-outline', 'Analytics'], ['support', 'chatbubble-ellipses-outline', 'Support'], ['settings', 'settings-outline', 'Settings']] as const).map(([key, icon, label]) => <Pressable key={key} onPress={() => setActiveTab(key)} style={styles.tabItem}><View style={[styles.tabIcon, activeTab === key && styles.tabIconActive]}><Icon name={icon} size={20} color={activeTab === key ? colors.background : colors.muted} /></View><Text style={[styles.tabLabel, activeTab === key && styles.tabLabelActive]}>{label}</Text></Pressable>)}</View></SafeAreaView><AddTransactionModal visible={showAdd} onClose={() => setShowAdd(false)} onSave={(transaction) => setTransactions((current) => [transaction, ...current])} /></View>;
}

export default function App() { return <SafeAreaProvider><AppContent /></SafeAreaProvider>; }

const createStyles = () => StyleSheet.create({
  flex: { flex: 1 },
  app: { flex: 1, backgroundColor: colors.background },
  appSafe: { flex: 1 },
  authSafe: { flex: 1 },
  authKeyboard: { flex: 1 },
  authTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  authContent: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 34, paddingBottom: 28, justifyContent: 'center' },
  authOrbLarge: { position: 'absolute', width: 340, height: 340, borderRadius: 170, backgroundColor: '#3A396A', opacity: 0.28, top: 80, left: -130 },
  authOrbSmall: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: '#B86D66', opacity: 0.18, top: 40, right: -70 },
  brandMark: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center', marginBottom: 28 },
  authEyebrow: { color: colors.lavender, fontSize: 11, letterSpacing: 2.2, fontWeight: '700', marginBottom: 12 },
  authTitle: { color: colors.white, fontSize: 42, lineHeight: 46, fontWeight: '700', letterSpacing: -1.5 },
  authSubtitle: { color: colors.muted, fontSize: 15, lineHeight: 22, marginTop: 16, maxWidth: 330 },
  authCard: { backgroundColor: colors.surface, borderRadius: 28, padding: 16, marginTop: 34, borderWidth: 1, borderColor: colors.surfaceSoft },
  authError: { color: '#FF9D9D', fontSize: 12, lineHeight: 17, marginBottom: 10 },
  themeButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  authSwitch: { flexDirection: 'row', backgroundColor: colors.background, borderRadius: 13, padding: 4, marginBottom: 14 },
  authSwitchItem: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  authSwitchActive: { backgroundColor: colors.surfaceRaised },
  authSwitchText: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  authSwitchTextActive: { color: colors.white },
  input: { backgroundColor: colors.surfaceRaised, color: colors.white, borderRadius: 14, height: 52, paddingHorizontal: 16, marginBottom: 10, fontSize: 15 },
  primaryButton: { backgroundColor: colors.lavender, height: 54, borderRadius: 16, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, marginTop: 4 },
  primaryButtonText: { color: colors.background, fontSize: 15, fontWeight: '700' },
  demoButton: { alignItems: 'center', paddingTop: 16, paddingBottom: 2 },
  demoButtonText: { color: colors.muted, fontSize: 13 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 112 },
  homeHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#C69478', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#D0B5A1' },
  avatarText: { color: colors.white, fontSize: 12, fontWeight: '700' },
  welcomeText: { color: colors.muted, fontSize: 12, marginBottom: 2 },
  userName: { color: colors.white, fontSize: 15, fontWeight: '600' },
  iconButton: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  balanceCard: { height: 188, borderRadius: 22, padding: 16, overflow: 'hidden', marginBottom: 12 },
  balanceGlow: { position: 'absolute', backgroundColor: '#DB9A75', opacity: 0.38, width: 180, height: 180, borderRadius: 90, right: -30, top: -10 },
  balanceTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardPill: { backgroundColor: '#F4F2EA', borderRadius: 18, paddingHorizontal: 13, paddingVertical: 9, flexDirection: 'row', gap: 7, alignItems: 'center' },
  cardPillText: { color: colors.background, fontSize: 12, fontWeight: '600' },
  cardCircles: { flexDirection: 'row', marginRight: 4 },
  circleOne: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#F2E9D1', opacity: 0.8 },
  circleTwo: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#D8D7FF', opacity: 0.8, marginLeft: -8 },
  balanceBottom: { marginTop: 'auto' },
  balanceLabel: { color: 'rgba(255,255,255,0.78)', fontSize: 12 },
  balanceAmount: { color: colors.white, fontSize: 36, lineHeight: 42, letterSpacing: -1, fontWeight: '500' },
  balanceMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  balanceMetaText: { color: colors.white, fontSize: 11, opacity: 0.9 },
  quickActions: { flexDirection: 'row', gap: 8, marginBottom: 30 },
  quickAction: { flex: 1, height: 56, borderRadius: 16, backgroundColor: colors.surfaceRaised, alignItems: 'center', justifyContent: 'center', gap: 5 },
  quickActionActive: { backgroundColor: colors.white },
  quickActionText: { color: colors.white, fontSize: 12, fontWeight: '600' },
  quickActionTextActive: { color: colors.background },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle: { color: colors.white, fontSize: 17, fontWeight: '600', letterSpacing: -0.2 },
  viewAll: { color: colors.muted, fontSize: 12 },
  transactionList: { backgroundColor: colors.surface, borderRadius: 18, paddingHorizontal: 14 },
  transactionRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.surfaceSoft },
  transactionIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.surfaceSoft, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  transactionInfo: { flex: 1 },
  transactionMerchant: { color: colors.white, fontSize: 14, fontWeight: '600', marginBottom: 3 },
  transactionCategory: { color: colors.muted, fontSize: 11 },
  transactionAmount: { color: colors.white, fontSize: 13, fontWeight: '600' },
  incomeAmount: { color: colors.green },
  emptyListText: { color: colors.muted, fontSize: 13, textAlign: 'center', paddingVertical: 22 },
  tipCard: { marginTop: 14, padding: 14, borderRadius: 18, backgroundColor: colors.surfaceRaised, flexDirection: 'row', alignItems: 'center' },
  tipIcon: { width: 34, height: 34, borderRadius: 12, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  tipCopy: { flex: 1 },
  tipTitle: { color: colors.white, fontSize: 13, fontWeight: '600', marginBottom: 3 },
  tipText: { color: colors.muted, fontSize: 11 },
  pageHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  pageTitle: { color: colors.white, fontSize: 28, fontWeight: '700', letterSpacing: -0.8 },
  segmented: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 16, padding: 4, marginBottom: 18 },
  segmentItem: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 12 },
  segmentActive: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 12, backgroundColor: colors.white },
  segmentText: { flex: 1, textAlign: 'center', color: colors.muted, paddingTop: 10, fontSize: 13, fontWeight: '600' },
  segmentTextActive: { color: colors.background, fontSize: 13, fontWeight: '600' },
  chartCard: { backgroundColor: colors.surface, borderRadius: 22, padding: 18, marginBottom: 12 },
  chartTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  chartLabel: { color: colors.muted, fontSize: 12, marginBottom: 5 },
  chartAmount: { color: colors.white, fontSize: 30, fontWeight: '600', letterSpacing: -0.8 },
  periodPill: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: colors.surfaceRaised, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8 },
  periodText: { color: colors.white, fontSize: 12 },
  chart: { height: 158, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 22, paddingBottom: 20, position: 'relative' },
  chartGrid: { position: 'absolute', left: 0, right: 0, bottom: 38, borderTopWidth: 1, borderColor: colors.surfaceSoft },
  emptyChart: { minHeight: 145, alignItems: 'center', justifyContent: 'center', gap: 8 },
  emptyChartText: { color: colors.muted, fontSize: 13 },
  barColumn: { height: 150, width: 28, justifyContent: 'flex-end', alignItems: 'center', gap: 8 },
  bar: { width: 24, borderRadius: 8, backgroundColor: '#515151' },
  barActive: { backgroundColor: colors.lavender },
  barLabel: { color: colors.muted, fontSize: 10 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryCard: { width: '48.5%', minHeight: 76, backgroundColor: colors.surface, borderRadius: 16, padding: 14 },
  categoryLabel: { color: colors.muted, fontSize: 11, marginBottom: 8 },
  categoryAmount: { color: colors.white, fontSize: 17, fontWeight: '600' },
  emptyScreen: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 44 },
  emptyIcon: { width: 66, height: 66, borderRadius: 23, backgroundColor: colors.surfaceRaised, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  emptyTitle: { color: colors.lavender, fontSize: 12, letterSpacing: 2, textTransform: 'uppercase', fontWeight: '700', marginBottom: 12 },
  emptyHeadline: { color: colors.white, fontSize: 27, textAlign: 'center', fontWeight: '700', letterSpacing: -0.7, marginBottom: 12 },
  emptyText: { color: colors.muted, fontSize: 14, textAlign: 'center', lineHeight: 21 },
  loadingScreen: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  secondaryButton: { marginTop: 24, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 12, backgroundColor: colors.surfaceRaised },
  secondaryButtonText: { color: colors.white, fontSize: 13, fontWeight: '600' },
  themeRow: { width: '100%', marginTop: 26, padding: 16, borderRadius: 18, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  themeRowCopy: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  themeRowText: { color: colors.white, fontSize: 14, fontWeight: '600' },
  themeSwitch: { width: 48, height: 28, borderRadius: 15, backgroundColor: colors.surfaceSoft, padding: 3, justifyContent: 'center' },
  themeSwitchLight: { backgroundColor: colors.lavender },
  themeSwitchKnob: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.white },
  themeSwitchKnobLight: { alignSelf: 'flex-end', backgroundColor: '#FFFFFF' },
  tabBar: { position: 'absolute', bottom: 14, left: 20, right: 20, height: 72, borderRadius: 24, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 7 },
  tabItem: { alignItems: 'center', gap: 3, minWidth: 56 },
  tabIcon: { width: 34, height: 34, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  tabIconActive: { backgroundColor: colors.white },
  tabLabel: { color: colors.muted, fontSize: 9 },
  tabLabelActive: { color: colors.white },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.65)' },
  modalKeyboard: { width: '100%' },
  modalScrollContent: { flexGrow: 1, justifyContent: 'flex-end' },
  modalCard: { backgroundColor: colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 28 },
  modalHandle: { width: 38, height: 4, borderRadius: 2, backgroundColor: '#4A4A4A', alignSelf: 'center', marginBottom: 18 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  modalTitle: { color: colors.white, fontSize: 22, fontWeight: '700' },
  transactionTypeSwitch: { flexDirection: 'row', backgroundColor: colors.surfaceRaised, borderRadius: 13, padding: 4, marginBottom: 14 },
  transactionTypeItem: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 10 },
  transactionTypeActive: { backgroundColor: colors.white },
  transactionTypeText: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  transactionTypeTextActive: { color: colors.background },
  amountCard: { height: 116, borderRadius: 18, padding: 14, marginBottom: 18 },
  amountCurrency: { color: 'rgba(255,255,255,0.72)', fontSize: 11, fontWeight: '700' },
  amountInput: { color: colors.white, fontSize: 40, fontWeight: '600', padding: 0, marginTop: 4 },
  changeAmount: { color: colors.white, opacity: 0.8, fontSize: 11 },
  fieldLabel: { color: colors.muted, fontSize: 11, marginBottom: 7, marginTop: 6 },
  selectField: { height: 48, borderRadius: 14, backgroundColor: colors.surfaceRaised, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 9 },
  selectCopy: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  selectText: { color: colors.white, fontSize: 13 },
  dateInput: { height: 48, borderRadius: 14, backgroundColor: colors.surfaceRaised, color: colors.white, paddingHorizontal: 14, fontSize: 13, marginBottom: 9 },
  categoryMenu: { backgroundColor: colors.surfaceRaised, borderRadius: 14, marginTop: -3, marginBottom: 8, paddingVertical: 4 },
  categoryOption: { minHeight: 44, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  categoryOptionText: { color: colors.white, fontSize: 13, flex: 1 },
  descriptionInput: { minHeight: 70, borderRadius: 14, backgroundColor: colors.surfaceRaised, color: colors.white, padding: 14, fontSize: 13, marginBottom: 12 },
  saveButton: { height: 52, borderRadius: 15, backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  saveButtonText: { color: colors.background, fontSize: 14, fontWeight: '700' },
});

styles = createStyles();
