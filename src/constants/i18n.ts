import type { Difficulty, Language } from '../types/game';

export interface Translations {
  appName: string;
  tagline: string;
  play: string;
  continueLevel: string;
  level: string;
  levels: string;
  dailyChallenge: string;
  leaderboard: string;
  statistics: string;
  settings: string;
  home: string;
  undo: string;
  restart: string;
  hint: string;
  pause: string;
  resume: string;
  moves: string;
  par: string;
  time: string;
  best: string;
  stars: string;
  nextLevel: string;
  replay: string;
  levelComplete: string;
  dailyComplete: string;
  noMovesLeft: string;
  noMovesHint: string;
  pausedTitle: string;
  music: string;
  sfx: string;
  vibration: string;
  colorblindSymbols: string;
  language: string;
  privacyPolicy: string;
  terms: string;
  aboutUs: string;
  resetProgress: string;
  resetConfirmTitle: string;
  resetConfirmBody: string;
  cancel: string;
  confirmReset: string;
  on: string;
  off: string;
  signInGoogle: string;
  signOut: string;
  guestPlayer: string;
  cloudSynced: string;
  offlineMode: string;
  syncNow: string;
  streak: string;
  days: string;
  completed: string;
  unlocked: string;
  locked: string;
  totalStars: string;
  levelsSolved: string;
  totalWins: string;
  avgMoves: string;
  playTime: string;
  score: string;
  rank: string;
  player: string;
  noHintsLeft: string;
  watchAdForHints: string;
  watchAdDesc: string;
  watchAdButton: string;
  adConsentTitle: string;
  adConsentBody: string;
  acceptAds: string;
  limitAds: string;
  managePrivacyOptions: string;
  all: string;
  jumpToLevel: string;
  go: string;
  tapToSelect: string;
  tapToPour: string;
  extraHintGranted: string;
  adUnavailable: string;
  adOffline: string;
  adDismissed: string;
  adNoConsent: string;
  adLoading: string;
  adLoadError: string;
  leaderboardEmpty: string;
  leaderboardSignInHint: string;
  dailyRules: string;
  playDaily: string;
  playedToday: string;
  difficultyLabel: Record<Difficulty, string>;
}

const EN: Translations = {
  appName: 'Water Sort – Color Master',
  tagline: 'Sort Colors, Train Your Brain!',
  play: 'Play Now',
  continueLevel: 'Continue Level',
  level: 'Level',
  levels: 'Levels',
  dailyChallenge: 'Daily Challenge',
  leaderboard: 'Leaderboard',
  statistics: 'Statistics',
  settings: 'Settings',
  home: 'Home',
  undo: 'Undo',
  restart: 'Restart',
  hint: 'Hint',
  pause: 'Pause',
  resume: 'Resume',
  moves: 'Moves',
  par: 'Par',
  time: 'Time',
  best: 'Best',
  stars: 'Stars',
  nextLevel: 'Next Level',
  replay: 'Replay',
  levelComplete: 'Level Complete!',
  dailyComplete: 'Daily Challenge Cleared!',
  noMovesLeft: 'No Moves Left',
  noMovesHint: 'Undo your last few moves or restart to try a fresh strategy.',
  pausedTitle: 'Game Paused',
  music: 'Ambient Music',
  sfx: 'Sound Effects',
  vibration: 'Vibration',
  colorblindSymbols: 'Color Symbols',
  language: 'Language',
  privacyPolicy: 'Privacy Policy',
  terms: 'Terms & Conditions',
  aboutUs: 'About Us',
  resetProgress: 'Reset Progress',
  resetConfirmTitle: 'Reset all progress?',
  resetConfirmBody: 'This permanently clears your local levels, stars, streak, and best scores on this device.',
  cancel: 'Cancel',
  confirmReset: 'Reset All',
  on: 'ON',
  off: 'OFF',
  signInGoogle: 'Sign in with Google',
  signOut: 'Sign Out',
  guestPlayer: 'Guest Player',
  cloudSynced: 'Cloud Synced',
  offlineMode: 'Offline Ready',
  syncNow: 'Sync Now',
  streak: 'Streak',
  days: 'days',
  completed: 'Completed',
  unlocked: 'Unlocked',
  locked: 'Locked',
  totalStars: 'Total Stars',
  levelsSolved: 'Levels Solved',
  totalWins: 'Total Wins',
  avgMoves: 'Avg Moves',
  playTime: 'Play Time',
  score: 'Score',
  rank: 'Rank',
  player: 'Player',
  noHintsLeft: 'Out of Hints',
  watchAdForHints: 'Watch Ad for +2 Hints',
  watchAdDesc: 'Watch an optional Google AdMob rewarded video ad to receive 2 extra hints. Hints are granted only after the ad finishes completely.',
  watchAdButton: 'Watch Ad (+2 Hints)',
  adConsentTitle: 'Privacy & Ad Preferences',
  adConsentBody: 'Choose whether to allow personalized ads when running on Android. Core gameplay always works offline with or without ads.',
  acceptAds: 'Allow Personalized',
  limitAds: 'Non-Personalized Only',
  managePrivacyOptions: 'Manage Consent Form',
  all: 'All',
  jumpToLevel: 'Jump to #',
  go: 'Go',
  tapToSelect: 'Tap a tube to pick up its top color',
  tapToPour: 'Tap a matching or empty tube to pour',
  extraHintGranted: '+2 Hints earned!',
  adUnavailable: 'Rewarded ads run natively on Android via Google AdMob SDK (not available in web preview).',
  adOffline: 'Connect to the internet to watch a rewarded ad. Offline gameplay continues normally.',
  adDismissed: 'Ad closed before completion. No hint was added.',
  adNoConsent: 'Ad consent is required before loading ads. You can update it in Settings.',
  adLoading: 'Loading ad...',
  adLoadError: 'Could not load ad right now. Please try again later.',
  leaderboardEmpty: 'No leaderboard entries yet. Be the first to sync your score!',
  leaderboardSignInHint: 'Sign in with Google to publish your score and compete globally.',
  dailyRules: 'One unique, validated puzzle every calendar day. Keep your streak alive!',
  playDaily: 'Play Today’s Puzzle',
  playedToday: 'Completed Today',
  difficultyLabel: {
    Easy: 'Easy',
    Medium: 'Medium',
    Hard: 'Hard',
    Expert: 'Expert',
  },
};

const BN: Translations = {
  appName: 'ওয়াটার সর্ট – কালার মাস্টার',
  tagline: 'রঙ সাজান, মস্তিষ্ককে শাণিত করুন!',
  play: 'খেলুন',
  continueLevel: 'লেভেল চালু রাখুন',
  level: 'লেভেল',
  levels: 'লেভেলসমূহ',
  dailyChallenge: 'দৈনিক চ্যালেঞ্জ',
  leaderboard: 'লিডারবোর্ড',
  statistics: 'পরিসংখ্যান',
  settings: 'সেটিংস',
  home: 'হোম',
  undo: 'আনডু',
  restart: 'পুনরায়',
  hint: 'হিন্ট',
  pause: 'বিরতি',
  resume: 'চালু করুন',
  moves: 'চাল',
  par: 'লক্ষ্য',
  time: 'সময়',
  best: 'সেরা',
  stars: 'তারা',
  nextLevel: 'পরবর্তী লেভেল',
  replay: 'আবার খেলুন',
  levelComplete: 'লেভেল সম্পন্ন!',
  dailyComplete: 'দৈনিক চ্যালেঞ্জ সম্পন্ন!',
  noMovesLeft: 'কোনো চাল বাকি নেই',
  noMovesHint: 'শেষ কয়েকটি চাল আনডু করুন অথবা পুনরায় শুরু করুন।',
  pausedTitle: 'খেলা বিরত আছে',
  music: 'ব্যাকগ্রাউন্ড মিউজিক',
  sfx: 'সাউন্ড ইফেক্ট',
  vibration: 'ভাইব্রেশন',
  colorblindSymbols: 'রঙের প্রতীক',
  language: 'ভাষা',
  privacyPolicy: 'গোপনীয়তা নীতি',
  terms: 'শর্তাবলী',
  aboutUs: 'আমাদের সম্পর্কে',
  resetProgress: 'অগ্রগতি মুছুন',
  resetConfirmTitle: 'সব অগ্রগতি মুছে ফেলবেন?',
  resetConfirmBody: 'এটি এই ডিভাইসে আপনার লেভেল, তারা, স্ট্রিক ও সেরা স্কোর স্থায়ীভাবে মুছে ফেলবে।',
  cancel: 'বাতিল',
  confirmReset: 'সব মুছুন',
  on: 'চালু',
  off: 'বন্ধ',
  signInGoogle: 'গুগল দিয়ে সাইন ইন',
  signOut: 'সাইন আউট',
  guestPlayer: 'অতিথি খেলোয়াড়',
  cloudSynced: 'ক্লাউডে সংরক্ষিত',
  offlineMode: 'অফলাইন প্রস্তুত',
  syncNow: 'সিঙ্ক করুন',
  streak: 'স্ট্রিক',
  days: 'দিন',
  completed: 'সম্পন্ন',
  unlocked: 'খোলা',
  locked: 'তালাবদ্ধ',
  totalStars: 'মোট তারা',
  levelsSolved: 'সমাধানকৃত লেভেল',
  totalWins: 'মোট জয়',
  avgMoves: 'গড় চাল',
  playTime: 'খেলার সময়',
  score: 'স্কোর',
  rank: 'ক্রম',
  player: 'খেলোয়াড়',
  noHintsLeft: 'হিন্ট শেষ',
  watchAdForHints: 'বিজ্ঞাপন দেখে +২ হিন্ট নিন',
  watchAdDesc: '২টি অতিরিক্ত হিন্ট পেতে ঐচ্ছিক Google AdMob রিওয়ার্ডেড ভিডিও দেখুন। বিজ্ঞাপন সম্পূর্ণ শেষ হলেই হিন্ট যোগ হবে।',
  watchAdButton: 'বিজ্ঞাপন দেখুন (+২ হিন্ট)',
  adConsentTitle: 'গোপনীয়তা ও বিজ্ঞাপন পছন্দ',
  adConsentBody: 'অ্যান্ড্রয়েডে পার্সোনালাইজড বিজ্ঞাপনের অনুমতি নির্বাচন করুন। বিজ্ঞাপন ছাড়াই অফলাইনে মূল খেলা সম্পূর্ণ চলে।',
  acceptAds: 'অনুমতি দিন',
  limitAds: 'সীমিত বিজ্ঞাপন',
  managePrivacyOptions: 'সম্মতি ফর্ম পরিচালনা',
  all: 'সব',
  jumpToLevel: 'লেভেলে যান #',
  go: 'যান',
  tapToSelect: 'উপরের রঙ নিতে একটি টিউবে ট্যাপ করুন',
  tapToPour: 'ঢালতে একই রঙ বা খালি টিউবে ট্যাপ করুন',
  extraHintGranted: '+২ হিন্ট যোগ হয়েছে!',
  adUnavailable: 'রিওয়ার্ডেড বিজ্ঞাপন শুধুমাত্র অ্যান্ড্রয়েড অ্যাপে Google AdMob SDK-এর মাধ্যমে চলে।',
  adOffline: 'বিজ্ঞাপন দেখতে ইন্টারনেটে সংযুক্ত হন। অফলাইন খেলা স্বাভাবিকভাবেই চলবে।',
  adDismissed: 'বিজ্ঞাপন শেষ হওয়ার আগে বন্ধ হয়েছে। কোনো হিন্ট যোগ হয়নি।',
  adNoConsent: 'বিজ্ঞাপন দেখানোর আগে সম্মতি প্রয়োজন। সেটিংস থেকে পরিবর্তন করুন।',
  adLoading: 'বিজ্ঞাপন লোড হচ্ছে...',
  adLoadError: 'এই মুহূর্তে বিজ্ঞাপন লোড করা যায়নি। পরে আবার চেষ্টা করুন।',
  leaderboardEmpty: 'লিডারবোর্ডে এখনো কোনো তথ্য নেই। প্রথম হিসেবে স্কোর সিঙ্ক করুন!',
  leaderboardSignInHint: 'আপনার স্কোর প্রকাশ করতে গুগল দিয়ে সাইন ইন করুন।',
  dailyRules: 'প্রতিদিন একটি যাচাইকৃত নতুন পাজল। আপনার দৈনিক স্ট্রিক বজায় রাখুন!',
  playDaily: 'আজকের পাজল খেলুন',
  playedToday: 'আজ সম্পন্ন হয়েছে',
  difficultyLabel: {
    Easy: 'সহজ',
    Medium: 'মাঝারি',
    Hard: 'কঠিন',
    Expert: 'বিশেষজ্ঞ',
  },
};

export const I18N: Record<Language, Translations> = {
  en: EN,
  bn: BN,
};
