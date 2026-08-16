import { LanguageInfo, VoiceOption, SampleVideo } from '../types';

export const SUPPORTED_LANGUAGES: LanguageInfo[] = [
  {
    code: 'my',
    name: 'Burmese (Myanmar)',
    nativeName: 'မြန်မာဘာသာ',
    flag: '🇲🇲',
    isFeatured: true,
  },
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇺🇸',
  },
  {
    code: 'th',
    name: 'Thai',
    nativeName: 'ไทย',
    flag: '🇹🇭',
  },
  {
    code: 'vi',
    name: 'Vietnamese',
    nativeName: 'Tiếng Việt',
    flag: '🇻🇳',
  },
  {
    code: 'ja',
    name: 'Japanese',
    nativeName: '日本語',
    flag: '🇯🇵',
  },
  {
    code: 'zh',
    name: 'Chinese (Mandarin)',
    nativeName: '中文',
    flag: '🇨🇳',
  },
  {
    code: 'ko',
    name: 'Korean',
    nativeName: '한국어',
    flag: '🇰🇷',
  },
  {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    flag: '🇪🇸',
  },
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    flag: '🇫🇷',
  },
  {
    code: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    flag: '🇩🇪',
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    flag: '🇮🇳',
  },
];

export const VOICE_OPTIONS: VoiceOption[] = [
  {
    id: 'kore-female',
    name: 'Thiri (သီရိ) - Warm Female Neural Voice',
    gender: 'female',
    tone: 'Warm, clear, and natural',
    language: 'my',
    provider: 'gemini',
    geminiVoiceName: 'Kore',
  },
  {
    id: 'zephyr-female',
    name: 'May (မေ) - Professional Female Presenter',
    gender: 'female',
    tone: 'Confident, articulate, broadcast style',
    language: 'my',
    provider: 'gemini',
    geminiVoiceName: 'Zephyr',
  },
  {
    id: 'charon-male',
    name: 'Aung (အောင်) - Deep Male Broadcast Voice',
    gender: 'male',
    tone: 'Resonant, authoritative, news anchor',
    language: 'my',
    provider: 'gemini',
    geminiVoiceName: 'Charon',
  },
  {
    id: 'puck-male',
    name: 'Kyaw (ကျော်) - Friendly Male Casual Voice',
    gender: 'male',
    tone: 'Energetic, conversational, narrator',
    language: 'my',
    provider: 'gemini',
    geminiVoiceName: 'Puck',
  },
  {
    id: 'fenrir-male',
    name: 'Min (မင်း) - Expressive Male Storyteller',
    gender: 'male',
    tone: 'Dramatic, expressive, engaging',
    language: 'my',
    provider: 'gemini',
    geminiVoiceName: 'Fenrir',
  },
];

export const SAMPLE_VIDEOS: SampleVideo[] = [
  {
    id: 'tech-ai-intro',
    title: 'Future of Artificial Intelligence in Asia',
    description: 'An overview of how AI innovation is transforming daily life and global technology.',
    duration: 15,
    category: 'Technology',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
    initialLanguage: 'English',
    preloadedCues: [
      {
        id: 'cue-1',
        start: 0,
        end: 4.5,
        speaker: 'Speaker 1',
        originalText: 'Artificial intelligence is reshaping how people create, communicate, and learn across the globe.',
        translatedText: 'ဉာဏ်ရည်တု နည်းပညာသည် ကမ္ဘာတစ်ဝှမ်းတွင် လူများ ဖန်တီးပုံ၊ ဆက်သွယ်ပုံနှင့် သင်ယူပုံတို့ကို ပြန်လည်ဆန်းသစ်ပေးနေပါသည်။',
        burmesePhonetic: 'Nyan yint tu neh pyin nya thi ka ba tit wun twin'
      },
      {
        id: 'cue-2',
        start: 4.8,
        end: 9.5,
        speaker: 'Speaker 1',
        originalText: 'With instant video translation and voice dubbing, language barriers are vanishing faster than ever.',
        translatedText: 'ချက်ချင်း ဗီဒီယို ဘာသာပြန်ခြင်းနှင့် အသံသွင်းခြင်းဖြင့် ဘာသာစကား အတားအဆီးများမှာ ယခင်ကထက် ပိုမို လျင်မြန်စွာ ပျောက်ကွယ်သွားပြီ ဖြစ်သည်။',
        burmesePhonetic: 'Chet chin video bar thar pyan chin'
      },
      {
        id: 'cue-3',
        start: 9.8,
        end: 15.0,
        speaker: 'Speaker 1',
        originalText: 'Experience seamless cross-cultural video localization powered by state-of-the-art AI.',
        translatedText: 'ခေတ်မီ AI နည်းပညာဖြင့် မတူညီသော ယဉ်ကျေးမှုများအကြား ချောမွေ့စွာ ဗီဒီယို ဘာသာပြန်စကားပြော ရယူလိုက်ပါ။',
        burmesePhonetic: 'Chet mi AI neh pyin nya phint'
      }
    ]
  },
  {
    id: 'travel-myanmar-vlog',
    title: 'Bagan Temples & Golden Sunset Journey',
    description: 'Explore the ancient architectural marvels of Bagan and golden stupas of Myanmar.',
    duration: 12,
    category: 'Travel & Culture',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1548013146-72479768bbaa?auto=format&fit=crop&w=600&q=80',
    initialLanguage: 'English',
    preloadedCues: [
      {
        id: 'cue-1',
        start: 0,
        end: 5.0,
        speaker: 'Explorer',
        originalText: 'Welcome to Bagan, home to thousands of magnificent ancient Buddhist pagodas.',
        translatedText: 'ရှေးဟောင်း ဗုဒ္ဓဘာသာ စေတီပုထိုးပေါင်း ထောင်ပေါင်းများစွာ တည်ရှိရာ ပုဂံမြေမှ ကြိုဆိုပါတယ်။',
        burmesePhonetic: 'Shway hsaung Buddha bar thar say dee'
      },
      {
        id: 'cue-2',
        start: 5.2,
        end: 11.8,
        speaker: 'Explorer',
        originalText: 'Watching the sunset over the horizon here is truly an unforgettable breathtaking experience.',
        translatedText: 'ဒီနေရာမှာ မိုးကုတ်စက်ဝိုင်းပေါ် နေဝင်ချိန် ကြည့်ရှုရတာ တကယ်ကို မေ့နိုင်စရာမရှိတဲ့ အလှတရား ဖြစ်ပါတယ်။',
        burmesePhonetic: 'Dee nay yar mar nay win chain'
      }
    ]
  },
  {
    id: 'science-space-exploration',
    title: 'Deep Space Discoveries & Exoplanets',
    description: 'A captivating look into space telescope observations and distant cosmic worlds.',
    duration: 14,
    category: 'Science',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80',
    initialLanguage: 'English',
    preloadedCues: [
      {
        id: 'cue-1',
        start: 0,
        end: 6.0,
        speaker: 'Narrator',
        originalText: 'Deep space telescopes have uncovered mysterious exoplanets orbiting distant suns.',
        translatedText: 'အာကာသ ကြည့်မှန်ပြောင်းကြီးများသည် အဝေးရှိ နေမင်းများကို လှည့်ပတ်နေကြသော ဆန်းကြယ်သော ဂြိုဟ်သစ်များကို ရှာဖွေတွေ့ရှိခဲ့သည်။',
        burmesePhonetic: 'A kar tha kyi hman pyaung'
      },
      {
        id: 'cue-2',
        start: 6.2,
        end: 13.5,
        speaker: 'Narrator',
        originalText: 'Astronomers continue to scan atmosphere signatures for signs of liquid water and life.',
        translatedText: 'နက္ခတ္တဗေဒပညာရှင်များသည် ရေနှင့် သက်ရှိများ တည်ရှိနိုင်သည့် လေထု အမှတ်အသားများကို ဆက်လက် လေ့လာလျက်ရှိသည်။',
        burmesePhonetic: 'Net khet ta bay da pyin nya shin'
      }
    ]
  }
];
