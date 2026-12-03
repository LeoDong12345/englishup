// 学习内容。可自行往数组里添加更多条目。
const LESSONS = [
  {
    id: 1, level: "A2", title: "Morning Routine",
    text: "I usually wake up at seven o'clock. First, I brush my teeth and take a shower. Then I make breakfast and drink a cup of coffee. After that, I take the bus to work.",
    sentences: [
      "I usually wake up at seven o'clock.",
      "First, I brush my teeth and take a shower.",
      "Then I make breakfast and drink a cup of coffee.",
      "After that, I take the bus to work."
    ],
    vocab: [
      ["usually", "通常"], ["brush", "刷"], ["shower", "淋浴"], ["breakfast", "早餐"], ["take the bus", "乘公交"]
    ],
    questions: [
      { q: "What time does the speaker wake up?", a: "seven" },
      { q: "How does the speaker go to work?", a: "bus" }
    ]
  },
  {
    id: 2, level: "B1", title: "Learning a Language",
    text: "Learning a language takes time, but it does not have to be boring. The best way is to listen every day, even for ten minutes. You should not worry about making mistakes. Mistakes are proof that you are trying.",
    sentences: [
      "Learning a language takes time, but it does not have to be boring.",
      "The best way is to listen every day, even for ten minutes.",
      "You should not worry about making mistakes.",
      "Mistakes are proof that you are trying."
    ],
    vocab: [
      ["boring", "无聊的"], ["mistake", "错误"], ["proof", "证明"], ["worry", "担心"], ["even", "甚至"]
    ],
    questions: [
      { q: "How often should you listen?", a: "every day" },
      { q: "What are mistakes proof of?", a: "trying" }
    ]
  },
  {
    id: 3, level: "B1", title: "A Trip to London",
    text: "Last summer, I visited London for the first time. The weather was cloudy, but the city was full of life. I walked along the river, visited a famous museum, and tried fish and chips. I hope to go back next year.",
    sentences: [
      "Last summer, I visited London for the first time.",
      "The weather was cloudy, but the city was full of life.",
      "I walked along the river, visited a famous museum, and tried fish and chips.",
      "I hope to go back next year."
    ],
    vocab: [
      ["cloudy", "多云的"], ["full of", "充满"], ["along", "沿着"], ["museum", "博物馆"], ["famous", "著名的"]
    ],
    questions: [
      { q: "When did the speaker visit London?", a: "last summer" },
      { q: "What food did the speaker try?", a: "fish and chips" }
    ]
  }
];

const WRITING_PROMPTS = [
  "Describe your day yesterday in 5 sentences. (Use past tense)",
  "What is your favourite food? Why do you like it?",
  "Write about a place you want to visit and why.",
  "Describe your best friend in 5 sentences.",
  "What are your goals for learning English?"
];

// 来自知名英语播客/学习者的方法
const METHODS = [
  { name: "Shadowing 跟读法 (Rachel's English)", desc: "先听一句,再立刻模仿节奏、语调和连读。在“说”页面使用。" },
  { name: "Dictation 听写 (BBC Learning English)", desc: "反复听一句话并写下来,再核对差异。在“听”页面使用。" },
  { name: "Comprehensible Input 可理解输入 (Luke's English Podcast)", desc: "每天听略高于自己水平的内容,即使没完全听懂也坚持。每日目标 10 分钟。" },
  { name: "Spaced Repetition 间隔复习 (Anki)", desc: "生词按遗忘曲线复习,在“复习”页面使用。" },
  { name: "Output 输出练习 (italki / EnglishClass101)", desc: "每天写几句话,用新学的词。在“写”页面使用。" }
];
