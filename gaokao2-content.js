// 扩充内容
GK_VOCAB.push(
  ["abstract","抽象的"],["accumulate","积累"],["acknowledge","承认"],["agriculture","农业"],["allocate","分配"],
  ["ancient","古代的"],["apply","申请;应用"],["arrange","安排"],["atmosphere","大气;氛围"],["attach","附上;重视"],
  ["authority","权威;当局"],["available","可获得的"],["aware","意识到的"],["barrier","障碍"],["behave","举止"],
  ["campaign","活动;运动"],["capacity","容量;能力"],["category","类别"],["celebrate","庆祝"],["ceremony","仪式"],
  ["characteristic","特征"],["circulate","循环;流通"],["citizen","公民"],["classify","分类"],["collaborate","合作"],
  ["commit","承诺;犯(罪)"],["community","社区"],["compare","比较"],["compete","竞争"],["complex","复杂的"],
  ["concentrate","集中"],["conclude","总结;断定"],["conduct","进行;行为"],["confident","自信的"],["conserve","保护;节约"],
  ["consume","消耗"],["contrast","对比"],["convince","说服"],["creative","有创造力的"],["crucial","至关重要的"],
  ["decline","下降;谢绝"],["define","定义"],["deliver","递送;发表"],["derive","源自"],["detect","察觉"],
  ["diverse","多样的"],["dominate","支配"],["efficient","高效的"],["eliminate","消除"],["emerge","出现"],
  ["emphasis","强调"],["enable","使能够"],["environment","环境"],["essential","必不可少的"],["estimate","估计"],
  ["exhibit","展览;展示"],["expand","扩大"],["expose","暴露"],["extend","延伸"],["fundamental","基本的"],
  ["generate","产生"],["genuine","真正的"],["globalization","全球化"],["guarantee","保证"],["highlight","强调;亮点"],
  ["identify","识别"],["illustrate","说明"],["impact","影响;冲击"],["implement","实施"],["indicate","表明"],
  ["inevitable","不可避免的"],["influence","影响"],["innovation","创新"],["inspire","激励"],["integrate","整合"],
  ["interpret","解释"],["maintain","维持"],["maximum","最大的"],["modify","修改"],["motivate","激励"],
  ["obstacle","障碍"],["occupy","占据"],["overcome","克服"],["participate","参加"],["persist","坚持"],
  ["potential","潜力;潜在的"],["priority","优先事项"],["promote","促进"],["reluctant","不情愿的"],["resource","资源"],
  ["restrict","限制"],["sustainable","可持续的"],["tendency","倾向"],["valuable","宝贵的"],["voluntary","自愿的"]
);

// 完形填空
const GK_CLOZE_MC = {
  title: "完形填空",
  text: "Last winter, our town was hit by a heavy snowstorm. Many old people were (1) at home without enough food. My classmates and I decided to (2). We made a list of the families nearby and took turns delivering bread and hot soup. At first, some of them were (3) to open their doors, but our smiles soon made them feel at ease. One old lady held my hand and said, \"You have brought me not only food but also (4).\" Her words made me realize that even small acts of kindness can (5) a big difference.",
  qs: [
    { q: "(1)", o: ["trapped", "employed", "invited", "excused"], a: 0, why: "被暴风雪困在家里。" },
    { q: "(2)", o: ["give up", "help out", "move away", "look back"], a: 1, why: "后文送食物,说明决定帮忙。" },
    { q: "(3)", o: ["eager", "ready", "hesitant", "pleased"], a: 2, why: "后文 smiles made them feel at ease,说明先前犹豫。" },
    { q: "(4)", o: ["warmth", "trouble", "pressure", "ability"], a: 0, why: "not only food but also warmth,情感上的温暖。" },
    { q: "(5)", o: ["take", "make", "find", "keep"], a: 1, why: "固定搭配 make a difference。" }
  ]
};

// 七选五
const GK_SEVEN = {
  title: "七选五",
  text: "Many students feel nervous before an important exam. ___(1)___ Here are some ways to deal with it. First, make a study plan. ___(2)___ Second, get enough sleep. A tired brain cannot work well. ___(3)___ Finally, believe in yourself. ___(4)___",
  opts: [
    "A. Staying up all night to review is not a good idea.",
    "B. Doing so helps you spend time on each subject wisely.",
    "C. Actually, a little stress can be normal.",
    "D. The exam will be held next Monday.",
    "E. Confidence often leads to better performance.",
    "F. Some students like to listen to music.",
    "G. Many teachers work at night."
  ],
  ans: [2, 1, 0, 4]
};

// 读后续写
const GK_CONT = {
  title: "读后续写",
  text: "Tom had always wanted to play the piano, but his family could not afford one. Every day after school he passed a music shop and pressed his nose against the window. One afternoon, the old shop owner noticed him and invited him in. \"Would you like to try?\" he asked. Tom's heart pounded as he sat down and touched the keys for the first time. The owner smiled and said, \"If you come every day, I will teach you.\"",
  p1: "Paragraph 1: Tom went to the shop every day and ...",
  p2: "Paragraph 2: Months later, a school concert was held and ..."
};
