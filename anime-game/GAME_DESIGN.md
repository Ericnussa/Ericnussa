# Anime Legends — Game Design & Monetization Guide

## Concept
Turn-based RPG Gacha game with anime-style characters. Collect heroes, build a party, and battle through story chapters.

## Tech Stack
- **Framework**: React Native + Expo (iOS & Android from one codebase)
- **Navigation**: React Navigation v6 (bottom tabs)
- **State**: Zustand (fast, simple, no Redux boilerplate)
- **Animations**: React Native Reanimated + Animated API
- **Visuals**: Expo Linear Gradient, vector-icons
- **IAP**: expo-in-app-purchases / RevenueCat (plug-in ready)
- **Ads**: Google AdMob via expo-ads-admob

## Getting Started
```bash
cd anime-game
npm install
npx expo start
```
Scan the QR code with Expo Go on your phone to preview immediately.

## Build for Stores
```bash
# Install EAS CLI
npm install -g eas-cli
eas login

# Configure your project (first time)
eas build:configure

# Build for Android
eas build --platform android

# Build for iOS
eas build --platform ios
```

---

## Characters & Rarity System
| Rarity | Rate  | Color   | Notes                        |
|--------|-------|---------|------------------------------|
| N      | 50.0% | Gray    | Common — starter characters  |
| R      | 30.0% | Blue    | Decent stats + skills        |
| SR     | 15.0% | Purple  | Strong — worth building      |
| SSR    | 4.4%  | Orange  | Powerful — gacha targets     |
| UR     | 0.6%  | Gold    | Strongest — ultra rare       |

**Pity System**: Guaranteed SSR at 80 pulls, guaranteed UR at 200 pulls.
**Soft Pity**: SSR rate starts increasing at pull 60.

---

## Monetization Strategy

### Primary Revenue: Gacha + IAP
- **Single Pull**: 100 gems ($0.99 equivalent)
- **10x Pull**: 900 gems (10% discount)
- **Starter Pack**: $0.99 → 150 gems + 3 tickets (one-time, high conversion)
- **Monthly Battle Pass**: $4.99/month → 1200 gems + daily bonuses + exclusive skin

### Gem Pack Pricing
| Pack   | Gems | Price  | $/gem |
|--------|------|--------|-------|
| Small  | 100  | $0.99  | $0.010|
| Medium | 550  | $4.99  | $0.009|
| Large  | 1150 | $9.99  | $0.009|
| Mega   | 3600 | $24.99 | $0.007|

### Secondary Revenue: Ads
- **Rewarded Ads**: Watch ad → +10 gems (up to 5/day)
- **Interstitial Ads**: Shown between battles (configurable frequency)
- **Remove Ads IAP**: $2.99 one-time purchase

### Free-to-Play Conversion Funnel
1. New player gets **300 starter gems** (enough for 3 pulls or one 10-pull at first event)
2. **Daily free pull** to keep players coming back
3. **Daily login rewards** peak at 300 gems on day 7 (drives 7-day retention)
4. **Pity system** reduces frustration and encourages spending near pity threshold

---

## Profit Projections (Conservative)

Assuming 10,000 MAU (monthly active users):
- **Conversion rate**: 3% paying users = 300 payers
- **Average revenue per paying user (ARPPU)**: $8/month
- **Monthly revenue**: ~$2,400
- **Annual revenue**: ~$28,800

At 50,000 MAU (with marketing):
- ~$144,000/year

**Key levers to increase revenue**:
1. Limited-time banners (FOMO drives spending)
2. Collab events (crossover characters)
3. PvP Arena season pass
4. Guild system (social retention)
5. Seasonal events (holidays, anniversaries)

---

## Roadmap

### v1.0 (Current)
- [x] 11 characters (N/R/SR/SSR/UR rarities)
- [x] Gacha system with pity
- [x] Turn-based battle system (7 story stages across 3 chapters)
- [x] Character collection & party builder
- [x] Shop with IAP structure
- [x] Daily login rewards
- [x] Zustand state management

### v1.1
- [ ] Add real IAP via RevenueCat
- [ ] Integrate AdMob rewarded ads
- [ ] Add character upgrade system (level up with coins)
- [ ] Add 5 more story stages

### v1.2
- [ ] PvP Arena mode
- [ ] Guild system
- [ ] Daily/Weekly quests
- [ ] Push notifications (daily login reminder)

### v2.0
- [ ] 30+ characters
- [ ] Equipment/gear system
- [ ] Real-time multiplayer battles
- [ ] Anime-quality sprite art (replace emojis)

---

## Publishing Checklist

### App Store (iOS)
- [ ] Apple Developer Account ($99/year)
- [ ] App Store screenshots (6.5" iPhone)
- [ ] Privacy Policy URL
- [ ] App Store Review Guidelines compliance (IAP rules, age rating 12+)
- [ ] In-App Purchase products configured in App Store Connect

### Google Play (Android)
- [ ] Google Play Developer Account ($25 one-time)
- [ ] Feature graphic (1024×500)
- [ ] Privacy Policy URL
- [ ] Data safety form
- [ ] In-App Products configured in Play Console

### Both Stores
- [ ] Replace emoji art with proper anime sprites
- [ ] Add sound effects + background music
- [ ] Analytics (Firebase/Amplitude)
- [ ] Crash reporting (Sentry)
- [ ] COPPA compliance if targeting under 13
