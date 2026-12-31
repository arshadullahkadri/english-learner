// ============================================================
// A1 HINGLISH GRAMMAR CURRICULUM (Nothing -> A1)
// Simple, WhatsApp/Insta-style daily Hinglish.
// Every Concept has variable-length Lessons (Teach -> Immediate Test)
// followed by a Concept Test once all lessons in that Concept are done.
// ============================================================

const grammarCurriculum = [
  {
    id: "word-order",
    num: 1,
    icon: "🔁",
    title: "Hindi vs English: Word Order (SOV → SVO)",
    sub: "English aur Hindi mein words ki jagah alag hoti hai — sabse pehle yeh samjho!",
    lessons: [
      {
        id: "wo-1",
        title: "Kaun + Kaam + Kya (SOV vs SVO)",
        sub: "Hindi mein kaam aakhir mein, English mein beech mein!",
        slides: [
          {
            type: "teach",
            badge: "Rule 1 · Sabse Zaroori",
            title: "Hindi aur English ulta chalti hain!",
            body: "Socho tum apne dost ko WhatsApp pe bol rahe ho: \"Main seb khata hoon.\" Hindi mein kaam (khata hoon) sabse LAST mein aata hai — isko SOV kehte hain. Par English bilkul alag karti hai! English mein kaam (eat) hamesha beech mein aata hai — Person ke turant baad! Isko SVO kehte hain.",
            compare: {
              hindiLabel: "🇮🇳 Hindi (SOV): Kaam sabse LAST mein",
              hindiFormula: ["Main (S)", "seb (O)", "khata hoon (V)"],
              englishLabel: "🇬🇧 English (SVO): Kaam BEECH mein",
              englishFormula: ["I (S)", "eat (V)", "an apple (O)"]
            },
            examples: [
              { hi: "Main seb khata hoon.", en: "I eat an apple.", note: "I (kaun) + eat (kaam) + an apple (kya)" },
              { hi: "Woh pani peeti hai.", en: "She drinks water.", note: "She (kaun) + drinks (kaam) + water (kya)" },
              { hi: "Hum book padhte hain.", en: "We read a book.", note: "We (kaun) + read (kaam) + a book (kya)" }
            ],
            tip: "💡 Trick: English bolte waqt pehle poochho 'KAUN?' → phir turant 'KYA KAR RAHA HAI?' → phir 'KIS CHEEZ PAR?'"
          },
          {
            type: "order",
            q: "Main seb khata hoon.",
            hint: "SVO yaad rakho: Kaun + Kaam + Cheez",
            words: ["I", "eat", "an", "apple."],
            correct: "I eat an apple.",
            explain: "English mein pehle 'I' (kaun), phir turant 'eat' (kaam), phir 'an apple' aata hai."
          },
          {
            type: "tf",
            q: "Kya yeh English sentence sahi order mein hai?\n\"I water drink.\"",
            options: ["True", "False"],
            correct: "False",
            explain: "Galat! 'I water drink' Hindi wala order (SOV) hai. Sahi English hogi: 'I drink water.'"
          },
          {
            type: "teach",
            badge: "Rule 2 · Aur Examples",
            title: "Kisi bhi sentence mein yahi rule chalta hai!",
            body: "Chahe ladka ho, dog ho, ya teacher ho — English mein kabhi bhi action word ko last mein mat phenkna! Pehle jo kaam kar raha hai uska naam lo, aur turant uska kaam batao.",
            examples: [
              { hi: "Dog ek bird dekhta hai.", en: "The dog sees a bird.", note: "The dog (kaun) + sees (kaam) + a bird (kisko)" },
              { hi: "Teacher ladki ki help karte hain.", en: "The teacher helps the girl.", note: "The teacher + helps + the girl" },
              { hi: "Main apni family se pyaar karta hoon.", en: "I love my family.", note: "I + love + my family" }
            ],
            tip: "💡 Agar galti se 'The dog a bird sees' bol diya toh samjho woh Hindi style ho gaya — English mein 'sees' ko beech mein lao!"
          },
          {
            type: "mcq",
            q: "\"Hum khana banate hain\" — iski sahi English kaunsi hai?",
            options: ["We make food.", "We food make.", "Make we food.", "Food we make."],
            correct: "We make food.",
            explain: "SVO order: We (hum) + make (banate hain) + food (khana)."
          },
          {
            type: "order",
            q: "Woh ek book padhti hai.",
            hint: "She ke baad turant action lao!",
            words: ["She", "reads", "a", "book."],
            correct: "She reads a book.",
            explain: "She (kaun) + reads (kaam) + a book (cheez)."
          }
        ]
      },
      {
        id: "wo-2",
        title: "Jagah aur Time kahan lagayein?",
        sub: "Place aur Time ko English mein end mein rakho!",
        slides: [
          {
            type: "teach",
            badge: "Rule · Place & Time",
            title: "Jagah aur Time hamesha LAST mein aate hain",
            body: "Hindi mein hum bolte hain: \"Main aaj school mein book padhta hoon.\" (Time aur jagah beech mein ghusa dete hain). English mein pehle apna SVO complete karo (I read a book), aur phir LAST mein Jagah (at school) aur Time (today) lagao!",
            compare: {
              hindiLabel: "🇮🇳 Hindi: Time aur Jagah beech mein",
              hindiFormula: ["Main", "aaj (Time)", "school mein (Jagah)", "book padhta hoon"],
              englishLabel: "🇬🇧 English: SVO ke baad Jagah, phir Time",
              englishFormula: ["I read a book", "at school (Jagah)", "today (Time)"]
            },
            examples: [
              { hi: "Main roz school jata hoon.", en: "I go to school every day.", note: "I go to school (pehle) + every day (last mein)" },
              { hi: "Woh park mein khelte hain.", en: "They play in the park.", note: "They play + in the park (jagah last mein)" },
              { hi: "Humne kal ek movie dekhi.", en: "We watched a movie yesterday.", note: "We watched a movie + yesterday (time last mein)" }
            ],
            tip: "💡 Yaad rakho: Pehle SVO (Kaun + Kaam + Kya), phir Jagah, aur sabse end mein Time!"
          },
          {
            type: "order",
            q: "Woh park mein khelte hain.",
            hint: "Pehle 'They play', phir jagah!",
            words: ["They", "play", "in", "the", "park."],
            correct: "They play in the park.",
            explain: "Kaun + Kaam ('They play') pehle aata hai, aur jagah ('in the park') uske baad."
          },
          {
            type: "mcq",
            q: "\"Main aaj khana khata hoon\" — sahi English chuno:",
            options: ["I eat food today.", "I today eat food.", "Today I food eat.", "I food today eat."],
            correct: "I eat food today.",
            explain: "Pehle SVO ('I eat food'), aur time ('today') sabse last mein!"
          },
          {
            type: "tf",
            q: "Kya yeh sentence sahi hai?\n\"She drinks milk in the morning.\"",
            options: ["True", "False"],
            correct: "True",
            explain: "Bilkul sahi! Pehle 'She drinks milk' (SVO), aur phir time 'in the morning' end mein."
          }
        ]
      },
      {
        id: "wo-3",
        title: "Chhote Words ka Order (Red Apple, Big Dog)",
        sub: "Kaisa hai? Woh word naam se PEHLE aata hai!",
        slides: [
          {
            type: "teach",
            badge: "Rule · Describing Words",
            title: "Cheez kaisi hai — pehle batao, naam baad mein!",
            body: "Jab kisi cheez ka color, size, ya quality batani ho (jaise red, big, cold, happy), toh woh word hamesha us cheez ke PEHLE lagta hai. Hindi mein bhi aisa hi hota hai ('bada ghar' = 'big house'), bas English mein 'a / an' sabse aage aata hai!",
            examples: [
              { hi: "Ek laal seb", en: "a red apple", note: "'a' + color (red) + cheez (apple)" },
              { hi: "Ek bada kutta", en: "a big dog", note: "'a' + size (big) + janwar (dog)" },
              { hi: "Thanda pani", en: "cold water", note: "quality (cold) + cheez (water)" },
              { hi: "Ek khush ladki", en: "a happy girl", note: "'a' + feeling (happy) + ladki (girl)" }
            ],
            tip: "💡 Kabhi 'dog big' ya 'apple red' mat bolna — hamesha 'big dog' aur 'red apple'!"
          },
          {
            type: "order",
            q: "Mere paas ek bada kutta hai.",
            hint: "size (big) ko 'dog' se pehle rakho",
            words: ["I", "have", "a", "big", "dog."],
            correct: "I have a big dog.",
            explain: "'a big dog' mein 'big' hamesha 'dog' se pehle aata hai."
          },
          {
            type: "fill",
            q: "She drinks _____ water.",
            hi: "Woh thanda pani peeti hai.",
            options: ["cold", "water", "she", "drink"],
            correct: "cold",
            explain: "'cold' describing word hai, isliye 'water' se pehle aayega: 'cold water'."
          },
          {
            type: "tf",
            q: "Kya yeh sahi hai?\n\"He reads a book big.\"",
            options: ["True", "False"],
            correct: "False",
            explain: "Galat! 'big' (bada) ko 'book' se pehle rakhna chahiye: 'He reads a big book.'"
          }
        ]
      }
    ],
    test: {
      title: "Concept 1 Test: Word Order (SOV → SVO)",
      sub: "Word order ke sabhi rules ek saath test karo",
      questions: [
        {
          type: "mcq",
          q: "\"Ladka pani peeta hai\" — sahi English kya hogi?",
          options: ["The boy drinks water.", "The boy water drinks.", "Drinks the boy water.", "Water drinks the boy."],
          correct: "The boy drinks water.",
          explain: "English mein SVO chalta hai: The boy (S) + drinks (V) + water (O)."
        },
        {
          type: "order",
          q: "Woh school mein padhti hai.",
          words: ["She", "reads", "at", "school."],
          correct: "She reads at school.",
          explain: "Pehle Kaun + Kaam ('She reads'), phir jagah ('at school')."
        },
        {
          type: "tf",
          q: "Kya yeh sentence sahi hai?\n\"We play in the park today.\"",
          options: ["True", "False"],
          correct: "True",
          explain: "Bilkul sahi! Pehle 'We play', phir jagah 'in the park', aur end mein time 'today'."
        },
        {
          type: "fill",
          q: "I see a _____ bird.",
          hi: "Main ek chhoti bird dekhta hoon.",
          options: ["small", "bird", "see", "today"],
          correct: "small",
          explain: "Size/quality ('small') hamesha naam ('bird') se pehle aata hai."
        },
        {
          type: "order",
          q: "Unhone ek naya ghar banaya.",
          words: ["They", "made", "a", "new", "house."],
          correct: "They made a new house.",
          explain: "SVO order ('They made') + 'a new house' ('new' pehle, 'house' baad mein)."
        },
        {
          type: "tf",
          q: "Kya yeh sentence sahi hai?\n\"My mother food cooks in the kitchen.\"",
          options: ["True", "False"],
          correct: "False",
          explain: "Galat! 'cooks' ko 'food' se pehle aana chahiye: 'My mother cooks food in the kitchen.'"
        }
      ]
    }
  },

  {
    id: "building-blocks",
    num: 2,
    icon: "🏷️",
    title: "Words ke Kaam (Pronouns, Verbs, A/An/The)",
    sub: "I, You, He, She, Me, My, A, An, The aur This/That aasani se samjho",
    lessons: [
      {
        id: "bb-1",
        title: "Naam ki Jagah Shortcut (I, You, He, She, It, We, They)",
        sub: "Har baar naam lene ke bajaye chhote words use karo",
        slides: [
          {
            type: "teach",
            badge: "Pronouns · Kaun?",
            title: "7 Magic Words jo naam ki jagah aate hain",
            body: "Socho kisi ladke ka naam Rahul hai. Baar-baar 'Rahul, Rahul' bolne ki jagah hum 'Woh (He)' bolte hain. English mein yeh 7 words har sentence ki shuruat mein aate hain:",
            examples: [
              { hi: "Main = I", en: "I am happy.", note: "Apne liye hamesha capital 'I'" },
              { hi: "Tum / Aap = You", en: "You are good.", note: "1 person ya zyada dono ke liye 'You'" },
              { hi: "Woh (ladka) = He | Woh (ladki) = She", en: "He runs. She smiles.", note: "Ladka = He, Ladki = She" },
              { hi: "Yeh/Woh (cheez ya janwar) = It", en: "It is big.", note: "Book, dog, cat, phone ke liye 'It'" },
              { hi: "Hum = We | Woh log / Sab = They", en: "We play. They eat.", note: "1 se zyada log ya cheezein = They" }
            ],
            tip: "💡 Dhyan do: Ek se zyada cheezon (jaise 2 dogs ya 2 books) ke liye bhi 'They' use hota hai, 'It' sirf 1 cheez ke liye!"
          },
          {
            type: "fill",
            q: "_____ is a smart girl.",
            hi: "Woh ek smart ladki hai.",
            options: ["She", "He", "It", "We"],
            correct: "She",
            explain: "Ladki ke liye hamesha 'She' use hota hai."
          },
          {
            type: "fill",
            q: "Look at the dog! _____ is very fast.",
            hi: "Dog ko dekho! Woh bahut tez hai.",
            options: ["It", "She", "We", "I"],
            correct: "It",
            explain: "Ek janwar ya cheez ke liye 'It' use karte hain."
          },
          {
            type: "mcq",
            q: "Rahul aur Priya (2 log) ke liye kaunsa word aayega?",
            options: ["They", "He", "She", "It"],
            correct: "They",
            explain: "1 se zyada log hon toh hamesha 'They' (woh log) lagate hain."
          }
        ]
      },
      {
        id: "bb-2",
        title: "Main / Mera / Mujhe (I-My-Me, He-His-Him...)",
        sub: "Kaun kar raha hai vs Kiska hai vs Kisko mil raha hai",
        slides: [
          {
            type: "teach",
            badge: "3 Forms · Super Easy",
            title: "I, My aur Me mein kya farak hai?",
            body: "Bohot log 'I', 'my', aur 'me' mein confuse hote hain. Yeh table WhatsApp chat jaisi simple hai — ek baar dekh lo:",
            examples: [
              { hi: "I = main | my = mera | me = mujhe", en: "I love my mother. Help me!", note: "Kaam karne wala = I, haq/rishta = my, jis par asar ho = me" },
              { hi: "He = woh | his = uska | him = usko (ladka)", en: "He has his pen. Call him.", note: "Ladke ke liye: He / his / him" },
              { hi: "She = woh | her = uski / usko (ladki)", en: "She reads her book. Help her.", note: "Ladki ke liye: She / her / her" },
              { hi: "We / our / us | They / their / them", en: "We love our home. Help us!", note: "Hamara = our, humein = us | Unka = their, unhein = them" }
            ],
            tip: "💡 Trick: 'Mera/Meri/Mere' bolna ho toh my, your, his, her, our, their. Aur sentence ke baad mein 'mujhe/usko/unhein' bolna ho toh me, him, her, us, them!"
          },
          {
            type: "fill",
            q: "This is _____ book.",
            hi: "Yeh meri book hai.",
            options: ["my", "me", "I", "mine"],
            correct: "my",
            explain: "'Meri book' = 'my book'. Rishta ya haq batane ke liye 'my' aata hai."
          },
          {
            type: "fill",
            q: "Please help _____.",
            hi: "Please mujhe help karo.",
            options: ["me", "I", "my", "we"],
            correct: "me",
            explain: "Action ('help') ke baad 'mujhe' ke liye 'me' lagta hai, 'I' nahi!"
          },
          {
            type: "mcq",
            q: "\"Ladka apni maa se pyaar karta hai\" — sahi sentence kaunsa hai?",
            options: ["He loves his mother.", "He loves him mother.", "His loves he mother.", "He loves her mother."],
            correct: "He loves his mother.",
            explain: "Ladke ka 'apna/uska' ke liye 'his' use hota hai: 'He loves his mother.'"
          }
        ]
      },
      {
        id: "bb-3",
        title: "Action Words vs Describing Words (Verbs & Adjectives)",
        sub: "Kaam kya hai aur cheez kaisi hai — pehchano!",
        slides: [
          {
            type: "teach",
            badge: "Verbs & Adjectives",
            title: "Action (Verb) aur Quality (Adjective)",
            body: "Har sentence mein do tarah ke main words aate hain: 1) Action word (Verb) jo batata hai kya kaam ho raha hai — jaise eat, walk, sleep, open. 2) Describing word (Adjective) jo batata hai cheez kaisi hai — jaise big, happy, hot, sweet.",
            examples: [
              { hi: "Action words (Kaam): run, eat, read, help", en: "Birds fly. Children play.", note: "Jisse kisi kaam ke karne ka pata chale" },
              { hi: "Describing words (Kaisa?): hot, sweet, tall, tired", en: "The tea is hot. The tree is tall.", note: "Jo kisi cheez ya insaan ke baare mein bataye" }
            ],
            tip: "💡 Test karne ke liye poochho: 'Kya kar raha hai?' = Verb. 'Kaisa hai?' = Adjective!"
          },
          {
            type: "mcq",
            q: "\"The small boy runs fast.\" — Is sentence mein ACTION word (kaam) kaunsa hai?",
            options: ["runs", "small", "boy", "the"],
            correct: "runs",
            explain: "'runs' (bhagta hai) ek kaam hai, isliye yeh Verb hai. 'small' batata hai boy kaisa hai."
          },
          {
            type: "mcq",
            q: "\"She eats sweet fruit.\" — Ismein DESCRIBING word (kaisa hai?) kaunsa hai?",
            options: ["sweet", "eats", "she", "fruit"],
            correct: "sweet",
            explain: "'sweet' (meetha) batata hai fruit kaisa hai, isliye yeh describing word hai."
          }
        ]
      },
      {
        id: "bb-4",
        title: "A, An, The aur This / That / These / Those",
        sub: "Kab 'a' lagayein, kab 'an', aur paas/door ke words",
        slides: [
          {
            type: "teach",
            badge: "Articles · A / An / The",
            title: "A, An, The ka bilkul simple rule",
            body: "1 cheez ke liye 'a' ya 'an' lagta hai. Agar word bolne mein a, e, i, o, u (vowel sound — jaise apple, egg, orange, hour) se shuru ho toh 'an' lagao. Baaki sab 1 cheez ke liye 'a' lagao. Aur jab kisi khaas cheez ki baat ho (jiske baare mein dono jaante hon) toh 'the' lagao!",
            examples: [
              { hi: "Ek seb, ek anda, ek santra", en: "an apple, an egg, an orange", note: "Vowel sound (a, e, i, o) = 'an'" },
              { hi: "Ek kitab, ek ladka, ek school", en: "a book, a boy, a school", note: "Normal sound = 'a'" },
              { hi: "Woh suraj, woh door (khaas)", en: "the sun, Open the door!", note: "Jo ek hi ho ya saamne dikh raha ho = 'the'" }
            ],
            tip: "💡 Yaad rakho: 'an' sirf 1 cheez ke saath aata hai — kabhi 'an apples' mat bolna!"
          },
          {
            type: "fill",
            q: "He eats _____ apple every morning.",
            hi: "Woh har subah ek seb khata hai.",
            options: ["an", "a", "these", "those"],
            correct: "an",
            explain: "'apple' ki shuruat 'a' vowel sound se hoti hai, isliye 'an apple' sahi hai."
          },
          {
            type: "teach",
            badge: "Pointing Words",
            title: "This, That, These, Those — Paas ya Door!",
            body: "Haath se ishara karte waqt yeh 4 words use hote hain: Paas ki 1 cheez = This (yeh). Door ki 1 cheez = That (woh). Paas ki zyada cheezein = These (yeh sab). Door ki zyada cheezein = Those (woh sab).",
            examples: [
              { hi: "Yeh mera pen hai (paas, 1)", en: "This is my pen.", note: "Paas + 1 = This" },
              { hi: "Woh ek bada pahad hai (door, 1)", en: "That is a big mountain.", note: "Door + 1 = That" },
              { hi: "Yeh meri books hain (paas, zyada)", en: "These are my books.", note: "Paas + zyada = These" },
              { hi: "Woh birds ud rahi hain (door, zyada)", en: "Those birds are flying.", note: "Door + zyada = Those" }
            ]
          },
          {
            type: "fill",
            q: "_____ are my red shoes.",
            hi: "Yeh (paas mein rakhe) mere red shoes hain.",
            options: ["These", "This", "That", "An"],
            correct: "These",
            explain: "'shoes' ek se zyada hain aur paas hain, isliye 'These' aayega."
          }
        ]
      }
    ],
    test: {
      title: "Concept 2 Test: Words ke Kaam",
      sub: "Pronouns, My/Me, A/An/The, aur This/That test karo",
      questions: [
        {
          type: "fill",
          q: "_____ is my best friend. (boy)",
          hi: "Woh mera best friend hai.",
          options: ["He", "She", "It", "Me"],
          correct: "He",
          explain: "Ladke ke liye 'He' use hota hai."
        },
        {
          type: "fill",
          q: "Give _____ the red pen.",
          hi: "Mujhe red pen do.",
          options: ["me", "I", "my", "he"],
          correct: "me",
          explain: "Action ('Give') ke baad 'mujhe' ke liye 'me' lagta hai."
        },
        {
          type: "mcq",
          q: "Kis word ke aage 'an' lagega?",
          options: ["old man", "big house", "red car", "small dog"],
          correct: "old man",
          explain: "'old' ki shuruat 'o' vowel sound se hoti hai → 'an old man'."
        },
        {
          type: "tf",
          q: "Kya yeh sentence sahi hai?\n\"This are my books.\"",
          options: ["True", "False"],
          correct: "False",
          explain: "Galat! 'books' ek se zyada hain, isliye 'These are my books.' hona chahiye."
        },
        {
          type: "fill",
          q: "The girl loves _____ family.",
          hi: "Ladki apni family se pyaar karti hai.",
          options: ["her", "his", "she", "him"],
          correct: "her",
          explain: "Ladki ka 'apni/uski' ke liye 'her' lagta hai."
        },
        {
          type: "order",
          q: "Woh (door) ek bada tree hai.",
          words: ["That", "is", "a", "tall", "tree."],
          correct: "That is a tall tree.",
          explain: "Door ki 1 cheez ke liye 'That', aur 'tall' hamesha 'tree' se pehle."
        }
      ]
    }
  },

  {
    id: "basic-patterns",
    num: 3,
    icon: "🧱",
    title: "Basic Sentence Patterns (Am/Is/Are, Have/Has, Can, There is)",
    sub: "Roz bole jane wale 4 sabse zaroori English patterns",
    lessons: [
      {
        id: "bp-1",
        title: "Hona: Am, Is, Are (Jab koi action na ho)",
        sub: "Kaun kya hai, kaisa hai, ya kahan hai — batane ka tareeka",
        slides: [
          {
            type: "teach",
            badge: "Pattern 1 · Am / Is / Are",
            title: "Bina kaam wale sentences mein Am / Is / Are!",
            body: "Kai baar sentence mein koi kaam (eat/run) nahi hota — bas batana hota hai ki koi khush hai, student hai, ya ghar par hai. Tab English mein 'am', 'is', ya 'are' lagana zaroori hota hai!",
            examples: [
              { hi: "Main khush hoon. (I → am)", en: "I am happy.", note: "Sirf 'I' ke saath hamesha 'am'" },
              { hi: "Woh ek teacher hai. (He/She/It/1 naam → is)", en: "She is a teacher.", note: "1 person ya 1 cheez = 'is'" },
              { hi: "Tum ache ho. / Hum ghar par hain. (You/We/They → are)", en: "They are at home.", note: "You ya ek se zyada = 'are'" }
            ],
            tip: "💡 Kabhi 'I happy' ya 'She doctor' mat bolna — beech mein 'am / is / are' zaroor lagao!"
          },
          {
            type: "fill",
            q: "I _____ a good student.",
            hi: "Main ek achha student hoon.",
            options: ["am", "is", "are", "be"],
            correct: "am",
            explain: "'I' ke saath hamesha 'am' lagta hai."
          },
          {
            type: "fill",
            q: "The apples _____ sweet.",
            hi: "Seb meethe hain.",
            options: ["are", "is", "am", "was"],
            correct: "are",
            explain: "'apples' ek se zyada hain (plural), isliye 'are' lagega."
          },
          {
            type: "tf",
            q: "Kya yeh sentence sahi hai?\n\"My brother is at school.\"",
            options: ["True", "False"],
            correct: "True",
            explain: "Bilkul sahi! 'My brother' 1 ladka hai, isliye 'is' aayega."
          }
        ]
      },
      {
        id: "bp-2",
        title: "Paas Hona: Have aur Has",
        sub: "Mere paas hai / Uske paas hai — English mein kaise bolein?",
        slides: [
          {
            type: "teach",
            badge: "Pattern 2 · Have / Has",
            title: "Kuch 'paas hona' batane ke liye Have / Has",
            body: "Agar batana ho ki tumhare paas phone hai, ya uske paas red bag hai, toh 'have' ya 'has' lagate hain. Rule super easy hai: I, You, We, They → HAVE. Sirf He, She, It (ya 1 naam) → HAS!",
            examples: [
              { hi: "Mere paas ek pen hai.", en: "I have a pen.", note: "I / You / We / They → have" },
              { hi: "Unke paas ek bada ghar hai.", en: "They have a big house.", note: "They → have" },
              { hi: "Uske (ladki) paas ek gold ring hai.", en: "She has a gold ring.", note: "He / She / It → has" },
              { hi: "Dog ke paas ek bone hai.", en: "The dog has a bone.", note: "1 dog = It → has" }
            ],
            tip: "💡 Trick: 'I' aur 'You' special hain — inke saath hamesha 'have' lagta hai, 'has' nahi!"
          },
          {
            type: "fill",
            q: "She _____ a blue bag.",
            hi: "Uske paas ek blue bag hai.",
            options: ["has", "have", "is", "are"],
            correct: "has",
            explain: "'She' (1 ladki) ke saath hamesha 'has' lagta hai."
          },
          {
            type: "fill",
            q: "We _____ two cats and one dog.",
            hi: "Humare paas do cats aur ek dog hai.",
            options: ["have", "has", "is", "am"],
            correct: "have",
            explain: "'We' ke saath hamesha 'have' use hota hai."
          },
          {
            type: "order",
            q: "Mere paas ek chhota phone hai.",
            words: ["I", "have", "a", "small", "phone."],
            correct: "I have a small phone.",
            explain: "I + have + a small phone."
          }
        ]
      },
      {
        id: "bp-3",
        title: "Kar Sakna: Can aur Can't",
        sub: "Sabse aasaan power word — sabke saath same!",
        slides: [
          {
            type: "teach",
            badge: "Pattern 3 · Can / Can't",
            title: "Can = Sakta hoon | Can't = Nahi kar sakta",
            body: "'Can' English ka sabse aasaan word hai! Chahe I ho, She ho, ya They ho — sabke saath bilkul same 'can' lagta hai. Aur 'can' ke baad verb hamesha simple rehti hai (kabhi -s ya -ing nahi lagta)!",
            examples: [
              { hi: "Main tair sakta hoon.", en: "I can swim.", note: "I + can + swim" },
              { hi: "Woh English padh sakti hai.", en: "She can read English.", note: "She ke saath bhi 'can' aur simple 'read'" },
              { hi: "Birds ud nahi sakti (agar injured ho) / Woh fly nahi kar sakta.", en: "He cannot fly. / He can't fly.", note: "cannot ya short mein can't" }
            ],
            tip: "💡 Kabhi 'She cans swim' ya 'She can swims' mat bolna — 'can' ke saath kabhi 's' nahi lagta!"
          },
          {
            type: "fill",
            q: "The bird _____ fly high in the sky.",
            hi: "Bird aasman mein upar ud sakti hai.",
            options: ["can", "is", "has", "am"],
            correct: "can",
            explain: "Koi kaam 'kar sakti hai' ke liye 'can' lagta hai."
          },
          {
            type: "tf",
            q: "Kya yeh sentence sahi hai?\n\"He can runs very fast.\"",
            options: ["True", "False"],
            correct: "False",
            explain: "Galat! 'can' ke baad action word hamesha simple rehta hai: 'He can run very fast.'"
          }
        ]
      },
      {
        id: "bp-4",
        title: "Kahin Kuch Hona: There is / There are",
        sub: "'Kamre mein ek kitab hai' ko English mein kaise bolein?",
        slides: [
          {
            type: "teach",
            badge: "Pattern 4 · There is / There are",
            title: "'Kahin par kuch hai' = There is / There are",
            body: "Hindi mein hum bolte hain: \"Park mein ek tree hai.\" Bohot log galti se bol dete hain \"In the park has a tree\" — yeh galat hai! Jab batana ho ki kisi jagah par koi cheez maujood hai, toh shuruat 'There is' (1 cheez) ya 'There are' (zyada cheezein) se karo!",
            examples: [
              { hi: "Table par ek cup hai. (1 cheez)", en: "There is a cup on the table.", note: "1 cheez → There is" },
              { hi: "Park mein bahut trees hain. (zyada)", en: "There are many trees in the park.", note: "Zyada cheezein → There are" },
              { hi: "Bag mein kuch khana hai.", en: "There is some food in the bag.", note: "Food / water jaise words ke liye bhi There is" }
            ],
            tip: "💡 Yaad rakho: Jagah batani ho toh pehle 'There is / There are' bolo, jagah end mein!"
          },
          {
            type: "fill",
            q: "_____ a big dog in the yard.",
            hi: "Yard mein ek bada dog hai.",
            options: ["There is", "There are", "It have", "Have"],
            correct: "There is",
            explain: "1 bada dog hai, isliye 'There is' lagega."
          },
          {
            type: "fill",
            q: "_____ ten students in the room.",
            hi: "Room mein ten students hain.",
            options: ["There are", "There is", "It is", "Has"],
            correct: "There are",
            explain: "'ten students' ek se zyada hain, isliye 'There are' sahi hai."
          },
          {
            type: "order",
            q: "Box mein ek kitab hai.",
            words: ["There", "is", "a", "book", "in", "the", "box."],
            correct: "There is a book in the box.",
            explain: "Pehle 'There is a book', phir jagah 'in the box'."
          }
        ]
      }
    ],
    test: {
      title: "Concept 3 Test: Basic Patterns",
      sub: "Am/Is/Are, Have/Has, Can, aur There is/are test karo",
      questions: [
        {
          type: "fill",
          q: "We _____ very happy today.",
          hi: "Hum aaj bahut happy hain.",
          options: ["are", "is", "am", "has"],
          correct: "are",
          explain: "'We' ke saath hamesha 'are' lagta hai."
        },
        {
          type: "fill",
          q: "The boy _____ a new yellow shirt.",
          hi: "Ladke ke paas ek new yellow shirt hai.",
          options: ["has", "have", "are", "am"],
          correct: "has",
          explain: "'The boy' 1 person hai, isliye 'has' lagta hai."
        },
        {
          type: "tf",
          q: "Kya yeh sentence sahi hai?\n\"She can swim in the river.\"",
          options: ["True", "False"],
          correct: "True",
          explain: "Bilkul sahi! 'She + can + swim' (simple verb) ekdam perfect hai."
        },
        {
          type: "mcq",
          q: "\"Bag mein 3 apples hain\" — sahi English chuno:",
          options: ["There are three apples in the bag.", "There is three apples in the bag.", "In the bag has three apples.", "Have three apples in the bag."],
          correct: "There are three apples in the bag.",
          explain: "3 apples (plural) hain, isliye 'There are' use hoga."
        },
        {
          type: "tf",
          q: "Kya yeh sentence sahi hai?\n\"I has a red pen.\"",
          options: ["True", "False"],
          correct: "False",
          explain: "Galat! 'I' ke saath hamesha 'have' aata hai: 'I have a red pen.'"
        },
        {
          type: "order",
          q: "Woh achha khana bana sakti hai.",
          words: ["She", "can", "cook", "good", "food."],
          correct: "She can cook good food.",
          explain: "She + can + cook + good food."
        }
      ]
    }
  },

  {
    id: "singular-plural",
    num: 4,
    icon: "🔢",
    title: "Ek aur Zyada (Singular & Plural)",
    sub: "1 se zyada cheezon ke naam aur ginne / na-ginne wale words",
    lessons: [
      {
        id: "sp-1",
        title: "1 se Zyada kaise banayein? (-s, -es, -ies)",
        sub: "Book → Books, Box → Boxes, Story → Stories",
        slides: [
          {
            type: "teach",
            badge: "Rule 1 · -s aur -es",
            title: "Zyadatar words mein bas 's' jod do!",
            body: "Jab koi cheez 1 se zyada ho (2, 3, many), toh word ke end mein 's' laga dete hain. Par jin words ke end mein s, sh, ch, x, ya o aaye — unke end mein '-es' lagta hai taaki bolne mein aasaan rahe!",
            examples: [
              { hi: "1 kitab → bahut kitabein", en: "one book → two books", note: "Simple + s" },
              { hi: "1 dibba → bahut dibbe", en: "one box → two boxes", note: "x pe khatam = + es" },
              { hi: "1 bus → bahut buses", en: "one bus → three buses", note: "s pe khatam = + es" },
              { hi: "1 aaloo → bahut aaloo", en: "one potato → four potatoes", note: "o pe khatam = + es" }
            ],
            tip: "💡 Agar word 'y' par khatam ho (jaise story, city, baby), toh 'y' hata kar '-ies' laga do → stories, cities!"
          },
          {
            type: "fill",
            q: "I have three _____ in my bag.",
            hi: "Mere bag mein teen books hain.",
            options: ["books", "book", "bookes", "bookies"],
            correct: "books",
            explain: "Simple word 'book' mein bas '-s' lagta hai → 'books'."
          },
          {
            type: "fill",
            q: "There are two big _____ on the table.",
            hi: "Table par do bade boxes hain.",
            options: ["boxes", "boxs", "box", "boxies"],
            correct: "boxes",
            explain: "'box' ke end mein 'x' hai, isliye '-es' lagega → 'boxes'."
          },
          {
            type: "mcq",
            q: "'Story' ka plural (ek se zyada) kya hoga?",
            options: ["stories", "storys", "storyes", "story"],
            correct: "stories",
            explain: "'y' hatakar '-ies' lagta hai → 'stories'."
          }
        ]
      },
      {
        id: "sp-2",
        title: "Special Words & Many / Much / Some",
        sub: "Child → Children, Man → Men, aur Pani ko ginte nahi!",
        slides: [
          {
            type: "teach",
            badge: "Rule 2 · Special Words",
            title: "Kuch words mein 's' nahi lagta — poora word badalta hai!",
            body: "English mein kuch common daily words aise hain jinmein 's' nahi lagta, unka naya form yaad rakhna padta hai:",
            examples: [
              { hi: "1 bachcha → bahut bachche", en: "child → children", note: "Kabhi 'childs' mat bolna!" },
              { hi: "1 aadmi → bahut aadmi | 1 aurat → bahut auratein", en: "man → men | woman → women", note: "'a' badal kar 'e' ho jata hai" },
              { hi: "1 insaan → bahut log", en: "person → people", note: "Sabse common word!" },
              { hi: "1 pair → 2 pair | 1 daant → bahut daant", en: "foot → feet | tooth → teeth", note: "oo → ee ho jata hai" }
            ],
            tip: "💡 'Fish' aur 'Sheep' ek ho ya das — dono mein 'fish' hi rehta hai!"
          },
          {
            type: "fill",
            q: "The _____ are playing in the park.",
            hi: "Bachche park mein khel rahe hain.",
            options: ["children", "childs", "child", "childrens"],
            correct: "children",
            explain: "'child' ka plural 'children' hota hai ('childs' ya 'childrens' galat hai)."
          },
          {
            type: "teach",
            badge: "Rule 3 · Many vs Much",
            title: "Ginne wali cheez = Many | Na-ginne wali = Much",
            body: "Jin cheezon ko 1, 2, 3 karke gin sakte hain (books, apples, friends) unke liye MANY lagta hai. Jin cheezon ko gin nahi sakte (water, milk, sugar, money, time) unke liye MUCH lagta hai — aur unmein kabhi '-s' nahi lagta!",
            examples: [
              { hi: "Bahut saari kitabein (gin sakte hain)", en: "many books", note: "Countable → many + -s" },
              { hi: "Bahut saara pani (nahi gin sakte)", en: "much water", note: "Uncountable → much (kabhi 'waters' nahi)" },
              { hi: "Thoda pani / Kuch seb (dono mein chalta hai)", en: "some water / some apples", note: "'some' dono ke saath use kar sakte ho!" }
            ]
          },
          {
            type: "fill",
            q: "We don't have _____ water.",
            hi: "Humare paas zyada pani nahi hai.",
            options: ["much", "many", "a", "two"],
            correct: "much",
            explain: "Pani ko gin nahi sakte, isliye 'much water' sahi hai."
          },
          {
            type: "tf",
            q: "Kya yeh sentence sahi hai?\n\"There are many peoples here.\"",
            options: ["True", "False"],
            correct: "False",
            explain: "Galat! 'people' khud hi plural (bahut log) hai — kabhi 'peoples' nahi bolte: 'many people'."
          }
        ]
      }
    ],
    test: {
      title: "Concept 4 Test: Singular & Plural",
      sub: "Ek aur zyada ke sabhi rules check karo",
      questions: [
        {
          type: "fill",
          q: "There are two _____ on the road.",
          hi: "Road par do buses hain.",
          options: ["buses", "buss", "bus", "busies"],
          correct: "buses",
          explain: "'bus' 's' par khatam hota hai, isliye '-es' lagega → 'buses'."
        },
        {
          type: "mcq",
          q: "Inmein se kaunsa plural word SAHI hai?",
          options: ["children", "childs", "mans", "peoples"],
          correct: "children",
          explain: "child → children, man → men, person → people."
        },
        {
          type: "fill",
          q: "How _____ apples do you want?",
          hi: "Tumhein kitne apples chahiye?",
          options: ["many", "much", "a", "an"],
          correct: "many",
          explain: "Apples ko 1, 2, 3 karke gin sakte hain, isliye 'many'."
        },
        {
          type: "tf",
          q: "Kya yeh sahi hai?\n\"She drinks much milks.\"",
          options: ["True", "False"],
          correct: "False",
          explain: "Galat! Milk ko gin nahi sakte, isliye 'milks' nahi hoga — sirf 'much milk'."
        },
        {
          type: "fill",
          q: "My brother knows many funny _____.",
          hi: "Mere brother ko bahut saari funny stories pata hain.",
          options: ["stories", "storys", "story", "storyes"],
          correct: "stories",
          explain: "'story' ka plural 'y' hatakar '-ies' se banta hai → 'stories'."
        }
      ]
    }
  },

  {
    id: "prepositions",
    num: 5,
    icon: "📍",
    title: "Jagah aur Direction (In, On, At, To, From, With)",
    sub: "Chhote words jo jagah aur connection batate hain",
    lessons: [
      {
        id: "pr-1",
        title: "Jagah: In, On, At, Under, Near",
        sub: "Andar, upar, neeche, ya paas — sahi word lagao",
        slides: [
          {
            type: "teach",
            badge: "Place Words · 1",
            title: "In (Andar), On (Upar), At (Jagah par)",
            body: "Jab batana ho koi cheez kahan hai, toh yeh teen words roz kaam aate hain:",
            examples: [
              { hi: "IN = Kisi cheez ke ANDAR", en: "The pen is in the bag.", note: "in the room, in the box, in India" },
              { hi: "ON = Kisi surface ke UPAR touch karte hue", en: "The cup is on the table.", note: "on the bed, on the floor, on the wall" },
              { hi: "AT = Kisi exact jagah par", en: "She is at school. / I am at home.", note: "at school, at home, at the door" }
            ],
            tip: "💡 Ghar ya school ke liye 'at home' aur 'at school' sabse natural hota hai!"
          },
          {
            type: "fill",
            q: "The food is _____ the table.",
            hi: "Khana table ke upar hai.",
            options: ["on", "in", "under", "to"],
            correct: "on",
            explain: "Table ke upar rakha hai (touch kar raha hai), isliye 'on'."
          },
          {
            type: "teach",
            badge: "Place Words · 2",
            title: "Under (Neeche), Near (Paas), Behind (Peechhe)",
            body: "Aur yeh 3 simple position words bhi daily stories aur chat mein aate hain:",
            examples: [
              { hi: "UNDER = Neeche", en: "The cat is under the chair.", note: "Ped ke neeche = under the tree" },
              { hi: "NEAR = Paas mein", en: "My house is near the park.", note: "School ke paas = near the school" },
              { hi: "BEHIND = Peechhe", en: "The boy hid behind the door.", note: "Darwaze ke peechhe = behind the door" }
            ]
          },
          {
            type: "fill",
            q: "The dog is sleeping _____ the tree.",
            hi: "Dog ped ke neeche so raha hai.",
            options: ["under", "on", "to", "from"],
            correct: "under",
            explain: "Ped ke neeche = 'under the tree'."
          },
          {
            type: "fill",
            q: "We are _____ home right now.",
            hi: "Hum abhi ghar par hain.",
            options: ["at", "on", "under", "behind"],
            correct: "at",
            explain: "Ghar par hone ke liye 'at home' use hota hai."
          }
        ]
      },
      {
        id: "pr-2",
        title: "Aana-Jana aur Saath: To, From, With, For",
        sub: "Kahan ja rahe ho, kahan se aaye ho, aur kiske saath?",
        slides: [
          {
            type: "teach",
            badge: "Connection Words",
            title: "To, From, With, For — Daily Chat ke 4 Best Words",
            body: "Yeh 4 words har dusre sentence mein use hote hain:",
            examples: [
              { hi: "TO = Kisi jagah ki taraf jana", en: "I walk to school.", note: "go to school, talk to a friend" },
              { hi: "FROM = Kisi jagah ya insaan se", en: "She came from the market.", note: "from home, a gift from my mother" },
              { hi: "WITH = Kisi ke saath (ya kisi cheez se)", en: "I play with my friend.", note: "write with a pen, tea with sugar" },
              { hi: "FOR = Kisi ke liye", en: "This apple is for you.", note: "food for the family" }
            ],
            tip: "💡 Dhyan rakho: 'home' ke saath 'go home' bolte hain (bina 'to' ke), baaki sab jagah ke saath 'go to school', 'go to the park'!"
          },
          {
            type: "fill",
            q: "I go _____ the market every Sunday.",
            hi: "Main har Sunday market jata hoon.",
            options: ["to", "from", "with", "under"],
            correct: "to",
            explain: "Kisi jagah jane ke liye 'go to' use hota hai."
          },
          {
            type: "fill",
            q: "I drink milk _____ my sister.",
            hi: "Main apni sister ke saath milk peeta hoon.",
            options: ["with", "from", "for", "at"],
            correct: "with",
            explain: "'ke saath' = 'with'."
          },
          {
            type: "fill",
            q: "This gift is _____ my mother.",
            hi: "Yeh gift meri mother ke liye hai.",
            options: ["for", "to", "in", "on"],
            correct: "for",
            explain: "'ke liye' = 'for'."
          }
        ]
      }
    ],
    test: {
      title: "Concept 5 Test: Jagah aur Direction",
      sub: "In, On, At, Under, To, From, With, For test karo",
      questions: [
        {
          type: "fill",
          q: "The keys are _____ my pocket.",
          hi: "Keys meri pocket ke andar hain.",
          options: ["in", "on", "to", "for"],
          correct: "in",
          explain: "Pocket ke andar = 'in my pocket'."
        },
        {
          type: "fill",
          q: "The book is _____ the desk.",
          hi: "Book desk ke upar rakhi hai.",
          options: ["on", "in", "from", "with"],
          correct: "on",
          explain: "Desk ki surface ke upar = 'on the desk'."
        },
        {
          type: "fill",
          q: "He got a letter _____ the king.",
          hi: "Use king se ek letter mila.",
          options: ["from", "to", "at", "under"],
          correct: "from",
          explain: "Kisi se milne ke liye 'from' lagta hai."
        },
        {
          type: "order",
          q: "Woh apne dost ke saath khelta hai.",
          words: ["He", "plays", "with", "his", "friend."],
          correct: "He plays with his friend.",
          explain: "He + plays + with + his friend."
        },
        {
          type: "tf",
          q: "Kya yeh sentence sahi hai?\n\"The cat sat under the bed.\"",
          options: ["True", "False"],
          correct: "True",
          explain: "Bilkul sahi! 'under the bed' matlab bed ke neeche."
        }
      ]
    }
  },

  {
    id: "tenses",
    num: 6,
    icon: "⏳",
    title: "Time aur Tenses (Roz, Abhi, Kal, Aane Wala Kal)",
    sub: "A1 ke 4 zaroori tenses — aasaan Hinglish rules ke saath",
    lessons: [
      {
        id: "tn-1",
        title: "Rozana ki Aadat: Simple Present & He/She '-s' Rule",
        sub: "Main jata hoon (I go) vs Woh jati hai (She goes)",
        slides: [
          {
            type: "teach",
            badge: "Tense 1 · Roz ki Baat",
            title: "He, She, It ke saath Verb mein '-s' lagao!",
            body: "Jo kaam roz hota hai ya aadat hai (jaise roz school jana, pani peena), uske liye verb bilkul simple rehti hai: I eat, You eat, We eat, They eat. PAR ek magic rule hai: Agar kaam karne wala akela He, She, It, ya 1 naam ho — toh verb ke end mein '-s' ya '-es' chipak jata hai!",
            examples: [
              { hi: "Main seb khata hoon. (I)", en: "I eat an apple.", note: "I / You / We / They → simple verb (no -s)" },
              { hi: "Woh seb khati hai. (She)", en: "She eats an apple.", note: "He / She / It → verb + s!" },
              { hi: "Woh school jata hai. (He)", en: "He goes to school.", note: "go → goes, do → does" },
              { hi: "Kutta tez bhagta hai. (1 dog = It)", en: "The dog runs fast.", note: "1 dog → runs" }
            ],
            tip: "💡 Yaad rakhne ka trick: Akela banda (He/She/It) akela feel karta hai, isliye uski verb ko ek dost '-s' milta hai!"
          },
          {
            type: "fill",
            q: "My sister _____ English every day.",
            hi: "Meri sister roz English padhti hai.",
            options: ["reads", "read", "reading", "am read"],
            correct: "reads",
            explain: "'My sister' = 1 ladki (She), isliye 'read' mein '-s' lagega → 'reads'."
          },
          {
            type: "fill",
            q: "We _____ to the park on Sunday.",
            hi: "Hum Sunday ko park jate hain.",
            options: ["go", "goes", "going", "went"],
            correct: "go",
            explain: "'We' ke saath '-s' nahi lagta, sirf simple 'go'."
          },
          {
            type: "tf",
            q: "Kya yeh sentence sahi hai?\n\"He go to school every morning.\"",
            options: ["True", "False"],
            correct: "False",
            explain: "Galat! 'He' ke saath 'goes' aata hai: 'He goes to school every morning.'"
          }
        ]
      },
      {
        id: "tn-2",
        title: "Abhi Ho Raha Hai: Present Continuous (-ing)",
        sub: "Main padh raha hoon → I am reading",
        slides: [
          {
            type: "teach",
            badge: "Tense 2 · Abhi Is Waqt",
            title: "Jo kaam ABHI chal raha hai: am/is/are + verb-ing",
            body: "Agar koi kaam bilkul abhi is waqt ho raha hai ('raha hoon / rahi hai / rahe hain'), toh 2 cheezein ek saath lagao: pehle 'am / is / are', aur phir action word mein '-ing'!",
            examples: [
              { hi: "Main ek book padh raha hoon.", en: "I am reading a book.", note: "I am + read-ing" },
              { hi: "Mother khana bana rahi hai.", en: "Mother is cooking food.", note: "Mother is + cook-ing" },
              { hi: "Bachche khel rahe hain.", en: "The children are playing.", note: "Children are + play-ing" }
            ],
            tip: "💡 Kabhi 'I reading' (bina am/is/are ke) mat bolna — hamesha 'I am reading' bolo!"
          },
          {
            type: "fill",
            q: "Look! The bird _____ now.",
            hi: "Dekho! Bird abhi ud rahi hai.",
            options: ["is flying", "fly", "flew", "flying"],
            correct: "is flying",
            explain: "Abhi ho raha hai + 1 bird, isliye 'is flying'."
          },
          {
            type: "order",
            q: "Hum abhi pani pee rahe hain.",
            words: ["We", "are", "drinking", "water", "now."],
            correct: "We are drinking water now.",
            explain: "We + are + drinking + water + now."
          }
        ]
      },
      {
        id: "tn-3",
        title: "Ho Chuka: Simple Past (Was/Were & -ed)",
        sub: "Kal ki baat: Main khush tha (was) aur maine help ki (helped)",
        slides: [
          {
            type: "teach",
            badge: "Tense 3A · Past (Tha / The)",
            title: "Kal ki sthiti: Was aur Were + Action mein '-ed'",
            body: "Jab kal (yesterday / in the past) ki baat karein: 1) Bina action ke 'tha/thi/the' bolna ho toh: I/He/She/It → WAS, aur You/We/They → WERE. 2) Action words mein zyadatar end mein '-ed' jod dete hain (walk → walked, play → played, help → helped)!",
            examples: [
              { hi: "Main kal thaka hua tha.", en: "I was tired yesterday.", note: "I / He / She / It → was" },
              { hi: "Hum kal park mein the.", en: "We were in the park yesterday.", note: "You / We / They → were" },
              { hi: "Usne apni mother ki help ki.", en: "She helped her mother.", note: "help + ed = helped" },
              { hi: "Humne kal football khela.", en: "We played football yesterday.", note: "play + ed = played" }
            ],
            tip: "💡 Past tense mein He/She ke liye alag rule nahi hai — sabke saath 'helped', 'played', 'walked' same rehta hai!"
          },
          {
            type: "fill",
            q: "Yesterday, the weather _____ very cold.",
            hi: "Kal weather bahut cold tha.",
            options: ["was", "were", "is", "are"],
            correct: "was",
            explain: "Yesterday (past) + 1 cheez ('weather'), isliye 'was' aayega."
          },
          {
            type: "fill",
            q: "The boy _____ the heavy door.",
            hi: "Ladke ne heavy door khola.",
            options: ["opened", "open", "opens", "opening"],
            correct: "opened",
            explain: "Past mein action karne ke liye 'open' → 'opened'."
          },
          {
            type: "tf",
            q: "Kya yeh sentence sahi hai?\n\"They was very happy yesterday.\"",
            options: ["True", "False"],
            correct: "False",
            explain: "Galat! 'They' (ek se zyada) ke saath past mein 'were' lagta hai: 'They were very happy yesterday.'"
          }
        ]
      },
      {
        id: "tn-4",
        title: "Rule Todne wale Past Words (Go→Went, Eat→Ate...)",
        sub: "Daily life ke sabse common words jo '-ed' nahi lete",
        slides: [
          {
            type: "teach",
            badge: "Tense 3B · Irregular Past",
            title: "In 10 words mein '-ed' nahi lagta — seedha yaad rakho!",
            body: "Daily English ke kuch sabse zyada use hone wale words past mein apna roop badal lete hain (kabhi 'goed' ya 'eated' mat bolna!):",
            examples: [
              { hi: "go → went (gaya) | come → came (aaya)", en: "I went to school. She came home.", note: "Kabhi 'goed' nahi!" },
              { hi: "eat → ate (khaya) | drink → drank (piya)", en: "He ate rice. We drank milk.", note: "Kabhi 'eated' nahi!" },
              { hi: "see → saw (dekha) | say → said (kaha)", en: "I saw a bird. Mom said yes.", note: "Dekha = saw, kaha = said" },
              { hi: "make → made | take → took | give → gave", en: "She made food. He gave me a pen.", note: "Banaya = made, liya = took, diya = gave" }
            ],
            tip: "💡 Yeh sabhi words hamari 1000-word stories mein roz aate hain — ek baar bolke practice karo!"
          },
          {
            type: "fill",
            q: "Yesterday, I _____ to the park with my dog.",
            hi: "Kal main apne dog ke saath park gaya.",
            options: ["went", "goed", "go", "goes"],
            correct: "went",
            explain: "'go' ka past form 'went' hota hai ('goed' galat hai)."
          },
          {
            type: "fill",
            q: "She _____ a sweet apple in the morning.",
            hi: "Usne subah ek meetha seb khaya.",
            options: ["ate", "eated", "eat", "eats"],
            correct: "ate",
            explain: "'eat' ka past form 'ate' hota hai."
          },
          {
            type: "mcq",
            q: "\"Maine ek bada tiger dekha\" — sahi English kya hai?",
            options: ["I saw a big tiger.", "I seed a big tiger.", "I see a big tiger yesterday.", "I was see a big tiger."],
            correct: "I saw a big tiger.",
            explain: "'see' (dekhna) ka past form 'saw' hota hai."
          }
        ]
      },
      {
        id: "tn-5",
        title: "Kal Hoga: Simple Future (Will)",
        sub: "Aane wale kal ke liye bas 'will' lagao!",
        slides: [
          {
            type: "teach",
            badge: "Tense 4 · Future (Tomorrow)",
            title: "Will = Aane wala kal (Sabke saath bilkul same!)",
            body: "Jab bolna ho ki koi kaam baad mein ya kal (tomorrow / next week) hoga — jaise 'Main jaunga', 'Woh help karegi' — toh bas verb se pehle 'will' laga do! Sabke saath (I, you, he, she, we, they) bilkul same 'will' + simple verb aata hai.",
            examples: [
              { hi: "Main kal school jaunga.", en: "I will go to school tomorrow.", note: "I + will + go (simple verb)" },
              { hi: "Woh tumhari help karegi.", en: "She will help you.", note: "Kabhi 'she will helps' mat bolna!" },
              { hi: "Hum kal jeetenge.", en: "We will win tomorrow.", note: "We + will + win" }
            ],
            tip: "💡 'Can' ki tarah 'Will' ke baad bhi verb hamesha simple rehti hai — koi '-s', '-ed', ya '-ing' nahi!"
          },
          {
            type: "fill",
            q: "Tomorrow, we _____ a big party.",
            hi: "Kal hum ek badi party karenge.",
            options: ["will have", "had", "has", "having"],
            correct: "will have",
            explain: "Tomorrow (future) ke liye 'will have' use hota hai."
          },
          {
            type: "order",
            q: "Woh kal ghar aayegi.",
            words: ["She", "will", "come", "home", "tomorrow."],
            correct: "She will come home tomorrow.",
            explain: "She + will + come + home + tomorrow."
          }
        ]
      }
    ],
    test: {
      title: "Concept 6 Test: Time aur Tenses",
      sub: "Present, Continuous, Past aur Future sab ek saath check karo",
      questions: [
        {
          type: "fill",
          q: "He _____ milk every night.",
          hi: "Woh har raat milk peeta hai.",
          options: ["drinks", "drink", "drank", "drinking"],
          correct: "drinks",
          explain: "Roz ki aadat + 'He', isliye verb mein '-s' → 'drinks'."
        },
        {
          type: "fill",
          q: "Listen! The girl _____ a song right now.",
          hi: "Suno! Ladki abhi ek gaana ga rahi hai.",
          options: ["is singing", "sings", "sang", "will sing"],
          correct: "is singing",
          explain: "Kaam abhi ('right now') ho raha hai → 'is singing'."
        },
        {
          type: "fill",
          q: "Yesterday, they _____ at the market.",
          hi: "Kal woh market mein the.",
          options: ["were", "was", "are", "will be"],
          correct: "were",
          explain: "Past + 'they' (ek se zyada) = 'were'."
        },
        {
          type: "mcq",
          q: "\"Usne mujhe ek kitab di\" — sahi Past sentence chuno:",
          options: ["He gave me a book.", "He gived me a book.", "He give me a book.", "He giving me a book."],
          correct: "He gave me a book.",
          explain: "'give' ka past form 'gave' hota hai."
        },
        {
          type: "fill",
          q: "Tomorrow, the king _____ the country.",
          hi: "Kal king country ko protect karega.",
          options: ["will protect", "protected", "protects", "protecting"],
          correct: "will protect",
          explain: "Tomorrow (future) = 'will + simple verb' → 'will protect'."
        },
        {
          type: "tf",
          q: "Kya yeh sentence sahi hai?\n\"She will goes to school tomorrow.\"",
          options: ["True", "False"],
          correct: "False",
          explain: "Galat! 'will' ke baad verb hamesha simple rehti hai: 'She will go to school tomorrow.'"
        }
      ]
    }
  },

  {
    id: "negatives-questions",
    num: 7,
    icon: "❓",
    title: "Nahi Bolna & Sawal Poochna (Not, Do/Does/Did, Wh-)",
    sub: "'Nahi' bolna aur English mein sawal poochna seekho",
    lessons: [
      {
        id: "nq-1",
        title: "\"Nahi\" kaise bolein? (Not, Don't, Doesn't, Didn't)",
        sub: "Am/Is/Are ke saath 'not', aur Actions ke saath 'don't / doesn't / didn't'",
        slides: [
          {
            type: "teach",
            badge: "Negatives · Nahi",
            title: "Seedha 'not' mat lagao — Help word dekho!",
            body: "1) Agar sentence mein pehle se am, is, are, was, were, can, ya will hai — toh unke turant baad 'not' laga do (I am not sad, She cannot swim).\n2) Par agar sentence mein seedha action hai (jaise I like, She eats, He went) — toh 'I not like' GALAT hai! Wahan helper lagta hai:\n• I / You / We / They → don't\n• He / She / It → doesn't (aur verb se -s hat jata hai!)\n• Past (kal nahi kiya) → didn't + simple verb!",
            examples: [
              { hi: "Main thaka nahi hoon.", en: "I am not tired.", note: "am + not" },
              { hi: "Mujhe coffee pasand nahi hai.", en: "I don't like coffee.", note: "I/You/We/They → don't" },
              { hi: "Woh meat nahi khati.", en: "She doesn't eat meat.", note: "She → doesn't eat ('eats' ka s hat gaya!)" },
              { hi: "Woh kal school nahi gaya.", en: "He didn't go to school yesterday.", note: "Past nahi → didn't + go ('went' nahi!)" }
            ],
            tip: "💡 Golden Rule: Jab 'doesn't' ya 'didn't' aa jaye, toh main action word wapas bilkul SIMPLE (eat, go, play) ho jata hai!"
          },
          {
            type: "fill",
            q: "I _____ like cold weather.",
            hi: "Mujhe thanda weather pasand nahi hai.",
            options: ["don't", "doesn't", "am not", "not"],
            correct: "don't",
            explain: "'I' ke saath action verb ('like') ko mana karne ke liye 'don't' lagta hai."
          },
          {
            type: "fill",
            q: "She _____ drink milk.",
            hi: "Woh milk nahi peeti hai.",
            options: ["doesn't", "don't", "isn't", "not"],
            correct: "doesn't",
            explain: "'She' ke saath 'doesn't' aata hai aur verb simple ('drink') rehti hai."
          },
          {
            type: "tf",
            q: "Kya yeh sentence sahi hai?\n\"He didn't went to the park.\"",
            options: ["True", "False"],
            correct: "False",
            explain: "Galat! 'didn't' ke baad verb simple ho jati hai: 'He didn't go to the park.'"
          }
        ]
      },
      {
        id: "nq-2",
        title: "Haan / Naa wale Sawal (Are you? / Do you? / Did you?)",
        sub: "Helping word ko sabse AAGE le aao!",
        slides: [
          {
            type: "teach",
            badge: "Yes/No Questions",
            title: "Sawal banana = Helping word ko SABSE AAGE rakhna!",
            body: "Hindi mein hum bas 'Kya' laga dete hain. English mein helping word ko sabse aage le aate hain:\n• You are happy → Are you happy?\n• She can swim → Can she swim?\n• You like apples → Do you like apples?\n• She lives here → Does she live here?\n• You went there → Did you go there?",
            examples: [
              { hi: "Kya tum khush ho?", en: "Are you happy?", note: "'Are' sabse aage aaya" },
              { hi: "Kya tum meri help kar sakte ho?", en: "Can you help me?", note: "'Can' sabse aage" },
              { hi: "Kya tumhein apples pasand hain?", en: "Do you like apples?", note: "Action ke liye 'Do' aage" },
              { hi: "Kya usne book padhi? (Past)", en: "Did she read the book?", note: "Past sawal ke liye 'Did' aage + simple verb" }
            ],
            tip: "💡 Haan/Naa wale har sawal ka jawab 'Yes' ya 'No' mein milta hai — aur shuruat hamesha Is/Are/Can/Do/Does/Did se hoti hai!"
          },
          {
            type: "order",
            q: "Kya tum khush ho?",
            words: ["Are", "you", "happy?"],
            correct: "Are you happy?",
            explain: "Sawal banane ke liye 'Are' ko 'you' se pehle laate hain."
          },
          {
            type: "fill",
            q: "_____ you like sweet fruit?",
            hi: "Kya tumhein meetha fruit pasand hai?",
            options: ["Do", "Are", "Is", "Does"],
            correct: "Do",
            explain: "'like' action word hai aur subject 'you' hai, isliye 'Do' aage aayega."
          },
          {
            type: "fill",
            q: "_____ he go to school yesterday?",
            hi: "Kya woh kal school gaya?",
            options: ["Did", "Does", "Was", "Do"],
            correct: "Did",
            explain: "Kal (past) mein kisi kaam ka sawal poochhne ke liye 'Did' lagta hai."
          }
        ]
      },
      {
        id: "nq-3",
        title: "Wh- Sawal (What, Who, Where, When, Why, How)",
        sub: "Kya, Kaun, Kahan, Kab, Kyun, Kaise?",
        slides: [
          {
            type: "teach",
            badge: "Wh- Question Words",
            title: "6 Sawal wale Words + Unka Formula",
            body: "Jab 'Yes/No' se kaam na chale aur poori jankari chahiye ho, toh yeh 6 words sabse aage lagte hain: What (kya), Who (kaun), Where (kahan), When (kab), Why (kyun), How (kaise).",
            examples: [
              { hi: "Tumhara naam kya hai?", en: "What is your name?", note: "What = Kya" },
              { hi: "Woh ladka kaun hai?", en: "Who is that boy?", note: "Who = Kaun" },
              { hi: "Tum kahan rehte ho?", en: "Where do you live?", note: "Where = Kahan (Where + do + you + live?)" },
              { hi: "Tum kab sote ho? / Tum kyun udaas ho?", en: "When do you sleep? / Why are you sad?", note: "When = Kab | Why = Kyun | How = Kaise" }
            ],
            tip: "💡 Formula yaad rakho: Wh-word + Helping word (is/are/do/does/did/can) + Person + Action!"
          },
          {
            type: "fill",
            q: "_____ do you live?",
            hi: "Tum kahan rehte ho?",
            options: ["Where", "Who", "When", "Why"],
            correct: "Where",
            explain: "Jagah ('kahan') poochhne ke liye 'Where' lagta hai."
          },
          {
            type: "fill",
            q: "_____ is that tall man?",
            hi: "Woh lamba aadmi kaun hai?",
            options: ["Who", "Where", "What", "When"],
            correct: "Who",
            explain: "Insaan ('kaun') poochhne ke liye 'Who' lagta hai."
          },
          {
            type: "order",
            q: "Tumhara naam kya hai?",
            words: ["What", "is", "your", "name?"],
            correct: "What is your name?",
            explain: "What + is + your name?"
          }
        ]
      }
    ],
    test: {
      title: "Concept 7 Test: Negatives & Questions",
      sub: "Nahi bolna aur sawal poochna test karo",
      questions: [
        {
          type: "fill",
          q: "He _____ eat fish.",
          hi: "Woh fish nahi khata hai.",
          options: ["doesn't", "don't", "isn't", "not"],
          correct: "doesn't",
          explain: "'He' ke saath 'doesn't' lagta hai aur 'eat' simple rehta hai."
        },
        {
          type: "fill",
          q: "We _____ see the bird yesterday.",
          hi: "Humne kal bird ko nahi dekha.",
          options: ["didn't", "don't", "doesn't", "weren't"],
          correct: "didn't",
          explain: "Kal (past) ka negative banane ke liye 'didn't' + simple 'see'."
        },
        {
          type: "order",
          q: "Kya woh tair sakti hai?",
          words: ["Can", "she", "swim?"],
          correct: "Can she swim?",
          explain: "Sawal ke liye 'Can' sabse aage aata hai."
        },
        {
          type: "fill",
          q: "_____ are you crying?",
          hi: "Tum kyun ro rahe ho?",
          options: ["Why", "Where", "Who", "What"],
          correct: "Why",
          explain: "Wajah ('kyun') poochhne ke liye 'Why' lagta hai."
        },
        {
          type: "tf",
          q: "Kya yeh sawal sahi hai?\n\"Does she likes apples?\"",
          options: ["True", "False"],
          correct: "False",
          explain: "Galat! 'Does' aa gaya toh 'likes' se 's' hat jayega: 'Does she like apples?'"
        },
        {
          type: "order",
          q: "Tum school kab jate ho?",
          words: ["When", "do", "you", "go", "to", "school?"],
          correct: "When do you go to school?",
          explain: "Wh-word (When) + do + you + go to school?"
        }
      ]
    }
  },

  {
    id: "contractions-connectors",
    num: 8,
    icon: "✂️",
    title: "Short Forms & Jodne wale Words (Contractions & Connectors)",
    sub: "WhatsApp/Real English short forms aur 'and, but, because, so'",
    lessons: [
      {
        id: "cc-1",
        title: "Daily Chat Short Forms (I'm, Don't, Can't, Won't)",
        sub: "2 words ko jodkar 1 chhota word banana",
        slides: [
          {
            type: "teach",
            badge: "Contractions · Short Forms",
            title: "Asli English mein log short forms bolte hain!",
            body: "Daily baat-cheet, movies aur WhatsApp par log 'I am' ki jagah 'I'm', aur 'do not' ki jagah 'don't' bolte hain. Upar wala chhota comma (') batata hai ki beech se kuch letters ghataye gaye hain.",
            examples: [
              { hi: "I am → I'm | You are → You're", en: "I'm ready. You're a good friend.", note: "I'm = main hoon, You're = tum ho" },
              { hi: "He is → He's | She is → She's | It is → It's", en: "She's happy. It's very hot!", note: "It's = It is" },
              { hi: "do not → don't | cannot → can't | will not → won't", en: "I don't know. I can't swim. I won't go.", note: "Sabse common negative short forms!" }
            ],
            tip: "💡 Yaad rakho: 'will not' ka short form 'willn't' nahi hota — woh 'won't' hota hai!"
          },
          {
            type: "mcq",
            q: "'She's a doctor' ka poora matlab kya hai?",
            options: ["She is a doctor", "She has a doctor", "She was a doctor", "She are a doctor"],
            correct: "She is a doctor",
            explain: "Yahan 'She's' = 'She is'."
          },
          {
            type: "mcq",
            q: "'will not' ka sahi short form kya hota hai?",
            options: ["won't", "willn't", "wan't", "wouldn't"],
            correct: "won't",
            explain: "'will not' ko short mein 'won't' likhte aur bolte hain."
          },
          {
            type: "fill",
            q: "_____ very cold outside today.",
            hi: "Aaj bahar bahut thand hai. (It is)",
            options: ["It's", "Its", "I'm", "They're"],
            correct: "It's",
            explain: "'It is' ka short form 'It's' (apostrophe ke saath) hota hai."
          }
        ]
      },
      {
        id: "cc-2",
        title: "Do Baaton ko Jodna (And, But, Or, Because, So)",
        sub: "Chhote sentences ko jodkar smart English bolo",
        slides: [
          {
            type: "teach",
            badge: "Connectors · Jodne wale Words",
            title: "5 Words jo do chhote sentences ko jod dete hain",
            body: "Jab do baatein ek saath bolni hon, toh yeh 5 super easy words use karo:",
            examples: [
              { hi: "AND = Aur (2 cheezein jodne ke liye)", en: "I have a pen and a book.", note: "Bread and butter" },
              { hi: "BUT = Par / Lekin (ulta baat ke liye)", en: "He is small, but he is brave.", note: "Chhota hai, PAR bahadur hai" },
              { hi: "OR = Ya (choice ke liye)", en: "Do you want tea or milk?", note: "Chai YA doodh?" },
              { hi: "BECAUSE = Kyunki (wajah) | SO = Isliye (nateeja)", en: "I am happy because I won. It rained, so we stayed home.", note: "Reason = because | Result = so" }
            ],
            tip: "💡 Wajah batani ho toh 'because' lagao; aur agar pehle wajah bata di aur ab result bata rahe ho toh 'so' lagao!"
          },
          {
            type: "fill",
            q: "She was tired, _____ she went to sleep.",
            hi: "Woh thaki hui thi, isliye woh sone chali gayi.",
            options: ["so", "because", "or", "but"],
            correct: "so",
            explain: "Thakna wajah thi aur sona uska result — isliye 'so' (isliye) aayega."
          },
          {
            type: "fill",
            q: "I stayed home _____ it was raining.",
            hi: "Main ghar par ruka kyunki baarish ho rahi thi.",
            options: ["because", "so", "or", "and"],
            correct: "because",
            explain: "Baarish hona wajah hai, isliye 'because' (kyunki) sahi hai."
          },
          {
            type: "fill",
            q: "The bag is small, _____ it is very heavy.",
            hi: "Bag chhota hai, par bahut bhaari hai.",
            options: ["but", "and", "or", "because"],
            correct: "but",
            explain: "Chhota hona aur bhaari hona opposite baatein hain, isliye 'but' (par) lagega."
          }
        ]
      }
    ],
    test: {
      title: "Concept 8 Test: Short Forms & Connectors",
      sub: "Contractions aur jodne wale words test karo",
      questions: [
        {
          type: "mcq",
          q: "'I'm' kiska short form hai?",
          options: ["I am", "I may", "I made", "I must"],
          correct: "I am",
          explain: "'I'm' = 'I am'."
        },
        {
          type: "fill",
          q: "Do you want an apple _____ an orange?",
          hi: "Tumhein ek seb chahiye ya ek santra?",
          options: ["or", "but", "so", "because"],
          correct: "or",
          explain: "Do cheezon mein choice poochhne ke liye 'or' (ya) lagta hai."
        },
        {
          type: "fill",
          q: "I can run fast, _____ I cannot fly.",
          hi: "Main tez bhag sakta hoon, par ud nahi sakta.",
          options: ["but", "and", "so", "because"],
          correct: "but",
          explain: "Opposite baat jodne ke liye 'but' (par) aata hai."
        },
        {
          type: "fill",
          q: "She smiled _____ she found her ring.",
          hi: "Woh muskurayi kyunki use apni ring mil gayi.",
          options: ["because", "so", "or", "but"],
          correct: "because",
          explain: "Ring milna muskurane ki wajah hai, isliye 'because'."
        },
        {
          type: "tf",
          q: "Kya yeh sentence sahi hai?\n\"We're ready to learn English!\"",
          options: ["True", "False"],
          correct: "True",
          explain: "Bilkul sahi! 'We're' = 'We are'."
        }
      ]
    }
  }
];
