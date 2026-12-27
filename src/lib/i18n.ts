export type Lang = 'ta' | 'en';

export interface Strings {
  appName: string;
  tagline: string;
  nav_home: string;
  nav_assistant: string;
  nav_weather: string;
  nav_market: string;
  nav_pest: string;
  nav_schemes: string;
  mic_hint: string;
  mic_listening: string;
  mic_idle: string;
  type_placeholder: string;
  send: string;
  replay: string;
  clear_chat: string;
  thinking: string;
  weather_title: string;
  weather_desc: string;
  market_title: string;
  market_desc: string;
  pest_title: string;
  pest_desc: string;
  schemes_title: string;
  schemes_desc: string;
  get_weather: string;
  use_my_location: string;
  search_prices: string;
  district: string;
  crop: string;
  upload_image: string;
  analyze_image: string;
  schemes_info: string;
  error_generic: string;
  error_mic: string;
  your_question: string;
  ai_answer: string;
  verified_data: string;
  ai_general: string;
  last_updated: string;
  source: string;
  min_price: string;
  max_price: string;
  modal_price: string;
  no_data: string;
  today: string;
  tomorrow: string;
  rain_7day: string;
  alerts: string;
  crop_history: string;
  general_advice: string;
  pest_upload_hint: string;
  apply_filters: string;
}

const ta: Strings = {
  appName: 'உழவர் AI',
  tagline: 'தமிழ்நாடு விவசாயிகளுக்கான குரல் உதவியாளர்',
  nav_home: 'முகப்பு',
  nav_assistant: 'குரல் உதவியாளர்',
  nav_weather: 'வானிலை',
  nav_market: 'சந்தை விலை',
  nav_pest: 'பயிர் நோய்',
  nav_schemes: 'அரசு திட்டங்கள்',
  mic_hint: 'கேள்வி கேட்க மைக்கை அழுத்துங்கள்',
  mic_listening: 'கேட்டுக்கொண்டிருக்கிறேன்...',
  mic_idle: 'மைக் தயார்',
  type_placeholder: 'அல்லது தமிழில் தட்டச்சு செய்யவும்...',
  send: 'அனுப்பு',
  replay: 'மீண்டும் கேள்',
  clear_chat: 'உரையாடலை அழி',
  thinking: 'சிந்திக்கிறேன்...',
  weather_title: 'வானிலை தகவல்',
  weather_desc: 'உங்கள் பகுதியின் தற்போதைய வானிலை, மழை முன்னறிவிப்பு',
  market_title: 'பயிர் விலை',
  market_desc: 'மாவட்டம் மற்றும் சந்தை வாரியாக நிகழ்நேர விலை',
  pest_title: 'பயிர் நோய் உதவி',
  pest_desc: 'படம் அபிலோடு செய்து நோய் கண்டறியுங்கள்',
  schemes_title: 'அரசு திட்டங்கள்',
  schemes_desc: 'PM-KISAN மற்றும் தமிழ்நாடு விவசாய திட்டங்கள்',
  get_weather: 'வானிலை பார்',
  use_my_location: 'எனது இடத்தைப் பயன்படுத்து',
  search_prices: 'விலைகளைத் தேடு',
  district: 'மாவட்டம்',
  crop: 'பயிர்',
  upload_image: 'பயிர் படத்தை அபிலோடு செய்யுங்கள்',
  analyze_image: 'படத்தை பரிசோதிக்கவும்',
  schemes_info: 'தகவல் கீழே',
  error_generic: 'மன்னிக்கவும், ஒரு பிழை ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.',
  error_mic: 'மைக்கை அணைக்க முடியவில்லை. அனுமதி தேவை.',
  your_question: 'உங்கள் கேள்வி',
  ai_answer: 'AI பதில்',
  verified_data: 'சரிபார்க்கப்பட்ட தரவு',
  ai_general: 'AI பொது ஆலோசனை',
  last_updated: 'கடைசி புதுப்பிப்பு',
  source: 'மூலம்',
  min_price: 'குறைந்த விலை',
  max_price: 'அதிக விலை',
  modal_price: 'சராசரி விலை',
  no_data: 'தரவு இல்லை',
  today: 'இன்று',
  tomorrow: 'நாளை',
  rain_7day: '7 நாள் மொத்த மழை',
  alerts: 'விவசாய எச்சரிக்கைகள்',
  crop_history: 'உரையாடல் வரலாறு',
  general_advice: 'பொது ஆலோசனை',
  pest_upload_hint: 'பாதிக்கப்பட்ட இலை அல்லது பழத்தின் தெளிவான படத்தை எடுங்கள்',
  apply_filters: 'தேடு',
};

const en: Strings = {
  appName: 'Uzhavar AI',
  tagline: 'Voice assistant for Tamil Nadu farmers',
  nav_home: 'Home',
  nav_assistant: 'Voice Assistant',
  nav_weather: 'Weather',
  nav_market: 'Market Prices',
  nav_pest: 'Crop Doctor',
  nav_schemes: 'Govt Schemes',
  mic_hint: 'Tap the mic to ask a question',
  mic_listening: 'Listening...',
  mic_idle: 'Mic ready',
  type_placeholder: 'Or type your question here...',
  send: 'Send',
  replay: 'Replay',
  clear_chat: 'Clear chat',
  thinking: 'Thinking...',
  weather_title: 'Weather Information',
  weather_desc: 'Current weather and rainfall forecast for your area',
  market_title: 'Crop Prices',
  market_desc: 'Live prices by district and market',
  pest_title: 'Pest & Disease Help',
  pest_desc: 'Upload a crop image to identify problems',
  schemes_title: 'Government Schemes',
  schemes_desc: 'PM-KISAN and Tamil Nadu agricultural schemes',
  get_weather: 'Get Weather',
  use_my_location: 'Use my location',
  search_prices: 'Search prices',
  district: 'District',
  crop: 'Crop',
  upload_image: 'Upload crop image',
  analyze_image: 'Analyze image',
  schemes_info: 'Information below',
  error_generic: 'Sorry, something went wrong. Please try again.',
  error_mic: 'Could not access microphone. Permission needed.',
  your_question: 'Your question',
  ai_answer: 'AI answer',
  verified_data: 'Verified data',
  ai_general: 'AI general advice',
  last_updated: 'Last updated',
  source: 'Source',
  min_price: 'Min price',
  max_price: 'Max price',
  modal_price: 'Modal price',
  no_data: 'No data',
  today: 'Today',
  tomorrow: 'Tomorrow',
  rain_7day: '7-day total rain',
  alerts: 'Farmer alerts',
  crop_history: 'Conversation history',
  general_advice: 'General advice',
  pest_upload_hint: 'Take a clear photo of the affected leaf or fruit',
  apply_filters: 'Search',
};

export const strings: Record<Lang, Strings> = { ta, en };
