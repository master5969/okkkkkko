/* =========================================================
   四时农历图鉴 · 资料补充包
   ---------------------------------------------------------
   用法：放在 culture-data.js 之后、culture-content.js 之前加载：
   <script src="culture-data.js"></script>
   <script src="culture-supplement.js"></script>
   <script src="culture-content.js"></script>
   本文件只补充数据，不改动现有页面结构；部分新字段需要
   在 culture-content.js 中接入后才会显示。
   ========================================================= */
(function () {
  "use strict";

  var supplement = {
    /* 四立与二分二至：四季节点的黄经锚点 */
    keyNodes: [
      { season: "春", li: "立春", liLon: 315, fen: "春分", fenLon: 0 },
      { season: "夏", li: "立夏", liLon: 45, fen: "夏至", fenLon: 90 },
      { season: "秋", li: "立秋", liLon: 135, fen: "秋分", fenLon: 180 },
      { season: "冬", li: "立冬", liLon: 225, fen: "冬至", fenLon: 270 }
    ],

    /* 农时组织五原则 */
    principles: [
      { title: "天文定时", text: "太阳视黄经每运行 15°，形成一个节气，为全年农事提供时间坐标。" },
      { title: "依时布农", text: "《礼记·月令》载“王命布农事”，按时令发布耕作安排。" },
      { title: "四季分工", text: "《汉书·食货志》以“春耕、夏耘、秋收、冬藏”概括生产流程。" },
      { title: "把握农时", text: "《礼记·月令》提出“劝种麦，毋或失时”，强调关键播期。" },
      { title: "因地制宜", text: "《齐民要术》强调“顺天时，量地利”，节气还需结合土壤与地方气候。" }
    ],

    /* 作物与农时窗口：补现有 farm 数据缺少的“作物”维度 */
    crops: [
      { name: "小麦", window: "返青、拔节、灌浆、收获", note: "与春季至芒种前后的温度、墒情和天气窗口相关。" },
      { name: "水稻", window: "育秧、移栽、田管、收获", note: "因南北稻区、熟制和水热条件形成不同农时。" },
      { name: "茶桑果蔬", window: "采摘、上市、品质表达", note: "清明、谷雨等节令是重要时间标志，如“明前茶”。" },
      { name: "水利防灾", window: "季节趋势判断", note: "节气提示季节趋势；实际决策仍需结合气象预报、墒情和农技要求。" }
    ],

    /* 物候分类：定义、示例、数量与占比（为编辑分类，不是古籍原文固定分类） */
    categories: [
      {
        key: "animal", label: "动物", definition: "虫、鱼、鸟、兽等的行为与物候",
        examples: ["蛰虫始振", "仓庚鸣", "鹿角解", "鸿雁来宾"], count: 40, share: "55.6%"
      },
      {
        key: "plant", label: "植物", definition: "花、芽、叶、果等植物变化",
        examples: ["桃始华", "苦菜秀", "菊有黄华", "草木黄落"], count: 13, share: "18.1%"
      },
      {
        key: "sky", label: "天象", definition: "风、雨、雷、电、虹、冰雪、泉水等",
        examples: ["雷乃发声", "虹始见", "水始冰", "大雨时行"], count: 19, share: "26.4%"
      }
    ],

    seasonCategories: [
      { season: "春", animal: 10, plant: 4, sky: 4, total: 18 },
      { season: "夏", animal: 10, plant: 5, sky: 3, total: 18 },
      { season: "秋", animal: 10, plant: 3, sky: 5, total: 18 },
      { season: "冬", animal: 10, plant: 1, sky: 7, total: 18 }
    ],

    /* 四时文化关系矩阵 */
    cultureRelations: [
      {
        season: "春",
        phenology: "东风解冻、桃始华、桐始华、萍始生",
        farm: "春耕、整地育苗、春播植树",
        customs: "迎春鞭春牛、清明寒食踏青、采茶",
        foodPoetry: "春卷春饼；杜牧《清明》"
      },
      {
        season: "夏",
        phenology: "蝼蝈鸣、蝉始鸣、腐草为萤",
        farm: "夏耘、麦收、稻插、灌溉防涝",
        customs: "立夏称人、夏至吃面、伏天晒书",
        foodPoetry: "立夏饭、夏至面；陆游《时雨》"
      },
      {
        season: "秋",
        phenology: "凉风至、白露降、寒蝉鸣、菊有黄华",
        farm: "秋收、秋播、收种高峰",
        customs: "贴秋膘、秋分祭月、秋收晒秋",
        foodPoetry: "秋收新谷；杜牧《山行》"
      },
      {
        season: "冬",
        phenology: "水始冰、地始冻、虹藏不见、荔挺出",
        farm: "冬藏、越冬管理、修水利、备春耕",
        customs: "冬至祭祖贺冬、数九、腌腊储冬菜",
        foodPoetry: "冬至饺子；杜甫《小至》"
      }
    ],

    /* 四部重点古籍的完整元数据、引文与页面卡片文案
       数组顺序与 cultureData.books 一致：月令、齐民要术、王祯农书、农政全书 */
    bookDetails: [
      {
        title: "《礼记·月令》", order: 1, screenshotOrder: 4,
        era: "约战国至汉初（成书年代有争议）", author: "佚名；收入《礼记》",
        type: "《礼记》中的一篇；月令体时令文献",
        structure: "按孟春、仲春、季春……十二月展开，逐月记述天象、物候、祭祀、农事与政令",
        keywords: ["月令", "时令", "农事", "祭祀", "政令"],
        quotes: ["王命布农事。", "劝种麦，毋或失时。"],
        highlights: ["《礼记》中的一篇，按十二个月安排天象、物候、祭祀、农事与政令。", "与《吕氏春秋·十二纪》有相近的月令结构，可对读。"],
        cardCopy: "一部把一年十二个月写成秩序的月令之书：天象、物候、祭祀、农事与政令，各归其时。",
        tags: ["月令", "时令", "农事", "祭祀", "政令"],
        note: "《礼记·月令》是《礼记》中的一篇，不是一部独立的农书；与三部农书并置，是因为它提供了按月安排天时物候的时间框架。"
      },
      {
        title: "《齐民要术》", order: 2, screenshotOrder: 1,
        era: "北魏（约6世纪）", author: "贾思勰",
        type: "综合性农书；现存最早最完整的综合性农书之一",
        structure: "10卷92篇",
        keywords: ["顺天时", "量地利", "旱作农业", "食品加工", "备荒"],
        quotes: ["顺天时，量地利，则用力少而成功多。"],
        highlights: ["10卷92篇，系统总结黄河中下游农业经验。", "“顺天时，量地利，则用力少而成功多。”"],
        cardCopy: "从耕作到酿造，一部把“天时—地利—人力”写进细节的北魏农书；10卷92篇，系统记录黄河中下游的农业经验。",
        tags: ["齐民要术", "贾思勰", "顺天时", "量地利", "旱作农业", "备荒"],
        note: "与《礼记·月令》对读：月令重政令与仪式，农书重生产操作与经验积累。"
      },
      {
        title: "《王祯农书》", order: 3, screenshotOrder: 2,
        era: "元（1313年成书）", author: "王祯",
        type: "综合性农书，又称《农书》",
        structure: "《农桑通诀》《百谷谱》《农器图谱》三部分",
        keywords: ["农器图谱", "南北农事", "水利", "农桑"],
        quotes: [],
        highlights: ["《农器图谱》收农具图306幅，分20门。", "书末附《造活字印书法》，保存珍贵印刷技术资料。"],
        cardCopy: "一部把农具画进书里的元代农书：从农桑通诀到百谷谱，再到农器图谱，南北农事与器用相互印证。",
        tags: ["王祯农书", "农器图谱", "王祯", "南北农事", "水利", "造活字印书法"],
        note: "将北方旱作与南方水田经验并置，强调农时、地宜与农器、水利的配合。"
      },
      {
        title: "《农政全书》", order: 4, screenshotOrder: 3,
        era: "明末（17世纪）", author: "徐光启",
        type: "综合性农书 / 农政书",
        structure: "60卷12目（农本、田制、农事、水利、农器、树艺、蚕桑、蚕桑广类、种植、牧养、制造、荒政）",
        keywords: ["农本", "水利", "荒政", "实证", "泰西水法"],
        quotes: [],
        highlights: ["60卷12目，体系宏大，兼顾生产技术、水利工程与社会治理。", "水利部分收录《泰西水法》，并包含“授时之图”“蝗灾时序”等内容。"],
        cardCopy: "一部把农学放进国政的明末巨著：60卷12目，从农本、田制、水利到荒政、牧养，回答“农业如何安天下”。",
        tags: ["农政全书", "徐光启", "水利", "荒政", "泰西水法", "实证"],
        note: "将节气、农时放进水利、备荒与荒政的框架；可与《王祯农书》的农器技术视角对读。"
      }
    ],

    /* 古籍卷附卷：延伸书目 */
    extendedBibliography: [
      { title: "《夏小正》《诗经·七月》", era: "先秦", type: "月令 / 农事", note: "以月份、星象、物候与农事互证的早期文本" },
      { title: "《逸周书·时训解》", era: "旧题先秦", type: "物候", note: "保存较完整的七十二候记载" },
      { title: "《淮南子·天文训》", era: "西汉", type: "历法", note: "系统记载二十四节气名称与次序" },
      { title: "《氾胜之书》", era: "西汉", type: "农书", note: "“趣时”理论；早期农学专著" },
      { title: "《四民月令》", era: "东汉", type: "月令", note: "按月安排农事、生活与士农工商" },
      { title: "《荆楚岁时记》", era: "南朝梁", type: "岁时", note: "记录荆楚节令、祭祀、饮食与民俗" },
      { title: "《陈旉农书》", era: "南宋", type: "农书", note: "首部南方水田农书" },
      { title: "《岁时广记》", era: "南宋", type: "岁时", note: "按四季汇集历代节序与岁时典故" },
      { title: "《月令七十二候集解》", era: "旧题元·吴澄", type: "物候", note: "解释节气名称与七十二候" },
      { title: "《大衍历》《授时历》", era: "唐 / 元", type: "历法", note: "天文观测与历法精度的发展" },
      { title: "《梦溪笔谈·十二气历》", era: "北宋", type: "历法", note: "以二十四节气划分月份、立春为岁首的尝试" }
    ],

    /* 地方实践：对应原文件第 21 页 */
    localPractices: [
      { season: "立春", title: "春耕礼仪", items: ["九华立春祭", "班春劝农", "石阡说春"], note: "以仪式、劝农和口传连接春耕。" },
      { season: "夏", title: "迎夏与祈安", items: ["半山立夏", "送大暑船"], note: "把迎夏、祈安、饮食和社区参与融入节气生活。" },
      { season: "秋", title: "丰收与集会", items: ["壮族霜降节", "苗族赶秋"], note: "把节气、歌舞、集会和丰收庆祝结合。" },
      { season: "冬", title: "冬令与记忆", items: ["三门祭冬"], note: "体现地方社会对冬令、祖先记忆和社区秩序的表达。" }
    ],

    /* 节气故事与传说：文化典藏与互动页可用 */
    stories: [
      { term: "立春", title: "打春牛", type: "习俗", text: "民间以鞭打春牛象征春耕开始、劝课农桑；立春还有迎春、咬春等习俗。" },
      { term: "清明", title: "插柳踏青", type: "民俗", text: "清明兼具节气与节日，民间有插柳戴柳、踏青扫墓、放风筝、荡秋千等习俗。" },
      { term: "惊蛰", title: "雷神唤醒大地", type: "寓言 / 传说", text: "古代神话中，惊蛰由雷神掌管；雷神手持雷电，发出巨响，驱散寒气、唤醒大地。" },
      { term: "冬至", title: "饺子与娇耳", type: "传说", text: "冬至吃饺子与张仲景“祛寒娇耳”传说有关；民间有“冬至不端饺子碗，冻掉耳朵没人管”的说法。" },
      { term: "冬至", title: "数九寒天", type: "民俗", text: "从冬至起以九日为一组记录“数九寒天”，民间唱数九歌、画九九消寒图。" }
    ],

    songs: {
      solarTerms: "春雨惊春清谷天，夏满芒夏暑相连。秋处露秋寒霜降，冬雪雪冬小大寒。",
      nineNine: "一九二九不出手，三九四九冰上走；五九六九沿河看柳，七九河开，八九燕来，九九加一九，耕牛遍地走。"
    },

    /* 农谚问答题库：补当前只有一题的“农谚问答” */
    quiz: [
      { q: "二十四节气按什么划分？", a: "太阳周年视运动；太阳视黄经每 15° 为一个节气。", source: "主题资料 / 《淮南子·天文训》" },
      { q: "春分、夏至、秋分、冬至的太阳视黄经依次是多少？", a: "0°、90°、180°、270°。", source: "主题资料" },
      { q: "“东风解冻”是哪个节气的初候？", a: "立春。", source: "《月令七十二候集解》" },
      { q: "小满时北方冬小麦通常处于哪个阶段？", a: "灌浆阶段。", source: "主题资料" },
      { q: "“小满动三车”中的“三车”通常指什么？", a: "水车、油车、丝车。", source: "民间农谚" },
      { q: "秋分之后北半球昼夜长短如何变化？", a: "昼短夜长，白昼逐渐缩短。", source: "主题资料" },
      { q: "冬至之后开始记录什么？", a: "数九寒天。", source: "主题资料" },
      { q: "《齐民要术》的作者是谁？", a: "贾思勰。", source: "《齐民要术》" },
      { q: "《王祯农书》以哪一部分最著名？", a: "农器图谱，收农具图 306 幅、分 20 门。", source: "《王祯农书》" },
      { q: "《农政全书》的作者是谁？", a: "徐光启。", source: "《农政全书》" },
      { q: "清明除了是节气，还是什么？", a: "传统节日。", source: "主题资料" },
      { q: "“鸿雁来宾”属于物候分类中的哪一类？", a: "动物。", source: "七十二候编辑分类" }
    ],

    /* 作品说明：替换目前“交互骨架、数据待校订”的占位文案 */
    about: {
      title: "四时农历图鉴 · 中国农耕时间指南",
      subtitle: "2027 4C 中国大学生计算机设计大赛 · 信息可视化设计",
      statement: "以太阳视黄经为时间轴，以二十四节气为节点，联动七十二候、南北农时、古籍历法与岁时文化，形成可浏览、可对照、可追溯的农耕时间图谱。",
      scope: "内容主体严格限定在 1911 年前的农耕体系、古农书、物候农谚；现代技术只作为呈现方式，不作为现代农事指导。",
      sources: [
        "2027 年 4C 大赛数媒、计算机音乐、信息可视化类赛项主题解读（2026.10）",
        "《礼记·月令》《淮南子·天文训》《逸周书·时训解》《月令七十二候集解》等"
      ],
      credits: "节气图片、季节图片与四季音景来自本项目本地素材库；使用前须核实图片与音频的版权及参赛授权。",
      note: "本页为内容可视化原型；公历日期为近似范围，七十二候释义为传统语义的现代转写，具体以所据版本为准。"
    }
  };

  if (typeof window !== "undefined") {
    window.cultureSupplement = supplement;
  }

  if (typeof cultureData !== "undefined") {
    Object.assign(cultureData, supplement);

    // 将书籍元数据合并进现有 books，同时补上原来为空的两条 highlights。
    if (Array.isArray(cultureData.books)) {
      cultureData.books.forEach(function (book, index) {
        var meta = supplement.bookDetails[index];
        if (!meta) return;
        if (!book.highlights || !String(book.highlights).trim()) {
          book.highlights = meta.highlights.join("；");
        }
        Object.assign(book, {
          era: meta.era,
          author: meta.author,
          type: meta.type,
          structure: meta.structure,
          keywords: meta.keywords,
          quotes: meta.quotes,
          cardCopy: meta.cardCopy,
          tags: meta.tags,
          note: meta.note,
          order: meta.order,
          screenshotOrder: meta.screenshotOrder
        });
      });
    }
  }
})();
