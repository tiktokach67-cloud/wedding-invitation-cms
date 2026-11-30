let config = null;
let isDirty = false;
let pendingUploadCallback = null;
let activeTab = 'envelope';
let lang = localStorage.getItem('admin_lang') || 'km';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

const I18N = {
  km: {
    docTitle: 'ផ្ទាំងគ្រប់គ្រង · កែសម្រួលធៀបការ',
    langToggle: 'EN / ខ្មែរ',
    brandKicker: 'ប្រព័ន្ធគ្រប់គ្រងធៀបការ',
    brandTitle: 'ផ្ទាំងគ្រប់គ្រង',
    tabEnvelope: '📁 ១. ស្រោមសំបុត្រដំបូង',
    tabTrifold: '📁 ២. កាតបើក ៣ ផ្នែក',
    tabHero: '📁 ៣. ក្របធៀបការធំ (Hero)',
    tabCard: '📁 ៤. សន្លឹកធៀបការ',
    tabCouple: '📁 ៥. គូស្វាមី និងរាប់ថយក្រោយ',
    tabProgramme: '📁 ៦. កម្មវិធីសិរីមង្គល',
    tabStory: '📁 ៧. ដំណើររឿង',
    tabPond: '📁 ៨. ស្រះឈូក',
    tabGallery: '📁 ៩. វិចិត្រសាលរូបភាព',
    tabVenue: '📁 ១០. ទីតាំង និងផែនទី',
    tabGift: '📁 ១១. ចំណងដៃ និងពាក្យអរគុណ',
    tabSettings: '📁 ១២. បទចម្រៀង និងគណនី',
    openLive: 'បើកមើលធៀបការផ្ទាល់ ↗',
    signOut: 'ចាកចេញ',
    resetAll: 'កំណត់ឡើងវិញដូចដើម',
    toggleReview: 'បិទ/បើក Review',
    saveChanges: 'រក្សាទុក និង Review',
    reviewTitle: 'មើលលទ្ធផលផ្ទាល់ (Live Review)',
    revMobile: 'ទូរស័ព្ទ',
    revDesktop: 'កុំព្យូទ័រ',
    statusDirty: 'មានការកែប្រែមិនទាន់រក្សាទុក',
    statusSaved: 'បានរក្សាទុករួចរាល់',
    btnShow: 'បង្ហាញលើធៀប',
    btnHide: 'លាក់ផ្នែកនេះ',
    envTitle: 'ស្រោមសំបុត្រដំបូង (មុនពេលបើក)',
    envSub: 'កែប្រែអក្សរកាត់គូស្វាមី និងសារលើស្រោមសំបុត្រមុនពេលភ្ញៀវចុចត្រាបើក។',
    groomInitKm: 'អក្សរកាត់កូនកំលោះ (ខ្មែរ)',
    brideInitKm: 'អក្សរកាត់កូនក្រមុំ (ខ្មែរ)',
    groomInitEn: 'អក្សរកាត់កូនកំលោះ (អង់គ្លេស)',
    brideInitEn: 'អក្សរកាត់កូនក្រមុំ (អង់គ្លេស)',
    frontKickerKm: 'ចំណងជើងខាងលើ (ខ្មែរ)',
    frontKickerEn: 'ចំណងជើងខាងលើ (អង់គ្លេស)',
    frontSubKm: 'ចំណងជើងរងខាងលើ (ខ្មែរ)',
    frontSubEn: 'ចំណងជើងរងខាងលើ (អង់គ្លេស)',
    frontInviteKm: 'ពាក្យគោរពអញ្ជើញ (ខ្មែរ)',
    frontInviteEn: 'ពាក្យគោរពអញ្ជើញ (អង់គ្លេស)',
    frontGuestKm: 'ឈ្មោះភ្ញៀវលំនាំដើម (ខ្មែរ)',
    frontGuestEn: 'ឈ្មោះភ្ញៀវលំនាំដើម (អង់គ្លេស)',
    frontTapKm: 'សារណែនាំចុចបើក (ខ្មែរ)',
    frontTapEn: 'សារណែនាំចុចបើក (អង់គ្លេស)',
    trifoldCenterTitle: 'កាតបើក ៣ ផ្នែក · ផ្ទាំងកណ្តាល',
    trifoldCenterSub: 'កែប្រែចំណងជើង ឈ្មោះកាត់គូស្វាមី និងពាក្យអញ្ជើញនៅផ្ទាំងកណ្តាល។',
    trifoldRightTitle: 'ផ្ទាំងខាងស្តាំ · ផែនទី និងលេខទូរស័ព្ទ',
    trifoldRightSub: 'កែប្រែចំណងជើងលេខទូរស័ព្ទ ស្លាកផ្ទះកម្មវិធី និងលេខទូរស័ព្ទម្ចាស់កម្មវិធី។',
    contactHeadingKm: 'ចំណងជើងលេខទូរស័ព្ទ (ខ្មែរ)',
    contactHeadingEn: 'ចំណងជើងលេខទូរស័ព្ទ (អង់គ្លេស)',
    trifoldLeftTitle: 'ផ្ទាំងខាងឆ្វេង · កម្មវិធីសិរីមង្គល',
    trifoldLeftSub: 'ផ្ទាំងខាងឆ្វេងទាញទិន្នន័យពីកម្មវិធីសិរីមង្គលដោយស្វ័យប្រវត្តិ។',
    editFullProgramme: 'កែប្រែកម្មវិធីពេញលេញ →',
    heroEditTitle: 'ក្របធៀបការធំ (Hero Cover)',
    heroEditSub: 'កែប្រែឈ្មោះមាសធំ អក្សរលើក្រប និងរូបភាពផ្ទៃខាងក្រោយ។',
    heroGroomOverride: 'ឈ្មោះមាសធំ - កូនកំលោះ (ទុកទទេដើម្បីប្រើឈ្មោះដើម)',
    heroBrideOverride: 'ឈ្មោះមាសធំ - កូនក្រមុំ (ទុកទទេដើម្បីប្រើឈ្មោះដើម)',
    heroScrollKm: 'សារណែនាំរំកិលចុះ (ខ្មែរ)',
    heroScrollEn: 'សារណែនាំរំកិលចុះ (អង់គ្លេស)',
    heroImgTitle: 'រូបភាពផ្ទៃខាងក្រោយក្របធៀបការធំ',
    heroImgSub: 'ផ្ទុកឡើងរូបភាពថ្មីសម្រាប់អេក្រង់កុំព្យូទ័រ និងទូរស័ព្ទ។',
    ogCardTitle: 'រូបភាពតំណភ្ជាប់ (Telegram / Facebook Thumbnail)',
    ogCardSub: 'រូបភាព និងចំណងជើងដែលបង្ហាញពេលផ្ញើតំណភ្ជាប់តាម Telegram ឬ Facebook (ទុកទទេដើម្បីប្រើរូប Hero ស្វ័យប្រវត្តិ)។',
    ogTitleLabel: 'ចំណងជើងពេលផ្ញើតំណ (OG Title)',
    ogDescLabel: 'ការពិពណ៌នាពេលផ្ញើតំណ (OG Description)',
    cardSectionTitle: 'សន្លឹកធៀបការផ្លូវការ',
    cardSectionSub: 'កែប្រែឈ្មោះមាតាបិតា ឈ្មោះកូនប្រុស-ស្រី ខ្លឹមសារអញ្ជើញ និងរូបភាពស៊ុមកោង។',
    cardPhotoTitle: 'រូបភាពស៊ុមកោងក្បែរសន្លឹកធៀបការ',
    groomKm: 'ឈ្មោះកូនកំលោះ (ខ្មែរ)',
    groomEn: 'ឈ្មោះកូនកំលោះ (អង់គ្លេស)',
    brideKm: 'ឈ្មោះកូនក្រមុំ (ខ្មែរ)',
    brideEn: 'ឈ្មោះកូនក្រមុំ (អង់គ្លេស)',
    groomFatherKm: 'ឪពុកកូនកំលោះ (ខ្មែរ)',
    groomFatherEn: 'ឪពុកកូនកំលោះ (អង់គ្លេស)',
    groomMotherKm: 'ម្តាយកូនកំលោះ (ខ្មែរ)',
    groomMotherEn: 'ម្តាយកូនកំលោះ (អង់គ្លេស)',
    brideFatherKm: 'ឪពុកកូនក្រមុំ (ខ្មែរ)',
    brideFatherEn: 'ឪពុកកូនក្រមុំ (អង់គ្លេស)',
    brideMotherKm: 'ម្តាយកូនក្រមុំ (ខ្មែរ)',
    brideMotherEn: 'ម្តាយកូនក្រមុំ (អង់គ្លេស)',
    cardWhenKm: 'កថាខណ្ឌ "ពេលវេលា និងទីកន្លែង" (ខ្មែរ)',
    cardWhenEn: 'កថាខណ្ឌ "ពេលវេលា និងទីកន្លែង" (អង់គ្លេស)',
    coupleSectionTitle: 'ផ្នែកគូស្វាមីភរិយា',
    coupleSectionSub: 'កែប្រែអត្ថបទ និងរូបភាពគូស្វាមីភរិយានៅកណ្តាល។',
    countdownSectionTitle: 'កាលបរិច្ឆេទ និងនាឡិការាប់ថយក្រោយ',
    countdownSectionSub: 'កំណត់ថ្ងៃរៀបការ និងពាក្យជូនពរផ្ទៃខាងក្រោយ។',
    weddingDate: 'ថ្ងៃ និងម៉ោងរៀបការ (កម្ពុជា UTC+7)',
    lunarKm: 'ថ្ងៃចន្ទគតិ (ខ្មែរ)',
    lunarEn: 'ថ្ងៃចន្ទគតិ (អង់គ្លេស)',
    progTitle: 'កម្មវិធីសិរីមង្គលអាពាហ៍ពិពាហ៍',
    progSub: 'កែប្រែម៉ោង និងលំដាប់ពិធីសម្រាប់ថ្ងៃទី១ និងថ្ងៃទី២។',
    addDay: '+ បន្ថែមថ្ងៃកម្មវិធី',
    progCardTitleKm: 'ចំណងជើងកាតកម្មវិធី (ខ្មែរ)',
    progCardTitleEn: 'ចំណងជើងកាតកម្មវិធី (អង់គ្លេស)',
    dayHeadingKm: 'ចំណងជើងថ្ងៃ (ខ្មែរ)',
    dayHeadingEn: 'ចំណងជើងថ្ងៃ (អង់គ្លេស)',
    addCeremony: '+ បន្ថែមកម្មវិធី',
    removeDay: 'លុបថ្ងៃនេះ',
    timeCol: 'ម៉ោង',
    periodKm: 'ពេល (ខ្មែរ)',
    periodEn: 'AM/PM',
    ceremonyKm: 'ពិធី (ខ្មែរ)',
    ceremonyEn: 'ពិធី (អង់គ្លេស)',
    highlightRow: 'រំលេចពណ៌',
    storyCardTitle: 'រូបភាពដំណើររឿងផ្តេក',
    storyCardSub: 'កែប្រែចំណងជើង រូបភាព និងសមាមាត្ររូបភាព។',
    addStory: '+ បន្ថែមរូបដំណើររឿង',
    pondSectionTitle: 'ស្រះឈូកបណ្ដែតប្រទីប',
    pondSectionSub: 'កែប្រែអត្ថបទ និងរូបភាពផ្ទៃទឹកបណ្ដែតប្រទីប។',
    galleryCardTitle: 'វិចិត្រសាលរូបភាព',
    galleryCardSub: 'ផ្ទុកឡើងរូបភាពថ្មី (អាចរើសច្រើនសន្លឹកព្រមគ្នា) ជំនួសរូបភាព ឬលុបរូបភាព។',
    uploadGallery: '+ ផ្ទុកឡើងរូបភាពវិចិត្រសាល',
    venueCardTitle: 'ឈ្មោះទីកន្លែង និងអាសយដ្ឋាន',
    venueCardSub: 'កែប្រែឈ្មោះទីកន្លែងលើក្រប ផ្នែកទីតាំង និងប្រតិទិន។',
    venueNameKm: 'ឈ្មោះទីកន្លែង (ខ្មែរ)',
    venueNameEn: 'ឈ្មោះទីកន្លែង (អង់គ្លេស)',
    venueAddrKm: 'អាសយដ្ឋានពេញ (ខ្មែរ)',
    venueAddrEn: 'អាសយដ្ឋានពេញ (អង់គ្លេស)',
    venueNoteKm: 'កំណត់សម្គាល់ទីតាំង (ខ្មែរ - ជាជម្រើស)',
    venueNoteEn: 'កំណត់សម្គាល់ទីតាំង (អង់គ្លេស - ជាជម្រើស)',
    houseLabelKm: 'ស្លាកសញ្ញាទីតាំងលើផែនទី (ខ្មែរ)',
    houseLabelEn: 'ស្លាកសញ្ញាទីតាំងលើផែនទី (អង់គ្លេស)',
    gmapsTitle: 'កូអរដោនេ Google Maps និងផែនទីផ្ទាល់',
    gmapsSub: 'បិទភ្ជាប់តំណភ្ជាប់ Google Maps ដើម្បីទាញយកកូអរដោនេដោយស្វ័យប្រវត្តិ។',
    gmapsPasteLabel: 'ទាញយកកូអរដោនេពីតំណភ្ជាប់ Google Maps',
    extractLatLng: 'ទាញយកកូអរដោនេ',
    latLabel: 'រយៈទទឹង (Latitude)',
    lngLabel: 'រយៈបណ្តោយ (Longitude)',
    mapsBtnUrl: 'តំណភ្ជាប់ប៊ូតុងបើក Google Maps',
    customMapTitle: 'រូបភាពផែនទីផ្ទាល់ខ្លួន (ជាជម្រើស)',
    customMapSub: 'ទុកទទេដើម្បីប្រើផែនទីគំនូរដើម ឬផ្ទុកឡើងរូបភាពផែនទីផ្ទាល់ខ្លួន។',
    uploadMapImg: 'ផ្ទុកឡើងរូបផែនទី',
    useDefaultMap: 'ប្រើផែនទីគំនូរដើម',
    customMapUrl: 'តំណ URL រូបភាពផែនទីផ្ទាល់ខ្លួន',
    contactsTitle: 'លេខទូរស័ព្ទម្ចាស់កម្មវិធី',
    contactsSub: 'បង្ហាញលើសន្លឹកធៀបការ និងផ្នែកទីតាំង។',
    addContact: '+ បន្ថែមលេខទូរស័ព្ទ',
    giftQrTitle: 'ចំណងដៃ (KHQR / ABA Pay)',
    giftQrSub: 'កែប្រែអត្ថបទ រូបភាព KHQR / ABA Pay QR និងឈ្មោះគណនី។',
    addGift: '+ បន្ថែមកាត QR',
    thanksTitle: 'ពាក្យអរគុណ (បាតទំព័រ)',
    thanksSub: 'កែប្រែសារថ្លែងអំណរគុណនៅផ្នែកខាងក្រោមនៃធៀបការ។',
    musicCardTitle: 'បទចម្រៀងផ្ទៃខាងក្រោយ',
    musicCardSub: 'ផ្ទុកឡើងឯកសារបទចម្រៀង (.mp3, .m4a, .wav, .ogg) ឬបិទភ្ជាប់តំណ URL បទចម្រៀង។',
    musicUrlLabel: 'តំណ URL បទចម្រៀង',
    uploadSong: 'ផ្ទុកឡើងបទចម្រៀង (.mp3 / .m4a)',
    useDefaultChime: 'ប្រើសំឡេងភ្លេងដើម (Built-in Chime)',
    audioPreviewLabel: 'សាកល្បងស្តាប់បទចម្រៀង',
    secCardTitle: 'គណនីអ្នកគ្រប់គ្រង និងពាក្យសម្ងាត់',
    secCardSub: 'ផ្លាស់ប្តូរឈ្មោះអ្នកប្រើប្រាស់ ឬពាក្យសម្ងាត់សម្រាប់ចូលប្រើប្រាស់ផ្ទាំងគ្រប់គ្រងនេះ។',
    secUser: 'ឈ្មោះអ្នកប្រើប្រាស់',
    secCurrPass: 'ពាក្យសម្ងាត់បច្ចុប្បន្ន (ចាំបាច់ដើម្បីរក្សាទុក)',
    secNewPass: 'ពាក្យសម្ងាត់ថ្មី (ទុកទទេដើម្បីរក្សាពាក្យសម្ងាត់ចាស់)',
    secConfirmPass: 'បញ្ជាក់ពាក្យសម្ងាត់ថ្មី',
    secSubmit: 'រក្សាទុកឈ្មោះ និងពាក្យសម្ងាត់',
    displayPhone: 'លេខទូរស័ព្ទបង្ហាញ',
    telLink: 'តំណទូរស័ព្ទ (ឧ. +855967717278)',
    remove: 'លុប',
    upload: 'ផ្ទុកឡើង',
    replace: 'ផ្លាស់ប្តូរ',
    del: 'លុប',
    bankTitle: 'ឈ្មោះធនាគារ',
    accountName: 'ឈ្មោះម្ចាស់គណនី',
    labelKm: 'ស្លាក (ខ្មែរ)',
    labelEn: 'ស្លាក (អង់គ្លេស)',
    uploadQr: 'ផ្ទុកឡើង QR',
    slideLabel: 'ស្លាយទី #',
    captionKm: 'ចំណងជើង (ខ្មែរ)',
    captionEn: 'ចំណងជើង (អង់គ្លេស)',
    aspectRatio: 'សមាមាត្ររូបភាព',
    arLand: '3/2 (ផ្តេក)',
    arPort: '2/3 (បញ្ឈរ)',
    vOffset: 'ទីតាំងបញ្ឈរ',
    vCenter: 'កណ្តាល',
    vUp: 'ឡើងលើ',
    vDown: 'ចុះក្រោម',
    uploading: 'កំពុងផ្ទុកឡើងរូបភាព...',
    uploadedToast: 'ផ្ទុកឡើងរួចរាល់! ចុច "រក្សាទុក និង Review" ដើម្បីអនុវត្ត។',
    uploadingAudio: 'កំពុងផ្ទុកឡើងបទចម្រៀង...',
    uploadedAudioToast: 'ផ្ទុកឡើងបទចម្រៀងរួចរាល់! ចុច "រក្សាទុក និង Review" ដើម្បីអនុវត្ត។',
    savedToast: 'បានរក្សាទុក និងផ្ទុក Review ថ្មីរួចរាល់!',
    resetConfirm: 'តើអ្នកប្រាកដជាចង់កំណត់ឈ្មោះ ទីតាំង និងរូបភាពទាំងអស់ត្រឡប់ទៅលំនាំដើមវិញមែនទេ?',
    resetToast: 'បានកំណត់ត្រឡប់ទៅលំនាំដើមវិញរួចរាល់។',
    passMismatch: 'ពាក្យសម្ងាត់ថ្មីមិនត្រូវគ្នាទេ។',
    badMapsLink: 'មិនអាចរកឃើញកូអរដោនេក្នុងតំណភ្ជាប់នេះទេ។',
    extractedCoords: 'ទាញយកកូអរដោនេបានជោគជ័យ៖ ',
    slots: {
      heroDesktop: ['រូបភាពក្របមុខ (កុំព្យូទ័រ)', 'រូបភាពផ្តេកពេញអេក្រង់លើកុំព្យូទ័រ'],
      heroMobile: ['រូបភាពក្របមុខ (ទូរស័ព្ទ)', 'រូបភាពបញ្ឈរលើអេក្រង់ទូរស័ព្ទ'],
      ogImage: ['រូបភាពតំណភ្ជាប់ (Thumbnail)', 'បង្ហាញពេលផ្ញើតំណតាម Telegram / Facebook (1200×630)'],
      words: ['រូបភាពកាតអញ្ជើញ', 'រូបភាពស៊ុមកោងក្បែរសន្លឹកធៀបការ'],
      couple: ['រូបភាពគូស្វាមីភរិយា', 'រូបភាពគូស្វាមីភរិយានៅកណ្តាល'],
      pondPortrait: ['រូបភាពស្រះឈូក (បញ្ឈរ)', 'រូបភាពផ្ទៃទឹកសម្រាប់អេក្រង់បញ្ឈរ'],
      pondLandscape: ['រូបភាពស្រះឈូក (ផ្តេក)', 'រូបភាពផ្ទៃទឹកសម្រាប់អេក្រង់កុំព្យូទ័រ']
    }
  },
  en: {
    docTitle: 'Admin Dashboard · Wedding Invitation Editor',
    langToggle: 'ខ្មែរ / EN',
    brandKicker: 'Wedding CMS',
    brandTitle: 'Admin Dashboard',
    tabEnvelope: '📁 1. Front Envelope',
    tabTrifold: '📁 2. 3-Fold Card',
    tabHero: '📁 3. Hero Cover',
    tabCard: '📁 4. Invitation Card',
    tabCouple: '📁 5. Couple & Countdown',
    tabProgramme: '📁 6. Programme',
    tabStory: '📁 7. Story',
    tabPond: '📁 8. Lotus Pond',
    tabGallery: '📁 9. Photo Gallery',
    tabVenue: '📁 10. Venue & Map',
    tabGift: '📁 11. Gift & Thank You',
    tabSettings: '📁 12. Song & Account',
    openLive: 'Open Live Invitation ↗',
    signOut: 'Sign Out',
    resetAll: 'Reset All to Defaults',
    toggleReview: 'Toggle Review',
    saveChanges: 'Save & Review',
    reviewTitle: 'Live Review',
    revMobile: 'Mobile',
    revDesktop: 'Desktop',
    statusDirty: 'Unsaved changes',
    statusSaved: 'All changes saved',
    btnShow: 'Visible on Site',
    btnHide: 'Hidden on Site',
    envTitle: 'Front Envelope (Before Opening)',
    envSub: 'Edit the envelope monogram initials and text shown before guests tap the wax seal.',
    groomInitKm: 'Groom Initial / Shortcut (Khmer)',
    brideInitKm: 'Bride Initial / Shortcut (Khmer)',
    groomInitEn: 'Groom Initial (English)',
    brideInitEn: 'Bride Initial (English)',
    frontKickerKm: 'Top Heading (Khmer)',
    frontKickerEn: 'Top Heading (English)',
    frontSubKm: 'Top Subtitle (Khmer)',
    frontSubEn: 'Top Subtitle (English)',
    frontInviteKm: 'Invite Line (Khmer)',
    frontInviteEn: 'Invite Line (English)',
    frontGuestKm: 'Default Guest Label (Khmer)',
    frontGuestEn: 'Default Guest Label (English)',
    frontTapKm: 'Tap Seal Hint (Khmer)',
    frontTapEn: 'Tap Seal Hint (English)',
    trifoldCenterTitle: '3-Fold Card · Center Panel',
    trifoldCenterSub: 'Edit the heading, couple initials, and invite line on the center panel.',
    trifoldRightTitle: 'Right Wing · Map & Contacts',
    trifoldRightSub: 'Edit the contact heading, map house label, and host phone numbers.',
    contactHeadingKm: 'Contact Heading (Khmer)',
    contactHeadingEn: 'Contact Heading (English)',
    trifoldLeftTitle: 'Left Wing · Wedding Programme',
    trifoldLeftSub: 'The left wing automatically displays your Wedding Programme.',
    editFullProgramme: 'Edit Full Programme →',
    heroEditTitle: 'Hero Cover Section',
    heroEditSub: 'Edit the large gold couple display names, scroll cue, and hero background photos.',
    heroGroomOverride: 'Large Gold Groom Name (optional override)',
    heroBrideOverride: 'Large Gold Bride Name (optional override)',
    heroScrollKm: 'Scroll Cue Text (Khmer)',
    heroScrollEn: 'Scroll Cue Text (English)',
    heroImgTitle: 'Hero Cover Background Photos',
    heroImgSub: 'Upload or paste URLs for desktop and mobile hero background images.',
    ogCardTitle: 'Link Share Thumbnail (Telegram / Facebook)',
    ogCardSub: 'Thumbnail image and title shown when sharing the link on Telegram or Facebook (defaults to your Hero Desktop image if left blank).',
    ogTitleLabel: 'Share Title (OG Title)',
    ogDescLabel: 'Share Description (OG Description)',
    cardSectionTitle: 'Formal Invitation Card',
    cardSectionSub: 'Edit parents, full couple names, formal invitation wording, and the arched portrait photo.',
    cardPhotoTitle: 'Arched Portrait Photo',
    groomKm: 'Groom Name (Khmer)',
    groomEn: 'Groom Name (English)',
    brideKm: 'Bride Name (Khmer)',
    brideEn: 'Bride Name (English)',
    groomFatherKm: "Groom's Father (Khmer)",
    groomFatherEn: "Groom's Father (English)",
    groomMotherKm: "Groom's Mother (Khmer)",
    groomMotherEn: "Groom's Mother (English)",
    brideFatherKm: "Bride's Father (Khmer)",
    brideFatherEn: "Bride's Father (English)",
    brideMotherKm: "Bride's Mother (Khmer)",
    brideMotherEn: "Bride's Mother (English)",
    cardWhenKm: 'Card "When & Where" Paragraph (Khmer)',
    cardWhenEn: 'Card "When & Where" Paragraph (English)',
    coupleSectionTitle: 'Couple Section',
    coupleSectionSub: 'Edit couple labels and the center scalloped portrait photo.',
    countdownSectionTitle: 'Wedding Date & Countdown',
    countdownSectionSub: 'Set the wedding date/time, lunar date, countdown labels, and marquee blessing.',
    weddingDate: 'Wedding Date & Time (Cambodia UTC+7)',
    lunarKm: 'Lunar Date (Khmer)',
    lunarEn: 'Lunar Date (English)',
    progTitle: 'Wedding Programme / Schedule',
    progSub: 'Edit ceremony times and descriptions for Day 1 and Day 2.',
    addDay: '+ Add Day',
    progCardTitleKm: 'Programme Card Title (Khmer)',
    progCardTitleEn: 'Programme Card Title (English)',
    dayHeadingKm: 'Day Heading (Khmer)',
    dayHeadingEn: 'Day Heading (English)',
    addCeremony: '+ Add Ceremony Row',
    removeDay: 'Remove Day',
    timeCol: 'Time',
    periodKm: 'Period (KM)',
    periodEn: 'AM/PM',
    ceremonyKm: 'Ceremony (KM)',
    ceremonyEn: 'Ceremony (EN)',
    highlightRow: 'Highlight',
    storyCardTitle: 'Story Horizontal Scroll',
    storyCardSub: 'Edit story headings, photos, captions, and aspect ratios.',
    addStory: '+ Add Story Slide',
    pondSectionTitle: 'Interactive Lotus Pond',
    pondSectionSub: 'Edit lotus pond headings and water background images.',
    galleryCardTitle: 'Photo Gallery Masonry',
    galleryCardSub: 'Upload new photos (multiple files supported), replace any photo, or delete photos.',
    uploadGallery: '+ Upload Gallery Photo(s)',
    venueCardTitle: 'Venue Name & Address',
    venueCardSub: 'Edit venue name, full address, pin label, and action buttons.',
    venueNameKm: 'Venue Name (Khmer)',
    venueNameEn: 'Venue Name (English)',
    venueAddrKm: 'Full Address (Khmer)',
    venueAddrEn: 'Full Address (English)',
    venueNoteKm: 'Venue Note (Khmer, optional)',
    venueNoteEn: 'Venue Note (English, optional)',
    houseLabelKm: 'Map Pin Label (Khmer)',
    houseLabelEn: 'Map Pin Label (English)',
    gmapsTitle: 'Google Maps Coordinates & Live Embed',
    gmapsSub: 'Paste a Google Maps URL to auto-extract coordinates, or enter Lat/Lng directly.',
    gmapsPasteLabel: 'Quick Extract from Google Maps Link',
    extractLatLng: 'Extract Lat/Lng',
    latLabel: 'Latitude',
    lngLabel: 'Longitude',
    mapsBtnUrl: 'Open Google Maps Button URL',
    customMapTitle: 'Custom Illustrated Map Image (Optional)',
    customMapSub: 'Leave blank to keep the default illustrated SVG map, or upload your own map image.',
    uploadMapImg: 'Upload Map Image',
    useDefaultMap: 'Use Default SVG Map',
    customMapUrl: 'Custom Map Image URL',
    contactsTitle: 'Host Contact Numbers',
    contactsSub: 'Displayed on the envelope card and the venue section.',
    addContact: '+ Add Contact',
    giftQrTitle: 'Wedding Gift (KHQR / ABA Pay)',
    giftQrSub: 'Edit gift text, QR images, and account holder names.',
    addGift: '+ Add QR Card',
    thanksTitle: 'Thank You Footer Section',
    thanksSub: 'Edit the closing thank-you heading and message.',
    musicCardTitle: 'Background Song',
    musicCardSub: 'Upload an audio file (.mp3, .m4a, .wav, .ogg) or paste a song URL.',
    musicUrlLabel: 'Song URL',
    uploadSong: 'Upload Song (.mp3 / .m4a)',
    useDefaultChime: 'Use Built-in Chime Synth',
    audioPreviewLabel: 'Audio Preview',
    secCardTitle: 'Admin Account & Password',
    secCardSub: 'Change the username or password used to sign in to this dashboard.',
    secUser: 'Username',
    secCurrPass: 'Current Password (required to save)',
    secNewPass: 'New Password (leave blank to keep current)',
    secConfirmPass: 'Confirm New Password',
    secSubmit: 'Update Username & Password',
    displayPhone: 'Display Phone Number',
    telLink: 'Tel Link (e.g. +855967717278)',
    remove: 'Remove',
    upload: 'Upload',
    replace: 'Replace',
    del: 'Delete',
    bankTitle: 'Bank Title',
    accountName: 'Account Name',
    labelKm: 'Label (KM)',
    labelEn: 'Label (EN)',
    uploadQr: 'Upload QR',
    slideLabel: 'Slide #',
    captionKm: 'Caption (KM)',
    captionEn: 'Caption (EN)',
    aspectRatio: 'Aspect Ratio',
    arLand: '3/2 (Landscape)',
    arPort: '2/3 (Portrait)',
    vOffset: 'Vertical Offset',
    vCenter: 'Center',
    vUp: 'Up',
    vDown: 'Down',
    uploading: 'Uploading image...',
    uploadedToast: 'Image uploaded! Click Save & Review to apply.',
    uploadingAudio: 'Uploading song...',
    uploadedAudioToast: 'Song uploaded! Click Save & Review to apply.',
    savedToast: 'Saved and refreshed Live Review!',
    resetConfirm: 'Reset all names, location, and pictures back to the original Raksmey & Pheakdey defaults?',
    resetToast: 'Reset to original defaults.',
    passMismatch: 'New passwords do not match.',
    badMapsLink: 'Could not find latitude & longitude in that link.',
    extractedCoords: 'Extracted coordinates: ',
    slots: {
      heroDesktop: ['Hero Cover (Desktop)', 'Full-screen landscape hero image'],
      heroMobile: ['Hero Cover (Mobile)', 'Portrait hero image on mobile screens'],
      ogImage: ['Share Link Thumbnail (OG Image)', 'Preview image shown on Telegram / Facebook (1200×630)'],
      words: ['Invitation Card Portrait', 'Arched photo beside the formal invitation card'],
      couple: ['Couple Portrait', 'Center scalloped couple photo'],
      pondPortrait: ['Lotus Pond (Portrait)', 'Interactive water pond image (vertical screens)'],
      pondLandscape: ['Lotus Pond (Landscape)', 'Interactive water pond image (desktop screens)']
    }
  }
};

function t(key) {
  return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
}

const TAB_TITLE_KEYS = {
  envelope: 'tabEnvelope',
  trifold: 'tabTrifold',
  hero: 'tabHero',
  card: 'tabCard',
  couple: 'tabCouple',
  programme: 'tabProgramme',
  story: 'tabStory',
  pond: 'tabPond',
  gallery: 'tabGallery',
  venue: 'tabVenue',
  gift: 'tabGift',
  settings: 'tabSettings'
};

function refreshReviewFrame() {
  const frame = $('#review-iframe');
  if (frame) {
    frame.src = `/?lang=${lang}&_t=${Date.now()}`;
  }
}

$('#btn-rev-mobile').onclick = () => {
  $('#review-iframe').classList.add('is-mobile');
  $('#btn-rev-mobile').classList.add('is-active');
  $('#btn-rev-desktop').classList.remove('is-active');
};

$('#btn-rev-desktop').onclick = () => {
  $('#review-iframe').classList.remove('is-mobile');
  $('#btn-rev-desktop').classList.add('is-active');
  $('#btn-rev-mobile').classList.remove('is-active');
};

$('#btn-rev-refresh').onclick = refreshReviewFrame;

$('#btn-toggle-review').onclick = () => {
  $('#workspace').classList.toggle('is-review-hidden');
};

function applyLang() {
  document.documentElement.lang = lang;
  document.title = t('docTitle');
  $('#btn-lang').textContent = t('langToggle');
  $$('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (I18N[lang][key]) el.textContent = I18N[lang][key];
  });
  $('#topbar-title').textContent = t(TAB_TITLE_KEYS[activeTab] || 'tabEnvelope');
  markDirty(isDirty);
  if (config) renderAll();
  refreshReviewFrame();
}

$('#btn-lang').onclick = () => {
  lang = lang === 'km' ? 'en' : 'km';
  localStorage.setItem('admin_lang', lang);
  applyLang();
};

function showToast(msg, isError = false) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.toggle('is-error', isError);
  el.classList.add('is-show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('is-show'), 3200);
}

function markDirty(dirty = true) {
  isDirty = dirty;
  const st = $('#save-status');
  st.textContent = dirty ? t('statusDirty') : t('statusSaved');
  st.classList.toggle('is-dirty', dirty);
}

async function uploadImageFile(file) {
  const fd = new FormData();
  fd.append('file', file);
  const res = await fetch('/api/upload', { method: 'POST', body: fd });
  if (res.status === 401) { window.location.href = '/admin/login'; return; }
  const data = await res.json();
  if (!res.ok || !data.url) throw new Error(data.error || 'Upload failed');
  return data.url;
}

function getImageDimensions(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ w: img.naturalWidth || 1200, h: img.naturalHeight || 1600 });
    img.onerror = () => resolve({ w: 1200, h: 1600 });
    img.src = url;
  });
}

function pickSingleImage(onUploaded) {
  pendingUploadCallback = onUploaded;
  const input = $('#single-file-input');
  input.value = '';
  input.click();
}

$('#single-file-input').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file || !pendingUploadCallback) return;
  const cb = pendingUploadCallback;
  pendingUploadCallback = null;
  try {
    showToast(t('uploading'));
    const url = await uploadImageFile(file);
    await cb(url);
    markDirty(true);
    showToast(t('uploadedToast'));
  } catch (err) {
    showToast(err.message, true);
  }
});

$('#sidebar-nav').addEventListener('click', (e) => {
  const btn = e.target.closest('.nav__btn');
  if (!btn) return;
  activeTab = btn.dataset.tab;
  $$('.nav__btn').forEach((b) => b.classList.toggle('is-active', b === btn));
  $$('.tab-panel').forEach((p) => p.classList.toggle('is-active', p.id === `tab-${activeTab}`));
  $('#topbar-title').textContent = t(TAB_TITLE_KEYS[activeTab] || 'tabEnvelope');
});

function escapeAttr(str = '') {
  return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}

function bindInput(id, getter, setter, extraOnInput) {
  const el = $(`#${id}`);
  if (!el) return;
  el.value = getter() ?? '';
  el.oninput = () => {
    setter(el.value);
    markDirty(true);
    if (extraOnInput) extraOnInput(el.value);
  };
}

function renderTextGroup(containerId, fields) {
  const wrap = $(`#${containerId}`);
  if (!wrap || !config) return;
  const { i18n } = config;
  wrap.innerHTML = '';
  fields.forEach((f) => {
    const label = lang === 'km' ? f.km : f.en;
    const row = document.createElement('div');
    row.className = 'grid-2';
    row.style.marginBottom = '10px';
    row.innerHTML = f.area
      ? `<div class="field"><label>${label} (KM)</label><textarea data-l="km"></textarea></div>
         <div class="field"><label>${label} (EN)</label><textarea data-l="en"></textarea></div>`
      : `<div class="field"><label>${label} (KM)</label><input type="text" data-l="km" /></div>
         <div class="field"><label>${label} (EN)</label><input type="text" data-l="en" /></div>`;
    const kmEl = row.querySelector('[data-l="km"]');
    const enEl = row.querySelector('[data-l="en"]');
    kmEl.value = i18n.km[f.key] ?? '';
    enEl.value = i18n.en[f.key] ?? '';
    kmEl.oninput = () => { i18n.km[f.key] = kmEl.value; markDirty(true); };
    enEl.oninput = () => { i18n.en[f.key] = enEl.value; markDirty(true); };
    wrap.appendChild(row);
  });
}

function renderImageSlots(containerId, keys) {
  const grid = $(`#${containerId}`);
  if (!grid || !config) return;
  grid.innerHTML = '';
  const slotLabels = I18N[lang].slots || I18N.en.slots;
  keys.forEach((key) => {
    const [label, hint] = slotLabels[key];
    const val = config.images[key] || '';
    const card = document.createElement('div');
    card.className = 'img-card';
    card.innerHTML = `
      <div class="img-card__preview"><img src="${escapeAttr(val)}" alt="${escapeAttr(label)}" /></div>
      <div class="img-card__body">
        <div class="img-card__label">${label}</div>
        <div class="img-card__hint">${hint}</div>
        <div class="img-card__controls">
          <input type="text" value="${escapeAttr(val)}" placeholder="URL" />
          <button class="btn btn--sm" type="button">${t('upload')}</button>
        </div>
      </div>
    `;
    const imgEl = card.querySelector('img');
    const urlInput = card.querySelector('input');
    urlInput.oninput = () => {
      config.images[key] = urlInput.value.trim();
      imgEl.src = config.images[key];
      markDirty(true);
    };
    card.querySelector('button').onclick = () => {
      pickSingleImage((url) => {
        config.images[key] = url;
        urlInput.value = url;
        imgEl.src = url;
      });
    };
    grid.appendChild(card);
  });
}

function renderSectionVisibilityButton(secKey) {
  const slot = $(`#vis-slot-${secKey}`);
  if (!slot || !config) return;
  if (!config.sections) config.sections = {};
  const isVisible = config.sections[secKey] !== false;
  slot.innerHTML = `<button type="button" class="btn btn--sm ${isVisible ? 'btn--show' : 'btn--hide'}" data-sec="${secKey}">${isVisible ? t('btnShow') : t('btnHide')}</button>`;
  slot.querySelector('button').onclick = () => {
    config.sections[secKey] = !isVisible;
    markDirty(true);
    renderSectionVisibilityButton(secKey);
  };
}

function renderEnvelope() {
  const { site, i18n } = config;
  bindInput('groom-init-km', () => site.couple.groom.initialKm, (v) => (site.couple.groom.initialKm = v));
  bindInput('bride-init-km', () => site.couple.bride.initialKm, (v) => (site.couple.bride.initialKm = v));
  bindInput('groom-init-en', () => site.couple.groom.initialEn, (v) => (site.couple.groom.initialEn = v));
  bindInput('bride-init-en', () => site.couple.bride.initialEn, (v) => (site.couple.bride.initialEn = v));
  bindInput('front-kicker-km', () => i18n.km.kicker, (v) => (i18n.km.kicker = v));
  bindInput('front-kicker-en', () => i18n.en.kicker, (v) => (i18n.en.kicker = v));
  bindInput('front-sub-km', () => i18n.km.weddingInvitation, (v) => (i18n.km.weddingInvitation = v));
  bindInput('front-sub-en', () => i18n.en.weddingInvitation, (v) => (i18n.en.weddingInvitation = v));
  bindInput('front-invite-km', () => i18n.km.inviteTo, (v) => (i18n.km.inviteTo = v));
  bindInput('front-invite-en', () => i18n.en.inviteTo, (v) => (i18n.en.inviteTo = v));
  bindInput('front-guest-km', () => i18n.km.guestFallback, (v) => (i18n.km.guestFallback = v));
  bindInput('front-guest-en', () => i18n.en.guestFallback, (v) => (i18n.en.guestFallback = v));
  bindInput('front-tap-km', () => i18n.km.tapSeal, (v) => (i18n.km.tapSeal = v));
  bindInput('front-tap-en', () => i18n.en.tapSeal, (v) => (i18n.en.tapSeal = v));
}

function renderTrifold() {
  const { site, i18n } = config;
  bindInput('tri-kicker-km', () => i18n.km.kicker, (v) => (i18n.km.kicker = v));
  bindInput('tri-kicker-en', () => i18n.en.kicker, (v) => (i18n.en.kicker = v));
  bindInput('tri-groom-init-km', () => site.couple.groom.initialKm, (v) => (site.couple.groom.initialKm = v));
  bindInput('tri-bride-init-km', () => site.couple.bride.initialKm, (v) => (site.couple.bride.initialKm = v));
  bindInput('tri-invite-km', () => i18n.km.inviteTo, (v) => (i18n.km.inviteTo = v));
  bindInput('tri-invite-en', () => i18n.en.inviteTo, (v) => (i18n.en.inviteTo = v));
  bindInput('tri-wedding-date', () => isoToLocalInput(site.date), (v) => {
    site.date = localInputToIso(v);
    const wd = $('#wedding-date');
    if (wd) wd.value = v;
  });
  bindInput('tri-contact-title-km', () => i18n.km.contactTitle, (v) => (i18n.km.contactTitle = v));
  bindInput('tri-contact-title-en', () => i18n.en.contactTitle, (v) => (i18n.en.contactTitle = v));
  bindInput('tri-house-label-km', () => i18n.km.houseLabel, (v) => (i18n.km.houseLabel = v));
  bindInput('tri-house-label-en', () => i18n.en.houseLabel, (v) => (i18n.en.houseLabel = v));
  bindInput('tri-prog-title-km', () => i18n.km.programmeCardTitle, (v) => (i18n.km.programmeCardTitle = v));
  bindInput('tri-prog-title-en', () => i18n.en.programmeCardTitle, (v) => (i18n.en.programmeCardTitle = v));
  renderContactsInto('#tri-contacts-list');
}

$('#btn-tri-add-contact').onclick = () => {
  config.site.contacts.push({ label: '012 345 678', tel: '+85512345678' });
  renderContacts();
  renderContactsInto('#tri-contacts-list');
  markDirty(true);
};

$('#btn-jump-programme').onclick = () => {
  const btn = document.querySelector('.nav__btn[data-tab="programme"]');
  if (btn) btn.click();
};

function renderHero() {
  const { site, i18n } = config;
  if (!config.heroCover) config.heroCover = { groomKm: '', brideKm: '' };
  if (!config.og) config.og = { title: '', description: '' };
  bindInput('hero-groom-km', () => config.heroCover.groomKm || '', (v) => (config.heroCover.groomKm = v));
  bindInput('hero-bride-km', () => config.heroCover.brideKm || '', (v) => (config.heroCover.brideKm = v));
  bindInput('hero-scroll-km', () => i18n.km.scrollOpen, (v) => (i18n.km.scrollOpen = v));
  bindInput('hero-scroll-en', () => i18n.en.scrollOpen, (v) => (i18n.en.scrollOpen = v));
  bindInput('hero-venue-name-km', () => site.venue.name.km, (v) => {
    site.venue.name.km = v;
    const el = $('#venue-name-km');
    if (el) el.value = v;
  });
  bindInput('hero-venue-name-en', () => site.venue.name.en, (v) => {
    site.venue.name.en = v;
    const el = $('#venue-name-en');
    if (el) el.value = v;
  });
  bindInput('hero-venue-addr-km', () => site.venue.address.km, (v) => {
    site.venue.address.km = v;
    const el = $('#venue-addr-km');
    if (el) el.value = v;
  });
  bindInput('hero-venue-addr-en', () => site.venue.address.en, (v) => {
    site.venue.address.en = v;
    const el = $('#venue-addr-en');
    if (el) el.value = v;
  });
  bindInput('og-title', () => config.og.title || '', (v) => (config.og.title = v));
  bindInput('og-desc', () => config.og.description || '', (v) => (config.og.description = v));
  renderImageSlots('hero-images-grid', ['heroDesktop', 'heroMobile']);
  renderImageSlots('og-images-grid', ['ogImage']);
}

function renderCard() {
  const { site, i18n } = config;
  renderSectionVisibilityButton('words');
  bindInput('groom-km', () => site.couple.groom.km, (v) => (site.couple.groom.km = v));
  bindInput('groom-en', () => site.couple.groom.en, (v) => (site.couple.groom.en = v));
  bindInput('bride-km', () => site.couple.bride.km, (v) => (site.couple.bride.km = v));
  bindInput('bride-en', () => site.couple.bride.en, (v) => (site.couple.bride.en = v));
  bindInput('groom-father-km', () => site.families.groom.father.km, (v) => (site.families.groom.father.km = v));
  bindInput('groom-father-en', () => site.families.groom.father.en, (v) => (site.families.groom.father.en = v));
  bindInput('groom-mother-km', () => site.families.groom.mother.km, (v) => (site.families.groom.mother.km = v));
  bindInput('groom-mother-en', () => site.families.groom.mother.en, (v) => (site.families.groom.mother.en = v));
  bindInput('bride-father-km', () => site.families.bride.father.km, (v) => (site.families.bride.father.km = v));
  bindInput('bride-father-en', () => site.families.bride.father.en, (v) => (site.families.bride.father.en = v));
  bindInput('bride-mother-km', () => site.families.bride.mother.km, (v) => (site.families.bride.mother.km = v));
  bindInput('bride-mother-en', () => site.families.bride.mother.en, (v) => (site.families.bride.mother.en = v));
  bindInput('card-when-km', () => i18n.km.cardWhen, (v) => (i18n.km.cardWhen = v));
  bindInput('card-when-en', () => i18n.en.cardWhen, (v) => (i18n.en.cardWhen = v));
  renderTextGroup('card-texts-grid', [
    { key: 'cardHonor', km: 'ចំណងជើងគោរពអញ្ជើញ', en: 'Card Honor Heading' },
    { key: 'cardBody', km: 'ខ្លឹមសារកាតអញ្ជើញ', en: 'Card Body Text', area: true },
    { key: 'cardSon', km: 'ស្លាកកូនប្រុស', en: 'Card Son Label' },
    { key: 'cardDaughter', km: 'ស្លាកកូនស្រី', en: 'Card Daughter Label' }
  ]);
  renderImageSlots('card-images-grid', ['words']);
}

function isoToLocalInput(iso) {
  const m = String(iso || '').match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})/);
  return m ? m[1] : '';
}
function localInputToIso(val) {
  return val ? `${val}:00+07:00` : '2026-11-15T16:00:00+07:00';
}

function renderCoupleCountdown() {
  const { site } = config;
  renderSectionVisibilityButton('couple');
  renderSectionVisibilityButton('countdown');
  renderTextGroup('couple-texts-grid', [
    { key: 'coupleKicker', km: 'ចំណងជើងផ្នែកគូស្វាមី', en: 'Couple Section Kicker' },
    { key: 'groomLabel', km: 'ស្លាកកូនកំលោះ', en: 'Groom Label' },
    { key: 'brideLabel', km: 'ស្លាកកូនក្រមុំ', en: 'Bride Label' },
    { key: 'sonOf', km: 'ស្លាក "កូនប្រុសរបស់"', en: '"Son of" Label' },
    { key: 'daughterOf', km: 'ស្លាក "កូនស្រីរបស់"', en: '"Daughter of" Label' }
  ]);
  renderImageSlots('couple-images-grid', ['couple']);
  bindInput('wedding-date', () => isoToLocalInput(site.date), (v) => (site.date = localInputToIso(v)));
  bindInput('lunar-km', () => site.lunar?.km, (v) => (site.lunar.km = v));
  bindInput('lunar-en', () => site.lunar?.en, (v) => (site.lunar.en = v));
  renderTextGroup('countdown-texts-grid', [
    { key: 'countdownKicker', km: 'ចំណងជើងរាប់ថយក្រោយ', en: 'Countdown Heading' },
    { key: 'today', km: 'សារថ្ងៃមង្គលការ', en: 'Countdown "Today" Message' },
    { key: 'blessing', km: 'ពាក្យជូនពររត់ផ្ទៃខាងក្រោយ', en: 'Marquee Blessing Text', area: true }
  ]);
}

function renderProgramme() {
  const { site, i18n } = config;
  renderSectionVisibilityButton('programme');
  bindInput('prog-card-title-km', () => i18n.km.programmeCardTitle, (v) => (i18n.km.programmeCardTitle = v));
  bindInput('prog-card-title-en', () => i18n.en.programmeCardTitle, (v) => (i18n.en.programmeCardTitle = v));

  const list = $('#programme-days-list');
  list.innerHTML = '';
  if (!Array.isArray(site.programme)) site.programme = [];
  site.programme.forEach((day, dIdx) => {
    const box = document.createElement('div');
    box.style.cssText = 'border:1px solid var(--border);border-radius:12px;padding:14px;margin-bottom:16px;background:var(--bg-elev);';
    box.innerHTML = `
      <div class="grid-2" style="margin-bottom:10px">
        <div class="field" style="margin:0"><label>${t('dayHeadingKm')}</label><input type="text" data-dkm value="${escapeAttr(day.km)}" /></div>
        <div class="field" style="margin:0"><label>${t('dayHeadingEn')}</label><input type="text" data-den value="${escapeAttr(day.en)}" /></div>
      </div>
      <div style="display:flex;gap:8px;margin-bottom:12px;justify-content:flex-end">
        <button type="button" class="btn btn--sm" data-add-row>${t('addCeremony')}</button>
        <button type="button" class="btn btn--danger btn--sm" data-del-day>${t('removeDay')}</button>
      </div>
      <div data-rows></div>
    `;
    box.querySelector('[data-dkm]').oninput = (e) => { day.km = e.target.value; markDirty(true); };
    box.querySelector('[data-den]').oninput = (e) => { day.en = e.target.value; markDirty(true); };
    box.querySelector('[data-add-row]').onclick = () => {
      day.rows.push({ t: '08:00', pkm: 'ព្រឹក', pen: 'AM', km: 'កម្មវិធីថ្មី', en: 'New ceremony' });
      renderProgramme();
      markDirty(true);
    };
    box.querySelector('[data-del-day]').onclick = () => {
      site.programme.splice(dIdx, 1);
      renderProgramme();
      markDirty(true);
    };

    const rowsWrap = box.querySelector('[data-rows]');
    (day.rows || []).forEach((row, rIdx) => {
      const rEl = document.createElement('div');
      rEl.className = 'prog-row';
      rEl.innerHTML = `
        <div class="prog-row__top">
          <div class="field" style="width:105px"><label>${t('timeCol')}</label><input type="text" data-f="t" value="${escapeAttr(row.t)}" /></div>
          <div class="field" style="width:115px"><label>${t('periodKm')}</label><input type="text" data-f="pkm" value="${escapeAttr(row.pkm)}" /></div>
          <div class="field" style="width:90px"><label>${t('periodEn')}</label><input type="text" data-f="pen" value="${escapeAttr(row.pen)}" /></div>
          <label style="display:flex;align-items:center;gap:6px;font-size:12.5px;color:var(--muted);padding:0 6px 8px;cursor:pointer;margin-left:auto">
            <input type="checkbox" data-f="main" ${row.main ? 'checked' : ''} /> ${t('highlightRow')}
          </label>
          <button type="button" class="btn btn--danger btn--sm" style="margin-bottom:2px" data-del-row>✕</button>
        </div>
        <div class="prog-row__texts">
          <div class="field"><label>${t('ceremonyKm')}</label><input type="text" data-f="km" value="${escapeAttr(row.km)}" /></div>
          <div class="field"><label>${t('ceremonyEn')}</label><input type="text" data-f="en" value="${escapeAttr(row.en)}" /></div>
        </div>
      `;
      ['t', 'pkm', 'pen', 'km', 'en'].forEach((k) => {
        rEl.querySelector(`[data-f="${k}"]`).oninput = (e) => { row[k] = e.target.value; markDirty(true); };
      });
      rEl.querySelector('[data-f="main"]').onchange = (e) => { row.main = e.target.checked; markDirty(true); };
      rEl.querySelector('[data-del-row]').onclick = () => {
        day.rows.splice(rIdx, 1);
        renderProgramme();
        markDirty(true);
      };
      rowsWrap.appendChild(rEl);
    });
    list.appendChild(box);
  });
}

$('#btn-add-day').onclick = () => {
  config.site.programme.push({ km: 'កម្មវិធីថ្មី', en: 'New Day', rows: [{ t: '08:00', pkm: 'ព្រឹក', pen: 'AM', km: 'ពិធីថ្មី', en: 'Ceremony' }] });
  renderProgramme();
  markDirty(true);
};

function renderStory() {
  renderSectionVisibilityButton('story');
  renderTextGroup('story-texts-grid', [
    { key: 'storyKicker', km: 'ចំណងជើងតូចដំណើររឿង', en: 'Story Kicker' },
    { key: 'storyTitle', km: 'ចំណងជើងធំដំណើររឿង', en: 'Story Title' },
    { key: 'storyHint', km: 'ពាក្យណែនាំរំកិល', en: 'Story Scroll Hint' }
  ]);
  const grid = $('#story-grid');
  grid.innerHTML = '';
  const list = config.story || [];
  $('#badge-story').textContent = list.length;

  list.forEach((item, idx) => {
    const imgUrl = item.src || `/img/${item.k}-1280.webp`;
    const card = document.createElement('div');
    card.className = 'img-card';
    card.innerHTML = `
      <div class="img-card__preview"><img src="${escapeAttr(imgUrl)}" alt="${escapeAttr(item.en)}" /></div>
      <div class="img-card__body">
        <div class="img-card__label">${t('slideLabel')}${String(idx + 1).padStart(2, '0')}</div>
        <div class="grid-2" style="gap:8px">
          <div class="field" style="margin:0"><label>${t('captionKm')}</label><input type="text" data-f="km" value="${escapeAttr(item.km)}" /></div>
          <div class="field" style="margin:0"><label>${t('captionEn')}</label><input type="text" data-f="en" value="${escapeAttr(item.en)}" /></div>
          <div class="field" style="margin:0">
            <label>${t('aspectRatio')}</label>
            <select data-f="ar">
              <option value="3/2" ${item.ar === '3/2' ? 'selected' : ''}>${t('arLand')}</option>
              <option value="2/3" ${item.ar === '2/3' ? 'selected' : ''}>${t('arPort')}</option>
            </select>
          </div>
          <div class="field" style="margin:0">
            <label>${t('vOffset')}</label>
            <select data-f="v">
              <option value="" ${!item.v ? 'selected' : ''}>${t('vCenter')}</option>
              <option value="up" ${item.v === 'up' ? 'selected' : ''}>${t('vUp')}</option>
              <option value="down" ${item.v === 'down' ? 'selected' : ''}>${t('vDown')}</option>
            </select>
          </div>
        </div>
        <div class="img-card__controls">
          <input type="text" data-f="src" value="${escapeAttr(imgUrl)}" placeholder="URL" />
          <button class="btn btn--sm" type="button" data-up>${t('upload')}</button>
          <button class="btn btn--danger btn--sm" type="button" data-del>✕</button>
        </div>
      </div>
    `;
    const imgEl = card.querySelector('img');
    card.querySelector('[data-f="km"]').oninput = (e) => { item.km = e.target.value; markDirty(true); };
    card.querySelector('[data-f="en"]').oninput = (e) => { item.en = e.target.value; markDirty(true); };
    card.querySelector('[data-f="ar"]').onchange = (e) => { item.ar = e.target.value; markDirty(true); };
    card.querySelector('[data-f="v"]').onchange = (e) => { item.v = e.target.value; markDirty(true); };
    const srcInput = card.querySelector('[data-f="src"]');
    srcInput.oninput = () => { item.src = srcInput.value.trim(); imgEl.src = item.src; markDirty(true); };
    card.querySelector('[data-up]').onclick = () => pickSingleImage((url) => { item.src = url; srcInput.value = url; imgEl.src = url; });
    card.querySelector('[data-del]').onclick = () => { list.splice(idx, 1); renderStory(); markDirty(true); };
    grid.appendChild(card);
  });
}

$('#btn-add-story').onclick = () => {
  config.story.push({ k: `custom_${Date.now()}`, src: '/img/s1-1280.webp', ar: '3/2', km: 'អនុស្សាវរីយ៍ថ្មី', en: 'New memory', v: '' });
  renderStory();
  markDirty(true);
};

function renderPond() {
  renderSectionVisibilityButton('pond');
  renderTextGroup('pond-texts-grid', [
    { key: 'pondKicker', km: 'ចំណងជើងស្រះឈូក', en: 'Lotus Pond Kicker' },
    { key: 'pondLine', km: 'ពាក្យណែនាំប៉ះផ្ទៃទឹក', en: 'Touch Water Hint' }
  ]);
  renderImageSlots('pond-images-grid', ['pondLandscape', 'pondPortrait']);
}

function renderGallery() {
  renderSectionVisibilityButton('gallery');
  renderTextGroup('gallery-texts-grid', [
    { key: 'galleryKicker', km: 'ចំណងជើងតូចវិចិត្រសាល', en: 'Gallery Kicker' },
    { key: 'galleryTitle', km: 'ចំណងជើងធំវិចិត្រសាល', en: 'Gallery Title' }
  ]);
  const grid = $('#gallery-grid');
  grid.innerHTML = '';
  const list = config.gallery || [];
  $('#badge-gallery').textContent = list.length;

  list.forEach((item, idx) => {
    const thumb = item.thumb || `/img/gallery/${item.id}-640.webp`;
    const card = document.createElement('div');
    card.className = 'gal-item';
    card.innerHTML = `
      <div class="gal-item__img">
        <img src="${escapeAttr(thumb)}" alt="Gallery ${idx + 1}" loading="lazy" />
        <span class="gal-item__idx">#${idx + 1}</span>
      </div>
      <div class="gal-item__bar">
        <button class="btn btn--sm" type="button" data-replace>${t('replace')}</button>
        <button class="btn btn--danger btn--sm" type="button" data-del>${t('del')}</button>
      </div>
    `;
    card.querySelector('[data-replace]').onclick = () => {
      pickSingleImage(async (url) => {
        const dims = await getImageDimensions(url);
        item.thumb = url; item.src = url; item.w = dims.w; item.h = dims.h;
        renderGallery();
      });
    };
    card.querySelector('[data-del]').onclick = () => { list.splice(idx, 1); renderGallery(); markDirty(true); };
    grid.appendChild(card);
  });
}

$('#btn-add-gallery').onclick = () => { const input = $('#multi-file-input'); input.value = ''; input.click(); };
$('#multi-file-input').addEventListener('change', async (e) => {
  const files = [...(e.target.files || [])];
  if (!files.length) return;
  try {
    showToast(t('uploading'));
    for (const f of files) {
      const url = await uploadImageFile(f);
      const dims = await getImageDimensions(url);
      config.gallery.unshift({ id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, w: dims.w, h: dims.h, thumb: url, src: url });
    }
    renderGallery();
    markDirty(true);
    showToast(t('uploadedToast'));
  } catch (err) {
    showToast(err.message, true);
  }
});

function updateMapPreview() {
  const lat = parseFloat($('#venue-lat').value);
  const lng = parseFloat($('#venue-lng').value);
  if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
    $('#admin-map-iframe').src = `https://maps.google.com/maps?q=${lat},${lng}&z=15&output=embed`;
  }
}

function updateCustomMapPreview() {
  const url = ($('#venue-map-custom').value || '').trim();
  const wrap = $('#custom-map-preview-wrap');
  if (url) { $('#custom-map-preview').src = url; wrap.style.display = 'block'; }
  else { wrap.style.display = 'none'; }
}

function renderContactsInto(selector) {
  const wrap = $(selector);
  if (!wrap) return;
  wrap.innerHTML = '';
  (config.site.contacts || []).forEach((c, idx) => {
    const row = document.createElement('div');
    row.className = 'contact-row';
    row.innerHTML = `
      <div class="field" style="margin:0"><label>${t('displayPhone')}</label><input type="text" value="${escapeAttr(c.label)}" data-field="label" /></div>
      <div class="field" style="margin:0"><label>${t('telLink')}</label><input type="text" value="${escapeAttr(c.tel)}" data-field="tel" /></div>
      <button class="btn btn--danger btn--sm" type="button" data-del="${idx}">${t('remove')}</button>
    `;
    row.querySelector('[data-field="label"]').oninput = (e) => { c.label = e.target.value; markDirty(true); };
    row.querySelector('[data-field="tel"]').oninput = (e) => { c.tel = e.target.value; markDirty(true); };
    row.querySelector('[data-del]').onclick = () => {
      config.site.contacts.splice(idx, 1);
      renderContacts();
      renderContactsInto('#tri-contacts-list');
      markDirty(true);
    };
    wrap.appendChild(row);
  });
}

function renderContacts() {
  renderContactsInto('#contacts-list');
  renderContactsInto('#tri-contacts-list');
}

function renderVenue() {
  const { site, i18n, images } = config;
  renderSectionVisibilityButton('venue');
  bindInput('venue-name-km', () => site.venue.name.km, (v) => (site.venue.name.km = v));
  bindInput('venue-name-en', () => site.venue.name.en, (v) => (site.venue.name.en = v));
  bindInput('venue-addr-km', () => site.venue.address.km, (v) => (site.venue.address.km = v));
  bindInput('venue-addr-en', () => site.venue.address.en, (v) => (site.venue.address.en = v));
  bindInput('venue-note-km', () => site.venue.note?.km, (v) => (site.venue.note.km = v));
  bindInput('venue-note-en', () => site.venue.note?.en, (v) => (site.venue.note.en = v));
  bindInput('house-label-km', () => i18n.km.houseLabel, (v) => (i18n.km.houseLabel = v));
  bindInput('house-label-en', () => i18n.en.houseLabel, (v) => (i18n.en.houseLabel = v));
  renderTextGroup('venue-texts-grid', [
    { key: 'venueKicker', km: 'ចំណងជើងទីតាំង', en: 'Venue Kicker' },
    { key: 'openMap', km: 'ប៊ូតុងបើក Google Maps', en: 'Open Google Maps Button' },
    { key: 'addCalendar', km: 'ប៊ូតុងកត់ចំណាំប្រតិទិន', en: 'Save to Calendar Button' }
  ]);
  bindInput('venue-lat', () => site.venue.lat, (v) => {
    const n = parseFloat(v);
    if (!Number.isNaN(n)) {
      site.venue.lat = n;
      site.venue.mapsUrl = `https://www.google.com/maps/search/?api=1&query=${site.venue.lat},${site.venue.lng}`;
      $('#venue-maps-url').value = site.venue.mapsUrl;
    }
  }, updateMapPreview);
  bindInput('venue-lng', () => site.venue.lng, (v) => {
    const n = parseFloat(v);
    if (!Number.isNaN(n)) {
      site.venue.lng = n;
      site.venue.mapsUrl = `https://www.google.com/maps/search/?api=1&query=${site.venue.lat},${site.venue.lng}`;
      $('#venue-maps-url').value = site.venue.mapsUrl;
    }
  }, updateMapPreview);
  bindInput('venue-maps-url', () => site.venue.mapsUrl, (v) => (site.venue.mapsUrl = v));
  bindInput('venue-map-custom', () => images.venueMapCustom || '', (v) => (images.venueMapCustom = v.trim()), updateCustomMapPreview);
  updateMapPreview();
  updateCustomMapPreview();
  renderContacts();
}

$('#btn-add-contact').onclick = () => { config.site.contacts.push({ label: '012 345 678', tel: '+85512345678' }); renderContacts(); markDirty(true); };
$('#btn-parse-maps').onclick = () => {
  const raw = ($('#maps-paste').value || '').trim();
  if (!raw) return;
  const m = raw.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || raw.match(/[?&](?:q|query)=(-?\d+\.\d+),(-?\d+\.\d+)/) || raw.match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
  if (!m) { showToast(t('badMapsLink'), true); return; }
  const lat = parseFloat(m[1]), lng = parseFloat(m[2]);
  config.site.venue.lat = lat; config.site.venue.lng = lng;
  config.site.venue.mapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  $('#venue-lat').value = lat; $('#venue-lng').value = lng; $('#venue-maps-url').value = config.site.venue.mapsUrl;
  updateMapPreview(); markDirty(true); showToast(`${t('extractedCoords')}${lat}, ${lng}`);
};
$('#btn-upload-map').onclick = () => pickSingleImage((url) => { config.images.venueMapCustom = url; $('#venue-map-custom').value = url; updateCustomMapPreview(); });
$('#btn-clear-map').onclick = () => { config.images.venueMapCustom = ''; $('#venue-map-custom').value = ''; updateCustomMapPreview(); markDirty(true); };

function renderGift() {
  renderSectionVisibilityButton('gift');
  renderTextGroup('gift-texts-grid', [
    { key: 'giftKicker', km: 'ចំណងជើងចំណងដៃ', en: 'Gift Section Heading' },
    { key: 'giftNote', km: 'ពាក្យថ្លែងអំណរគុណចំណងដៃ', en: 'Gift Note', area: true }
  ]);
  renderTextGroup('thanks-texts-grid', [
    { key: 'thanks', km: 'ចំណងជើង "សូមអរគុណ"', en: 'Thank You Heading' },
    { key: 'thanksLine', km: 'សារថ្លែងអំណរគុណបាតទំព័រ', en: 'Thank You Message', area: true }
  ]);
  const grid = $('#gift-cards-grid');
  grid.innerHTML = '';
  const accounts = config.site.gift?.accounts || [];
  accounts.forEach((acc, idx) => {
    const card = document.createElement('div');
    card.className = 'img-card';
    card.innerHTML = `
      <div class="img-card__preview" style="aspect-ratio:4/3;background:#fff"><img src="${escapeAttr(acc.qr)}" alt="${escapeAttr(acc.bank)}" style="object-fit:contain" /></div>
      <div class="img-card__body">
        <div class="grid-2" style="gap:8px">
          <div class="field" style="margin:0"><label>${t('bankTitle')}</label><input type="text" data-f="bank" value="${escapeAttr(acc.bank)}" /></div>
          <div class="field" style="margin:0"><label>${t('accountName')}</label><input type="text" data-f="name" value="${escapeAttr(acc.name)}" /></div>
          <div class="field" style="margin:0"><label>${t('labelKm')}</label><input type="text" data-f="sideKm" value="${escapeAttr(acc.side?.km || '')}" /></div>
          <div class="field" style="margin:0"><label>${t('labelEn')}</label><input type="text" data-f="sideEn" value="${escapeAttr(acc.side?.en || '')}" /></div>
        </div>
        <div class="img-card__controls">
          <input type="text" data-f="qr" value="${escapeAttr(acc.qr)}" placeholder="QR URL" />
          <button class="btn btn--sm" type="button" data-up>${t('uploadQr')}</button>
          <button class="btn btn--danger btn--sm" type="button" data-del>✕</button>
        </div>
      </div>
    `;
    const imgEl = card.querySelector('img');
    card.querySelector('[data-f="bank"]').oninput = (e) => { acc.bank = e.target.value; markDirty(true); };
    card.querySelector('[data-f="name"]').oninput = (e) => { acc.name = e.target.value; markDirty(true); };
    card.querySelector('[data-f="sideKm"]').oninput = (e) => { acc.side.km = e.target.value; markDirty(true); };
    card.querySelector('[data-f="sideEn"]').oninput = (e) => { acc.side.en = e.target.value; markDirty(true); };
    const qrInput = card.querySelector('[data-f="qr"]');
    qrInput.oninput = () => { acc.qr = qrInput.value.trim(); imgEl.src = acc.qr; markDirty(true); };
    card.querySelector('[data-up]').onclick = () => pickSingleImage((url) => { acc.qr = url; qrInput.value = url; imgEl.src = url; });
    card.querySelector('[data-del]').onclick = () => { accounts.splice(idx, 1); renderGift(); markDirty(true); };
    grid.appendChild(card);
  });
}

$('#btn-add-gift').onclick = () => {
  config.site.gift.accounts.push({ side: { km: config.site.couple.bride.km, en: config.site.couple.bride.en }, bank: 'KHQR', name: config.site.couple.bride.en, qr: '/gift/khqr.webp' });
  renderGift();
  markDirty(true);
};

function renderMusic() {
  const url = config.site.music || '';
  const input = $('#music-url');
  const audio = $('#audio-preview');
  input.value = url;
  audio.src = url;
  input.oninput = () => { config.site.music = input.value.trim(); audio.src = config.site.music; markDirty(true); };
}

$('#btn-upload-audio').onclick = () => { const input = $('#audio-file-input'); input.value = ''; input.click(); };
$('#audio-file-input').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    showToast(t('uploadingAudio'));
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload-audio', { method: 'POST', body: fd });
    if (res.status === 401) { window.location.href = '/admin/login'; return; }
    const data = await res.json();
    if (!res.ok || !data.url) throw new Error(data.error || 'Audio upload failed');
    config.site.music = data.url;
    renderMusic();
    markDirty(true);
    showToast(t('uploadedAudioToast'));
  } catch (err) {
    showToast(err.message, true);
  }
});
$('#btn-clear-audio').onclick = () => { config.site.music = '/audio/music.mp3'; renderMusic(); markDirty(true); };

// Save & Refresh Review
$('#btn-save').onclick = async () => {
  try {
    $('#btn-save').disabled = true;
    const res = await fetch('/api/config', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(config) });
    if (res.status === 401) { window.location.href = '/admin/login'; return; }
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to save');
    markDirty(false);
    refreshReviewFrame();
    showToast(t('savedToast'));
  } catch (err) { showToast(err.message, true); }
  finally { $('#btn-save').disabled = false; }
};

$('#btn-reset').onclick = async () => {
  if (!confirm(t('resetConfirm'))) return;
  try {
    const res = await fetch('/api/reset', { method: 'POST' });
    if (res.status === 401) { window.location.href = '/admin/login'; return; }
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Reset failed');
    config = data.config;
    renderAll();
    markDirty(false);
    refreshReviewFrame();
    showToast(t('resetToast'));
  } catch (err) { showToast(err.message, true); }
};

$('#btn-logout').onclick = async () => { await fetch('/api/auth/logout', { method: 'POST' }); window.location.href = '/admin/login'; };

$('#security-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const newUsername = $('#sec-username').value.trim();
  const currentPassword = $('#sec-current-pass').value;
  const newPassword = $('#sec-new-pass').value;
  const confirmPassword = $('#sec-confirm-pass').value;
  if (newPassword && newPassword !== confirmPassword) { showToast(t('passMismatch'), true); return; }
  try {
    $('#btn-save-auth').disabled = true;
    const res = await fetch('/api/auth/update', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ currentPassword, newUsername, newPassword }) });
    if (res.status === 401) { window.location.href = '/admin/login'; return; }
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Update failed');
    $('#sec-current-pass').value = ''; $('#sec-new-pass').value = ''; $('#sec-confirm-pass').value = '';
    showToast(`✓ ${data.username}`);
  } catch (err) { showToast(err.message, true); }
  finally { $('#btn-save-auth').disabled = false; }
});

function renderAll() {
  renderEnvelope();
  renderTrifold();
  renderHero();
  renderCard();
  renderCoupleCountdown();
  renderProgramme();
  renderStory();
  renderPond();
  renderGallery();
  renderVenue();
  renderGift();
  renderMusic();
}

async function init() {
  applyLang();
  try {
    const [meRes, cfgRes] = await Promise.all([fetch('/api/auth/me'), fetch('/api/config')]);
    if (meRes.status === 401 || cfgRes.status === 401) { window.location.href = '/admin/login'; return; }
    const me = await meRes.json();
    $('#sec-username').value = me.username || 'admin';
    config = await cfgRes.json();
    renderAll();
    markDirty(false);
  } catch (err) {
    showToast(err.message, true);
  }
}

init();
