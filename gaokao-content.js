// 高考专区内容(原创模拟题,可自行扩充)
const GK_VOCAB = [
  ["abandon","放弃"],["absorb","吸收;吸引"],["access","接近;通道"],["accomplish","完成"],["accurate","准确的"],
  ["acquire","获得"],["adapt","适应"],["adequate","足够的"],["adopt","采纳;收养"],["advocate","提倡"],
  ["affect","影响"],["alternative","可供选择的;替代品"],["ambition","抱负"],["analyze","分析"],["anticipate","预期"],
  ["apparent","明显的"],["appreciate","欣赏;感激"],["approach","方法;接近"],["aspect","方面"],["assume","假设"],
  ["attitude","态度"],["benefit","益处"],["capable","有能力的"],["cautious","谨慎的"],["challenge","挑战"],
  ["circumstance","情况"],["cooperate","合作"],["considerable","相当大的"],["contribute","贡献;导致"],["convenient","方便的"],
  ["currently","目前"],["demonstrate","证明;展示"],["determine","决定"],["distinguish","区分"],["encounter","遇到"],
  ["enhance","提高"],["establish","建立"],["evidence","证据"],["flexible","灵活的"],["significant","重大的"]
];

// 听力:对话 + 选择题 (speaker: M 男声 / W 女声)
const GK_LISTEN = [
  {
    title: "对话一",
    script: [["W","Hi, Tom. Are you going to the school library this afternoon?"],
             ["M","Yes. I need to return a book on science. It's already two days late."],
             ["W","Then you'd better hurry. The library closes at four today because of a meeting."],
             ["M","Thanks for telling me. I'll go right now."]],
    qs: [
      { q: "Why is Tom going to the library?", o: ["To borrow a book.", "To return a book.", "To attend a meeting."], a: 1 },
      { q: "When does the library close today?", o: ["At 2:00.", "At 4:00.", "At 6:00."], a: 1 }
    ]
  },
  {
    title: "对话二",
    script: [["M","Lucy, you look tired. Did you stay up late last night?"],
             ["W","Yes, I was preparing for the English speech contest. I practised until midnight."],
             ["M","That's a lot of work. Are you nervous?"],
             ["W","A little. But my teacher says I should treat it as a chance to learn, not just to win."]],
    qs: [
      { q: "Why does Lucy look tired?", o: ["She was ill.", "She practised for a contest.", "She did her homework."], a: 1 },
      { q: "What does Lucy's teacher advise her to do?", o: ["Win the first prize.", "Take a rest.", "See the contest as a chance to learn."], a: 2 }
    ]
  }
];

// 阅读理解
const GK_READ = {
  title: "阅读理解 A",
  text: "When Mia moved to a new city at the age of twelve, she felt lonely. She knew nobody at school, and every lunch break she sat alone. One day, she noticed a boy drawing in a notebook. Instead of staying silent, she gathered her courage and asked if she could see his work. To her surprise, the boy, named Leo, smiled and handed her the book. They soon discovered that both of them loved cartoons. Within a month, they had started a small drawing club, which attracted more than twenty students. Looking back, Mia often says that the hardest step in making friends is the first one.",
  qs: [
    { q: "How did Mia feel after moving to the new city?", o: ["Excited.", "Lonely.", "Angry.", "Proud."], a: 1, why: "第一句 she felt lonely。" },
    { q: "What did Mia do when she saw Leo drawing?", o: ["She stayed silent.", "She took his notebook away.", "She asked to see his work.", "She joined a club."], a: 2, why: "she gathered her courage and asked if she could see his work。" },
    { q: "What does the underlined word \"attracted\" probably mean?", o: ["Drew in.", "Pushed away.", "Taught.", "Frightened."], a: 0, why: "俱乐部吸引了二十多名学生。" },
    { q: "What is the main message of the passage?", o: ["Cartoons are popular.", "Moving is difficult.", "Taking the first step helps make friends.", "Drawing needs talent."], a: 2, why: "末句点明主旨。" }
  ]
};

// 语法填空:括号中给出提示词
const GK_CLOZE = [
  { s: "China is a country ___ a long history. (with/have 填一词)", a: ["with"], tip: "介词 with 表示“具有”。" },
  { s: "He suggested that we ___ (start) the meeting earlier.", a: ["start"], tip: "suggest 后的从句用虚拟语气 (should) do。" },
  { s: "The book ___ (write) by Lu Xun is very famous.", a: ["written"], tip: "过去分词作后置定语,表被动。" },
  { s: "She is the girl ___ father is a doctor.", a: ["whose"], tip: "定语从句,关系代词作定语表所属。" },
  { s: "I was so tired ___ I fell asleep at once.", a: ["that"], tip: "so...that... 引导结果状语从句。" },
  { s: "___ (luck), nobody was hurt in the accident.", a: ["luckily", "fortunately"], tip: "副词修饰整句。" },
  { s: "By the end of last year, they ___ (build) the bridge.", a: ["had built"], tip: "by the end of last year 用过去完成时。" },
  { s: "It was in 2020 ___ the school was founded.", a: ["that"], tip: "强调句 It was ... that ...。" }
];

// 应用文写作
const GK_WRITE = [
  { title: "建议信", prompt: "假定你是李华,你的英国朋友 Jim 来信说他学习压力大、睡眠不足。请给他回信,内容包括:1. 表示关心;2. 提出两条建议;3. 表达祝愿。词数 100 左右。" },
  { title: "邀请信", prompt: "假定你是李华,学校英语社团将举办英语戏剧节。请给交换生 Peter 写一封邀请信,内容包括:1. 活动时间和地点;2. 活动内容;3. 期待他参加。词数 100 左右。" },
  { title: "感谢信", prompt: "假定你是李华,上周你在英国交流期间受到 Smith 一家热情接待。请写信表示感谢,内容包括:1. 感谢;2. 最难忘的事;3. 邀请他们来中国。词数 100 左右。" }
];
const GK_TEMPLATE = [
  "开头:I'm writing to + do... / I'm delighted to hear that... / Hearing that..., I'm writing to...",
  "建议:I would suggest that you (should) ... / It is advisable to ... / What's more, ...",
  "表达期待:I'm looking forward to + doing / Your presence will make the event more meaningful.",
  "结尾:Wish you ... / Looking forward to your reply. / Yours, Li Hua"
];
