// UI strings for English and Arabic. Every user-visible string lives here so
// the two languages cannot drift apart (a test asserts key parity).
// Arabic is clear Modern Standard Arabic with an Egyptian-friendly tone.

export type Lang = 'en' | 'ar';

export const dirFor = (lang: Lang): 'ltr' | 'rtl' => (lang === 'ar' ? 'rtl' : 'ltr');

const en = {
  appTitle: 'Delta Build Cup AI Assistant',
  tagline: 'The Ultimate Tech Project Competition',
  slogan: 'Build your project. Let the community discover it. Prove your engineering.',
  intro:
    'Ask anything about DELTA BUILD CUP — eligibility, stages, rules, timeline. Answers come from ' +
    'verified data extracted from the official site, and anything not yet confirmed is labelled as such.',
  officialSite: 'Official site',
  dataNote: 'Data verified from the official site on 2026-12-29. Re-check the site for updates.',
  languageToggle: 'العربية',
  languageToggleLabel: 'Switch language to Arabic',

  walletTitle: 'Your AI account',
  walletChecking: 'Checking for your AI wallet…',
  walletDisconnected: 'Not connected. Connect your own AI account to chat — answers run on your account, and this site never sees your credentials.',
  walletNoWallet: 'No AI wallet found in this browser. You can sign in with a supported AI account instead.',
  walletConnecting: 'Connecting…',
  walletSigningIn: 'Signing in…',
  walletConnected: 'Connected',
  walletError: 'Connection problem',
  connect: 'Connect AI account',
  disconnect: 'Disconnect',
  providerLabel: 'Provider',
  modelLabel: 'Model',

  setupTitle: 'Site key not configured',
  setupBody:
    'This deployment has no TensorPass site key yet, so wallet connection and chat are disabled — ' +
    'nothing here is simulated. The event information below is fully available. The site owner can ' +
    'enable chat by generating a key (npx @tensorpass/aiconnect site-key <domain>) and setting ' +
    'VITE_AICONNECT_SITE_KEY. See the README.',
  setupButton: 'Why is chat disabled?',

  chatTitle: 'Ask the assistant',
  chatPlaceholder: 'Ask about eligibility, stages, rules…',
  chatPlaceholderSetup: 'Chat is disabled until the site key is configured',
  chatPlaceholderConnect: 'Connect your AI account to ask a question',
  send: 'Send',
  stop: 'Stop',
  busy: 'Answering…',
  you: 'You',
  assistant: 'Assistant',
  toolUsed: 'Checked',
  suggestedTitle: 'Try asking',
  suggestions: [
    'Who can participate, and how big can my team be?',
    'Can I enter an existing project that does not use AWS?',
    'How are the five finalists selected?',
    'When does registration open, and where is the Grand Finale?',
    'Am I eligible as a student with a team of three and a prototype?',
  ],
  chatEmpty: 'No questions yet. Pick a suggestion or type your own — in Arabic or English.',
  chatError: 'Something went wrong with that answer. Please try again.',
  resetChat: 'Clear conversation',

  infoTitle: 'Event information',
  infoIntro: 'Every fact below carries its status. “Not yet confirmed” means the official site itself hedges it (proposed, pending, or coming soon) or has not published it.',
  confirmed: 'Confirmed',
  unconfirmed: 'Not yet confirmed',
  source: 'Source',
  stagesTitle: 'The five stages',
  faqTitle: 'Official FAQ',
  keyFactsTitle: 'At a glance',
  factOrganizer: 'Organizer',
  factOrganizerValue: 'AWS User Group Damanhour',
  factParticipants: 'Target participants',
  factParticipantsValue: '100 (a target, not a cap)',
  factShortlisted: 'Shortlisted projects',
  factFinalists: 'Finalist teams',
  factTeam: 'Team size',
  factTeamValue: 'Individual, or a team of up to 4',
  factDates: 'Announced window',
  factDatesValue: '15 March – 3 April 2027 (Coming Soon — not final)',
  factVenue: 'Grand Finale location',
  factVenueValue: 'Alexandria, Egypt — proposed, venue pending confirmation',
  factRegistration: 'Registration',
  factRegistrationValue: 'Not open yet (Coming Soon)',
  stageNames: [
    'Stage 1 — Video Showcase',
    'Stage 2 — Community Voting',
    'Stage 3 — Project Evaluation',
    'Stage 4 — AWS Architecture Challenge',
    'Stage 5 — Grand Finale (in person)',
  ],
  stageDescriptions: [
    'Introduce yourself and your project in a video of up to two minutes.',
    'The community votes for its favorites; the ten projects with the highest valid vote counts advance.',
    'Shortlisted participants share detailed project information. 80% expert jury + 20% community voting determine the five finalists.',
    'Finalists design an AWS architecture balancing security, scalability, reliability, and cost. No rebuild or deployment on AWS is required.',
    'Five finalist teams present live demos and architectures to technical experts and a live audience, with awards and networking.',
  ],
  footerNote:
    'Unofficial assistant built with TensorPass AI Connect. It answers only from verified public ' +
    'information and never invents dates, venues, prizes, or affiliations.',
};

export type Strings = typeof en;

const ar: Strings = {
  appTitle: 'مساعد Delta Build Cup الذكي',
  tagline: 'مسابقة المشاريع التقنية الأقوى',
  slogan: 'ابنِ مشروعك، وخَلّي المجتمع يكتشفه، وأثبت شغلك الهندسي.',
  intro:
    'اسأل عن أي حاجة تخص DELTA BUILD CUP — شروط المشاركة، المراحل، القواعد، والمواعيد. ' +
    'الإجابات جاية من بيانات موثّقة من الموقع الرسمي، وأي حاجة لسه مش مؤكدة هتلاقيها متعلّمة بوضوح.',
  officialSite: 'الموقع الرسمي',
  dataNote: 'البيانات موثّقة من الموقع الرسمي بتاريخ 2026-12-29. راجع الموقع الرسمي لأي تحديثات.',
  languageToggle: 'English',
  languageToggleLabel: 'التبديل إلى اللغة الإنجليزية',

  walletTitle: 'حساب الذكاء الاصطناعي بتاعك',
  walletChecking: 'بندوّر على محفظة الذكاء الاصطناعي…',
  walletDisconnected: 'مش متصل. وصّل حساب الذكاء الاصطناعي بتاعك عشان تتكلم مع المساعد — الإجابات بتشتغل على حسابك، والموقع ده عمره ما بيشوف بيانات دخولك.',
  walletNoWallet: 'مفيش محفظة ذكاء اصطناعي في المتصفح ده. تقدر تسجّل دخول بحساب ذكاء اصطناعي مدعوم بدل كده.',
  walletConnecting: 'جارٍ الاتصال…',
  walletSigningIn: 'جارٍ تسجيل الدخول…',
  walletConnected: 'متصل',
  walletError: 'مشكلة في الاتصال',
  connect: 'وصّل حساب الذكاء الاصطناعي',
  disconnect: 'قطع الاتصال',
  providerLabel: 'المزوّد',
  modelLabel: 'النموذج',

  setupTitle: 'مفتاح الموقع لسه مش مهيّأ',
  setupBody:
    'النسخة دي لسه من غير مفتاح موقع TensorPass، فالاتصال بالمحفظة والمحادثة متعطّلين — ' +
    'ومفيش أي حاجة هنا محاكاة أو تمثيل. معلومات المسابقة اللي تحت متاحة بالكامل. ' +
    'صاحب الموقع يقدر يفعّل المحادثة بإنشاء مفتاح (npx @tensorpass/aiconnect site-key <domain>) ' +
    'وضبط VITE_AICONNECT_SITE_KEY. شوف ملف README.',
  setupButton: 'ليه المحادثة متعطّلة؟',

  chatTitle: 'اسأل المساعد',
  chatPlaceholder: 'اسأل عن شروط المشاركة أو المراحل أو القواعد…',
  chatPlaceholderSetup: 'المحادثة متعطّلة لحد ما مفتاح الموقع يتهيّأ',
  chatPlaceholderConnect: 'وصّل حساب الذكاء الاصطناعي بتاعك عشان تسأل',
  send: 'إرسال',
  stop: 'إيقاف',
  busy: 'بيجاوب…',
  you: 'أنت',
  assistant: 'المساعد',
  toolUsed: 'تم التحقق من',
  suggestedTitle: 'جرّب تسأل',
  suggestions: [
    'مين يقدر يشارك، وفريقي ممكن يكون كام واحد؟',
    'أقدر أشارك بمشروع موجود أصلًا ومش بيستخدم AWS؟',
    'إزاي بيتم اختيار الخمس فرق اللي هتوصل للنهائي؟',
    'التسجيل هيفتح إمتى، والنهائي الكبير هيكون فين؟',
    'أنا طالب ومعايا فريق من 3 ونموذج أولي، هل أنا مؤهل للمشاركة؟',
  ],
  chatEmpty: 'لسه مفيش أسئلة. اختار سؤال جاهز أو اكتب سؤالك — بالعربي أو بالإنجليزي.',
  chatError: 'حصلت مشكلة في الإجابة دي. جرّب تاني من فضلك.',
  resetChat: 'مسح المحادثة',

  infoTitle: 'معلومات المسابقة',
  infoIntro: 'كل معلومة تحت مكتوب جنبها حالتها. «لسه مش مؤكد» معناها إن الموقع الرسمي نفسه كاتبها بصيغة مقترحة أو قيد التأكيد أو «قريبًا»، أو إنه لسه ما نشرهاش.',
  confirmed: 'مؤكد',
  unconfirmed: 'لسه مش مؤكد',
  source: 'المصدر',
  stagesTitle: 'المراحل الخمسة',
  faqTitle: 'الأسئلة الشائعة الرسمية',
  keyFactsTitle: 'نظرة سريعة',
  factOrganizer: 'المنظّم',
  factOrganizerValue: 'AWS User Group Damanhour',
  factParticipants: 'عدد المشاركين المستهدف',
  factParticipantsValue: '100 (هدف، مش حد أقصى)',
  factShortlisted: 'المشاريع اللي هتتأهل للقائمة القصيرة',
  factFinalists: 'الفرق اللي هتوصل للنهائي',
  factTeam: 'حجم الفريق',
  factTeamValue: 'فردي، أو فريق لحد 4 أفراد',
  factDates: 'الفترة المعلنة',
  factDatesValue: '15 مارس – 3 أبريل 2027 (قريبًا — لسه مش نهائية)',
  factVenue: 'مكان النهائي الكبير',
  factVenueValue: 'الإسكندرية، مصر — مقترح، والمكان لسه قيد التأكيد',
  factRegistration: 'التسجيل',
  factRegistrationValue: 'لسه ما فتحش (قريبًا)',
  stageNames: [
    'المرحلة 1 — عرض فيديو',
    'المرحلة 2 — تصويت المجتمع',
    'المرحلة 3 — تقييم المشاريع',
    'المرحلة 4 — تحدي معمارية AWS',
    'المرحلة 5 — النهائي الكبير (حضوري)',
  ],
  stageDescriptions: [
    'عرّف بنفسك وبمشروعك في فيديو لحد دقيقتين.',
    'المجتمع بيصوّت لمشاريعه المفضلة، وأعلى 10 مشاريع في عدد الأصوات الصحيحة بتتأهل.',
    'المشاركون المتأهلون بيشاركوا معلومات تفصيلية عن مشاريعهم. 80% لجنة خبراء + 20% تصويت مجتمع بيحددوا الخمس فرق النهائية.',
    'الفرق النهائية بتصمّم معمارية AWS توازن بين الأمان وقابلية التوسع والاعتمادية والتكلفة. مفيش أي إلزام بإعادة بناء المشروع أو نشره على AWS.',
    'خمس فرق نهائية بتقدّم عروض حية ومعماريات قدام خبراء تقنيين وجمهور حي، مع جوائز وتواصل مهني.',
  ],
  footerNote:
    'مساعد غير رسمي مبني بـ TensorPass AI Connect. بيجاوب بس من معلومات عامة موثّقة، ' +
    'وعمره ما بيخترع مواعيد أو أماكن أو جوائز أو انتماءات.',
};

export const strings: Record<Lang, Strings> = { en, ar };
