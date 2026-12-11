export type SiteLocale = 'en' | 'zh-cn' | 'zh-hk';

type SiteCopy = {
  meta: { title: string; description: string };
  navigation: {
    menu: string;
    search: string;
    language: string;
    home: string;
    research: string;
    projects: string;
    notes: string;
    cv: string;
    resources: string;
    locales: Record<SiteLocale, string>;
  };
  footer: {
    role: string;
    academic: string;
    projects: string;
    notes: string;
    resources: string;
    connect: string;
    research: string;
    cv: string;
    resourceLibrary: string;
    email: string;
    sourceCode: string;
    language: string;
    rights: string;
    updated: string;
    builtWith: string;
    hostedOn: string;
    backToTop: string;
  };
  home: {
    name: string;
    role: string;
    focus: string;
    heroVisualAlt: string;
    profileTitle: string;
    profileParagraphs: string[];
    researchTitle: string;
    featuredTitle: string;
    resourcesTitle: string;
    resourcesDescription: string;
    resourcesLink: string;
    researchCta: string;
    cvCta: string;
    allProjects: string;
    allNotes: string;
  };
  research: {
    title: string;
    description: string;
    projectTitle: string;
    notesCta: string;
    cvCta: string;
  };
  projects: { title: string; description: string; empty: string };
  notes: { title: string; description: string };
  catalog: {
    filterLabel: string;
    all: string;
    filters: Record<"coursework" | "code" | "talk" | "note", string>;
    kinds: Record<"coursework" | "code" | "talk" | "note", string>;
    noMatches: string;
    details: string;
    backProjects: string;
    backNotes: string;
  };
  resources: {
    eyebrow: string;
    title: string;
    description: string;
    sectionTitle: string;
    sectionIntro: string;
    listLabel: string;
    openLabel: string;
    trainingTitle?: string;
    trainingDescription?: string;
    trainingLabel?: string;
  };
};

export const siteContent: Record<SiteLocale, SiteCopy> = {
  en: {
    meta: { title: 'Yuze Guo', description: 'Academic homepage of Yuze Guo, an astrophysics PhD student at Peking University.' },
    navigation: {
      menu: 'Menu', search: 'Search', language: 'Language', home: 'Home', research: 'Research', projects: 'Projects', notes: 'Talks & Notes', cv: 'CV', resources: 'Resources',
      locales: { en: 'English', 'zh-cn': '简体中文', 'zh-hk': '繁體中文' },
    },
    footer: {
      role: 'PhD Student in Astrophysics at Peking University', academic: 'Academic', projects: 'Projects', notes: 'Talks & Notes', resources: 'Resources', connect: 'Connect',
      research: 'Research', cv: 'Curriculum Vitae', resourceLibrary: 'Astronomy resource library', email: 'Email', sourceCode: 'Source code', language: 'Language',
      rights: 'All rights reserved.', updated: 'Last updated', builtWith: 'Built with', hostedOn: 'Hosted on', backToTop: 'Back to top',
    },
    home: {
      name: 'Yuze Guo',
      role: 'PhD Student in Astrophysics at Peking University',
      focus: 'Gravitational-wave astronomy, compact objects, and multi-messenger astrophysics',
      heroVisualAlt: 'Multiwavelength view of the Crab Nebula, a supernova remnant',
      profileTitle: 'A concise introduction',
      profileParagraphs: [
        'I am an astrophysics PhD student at Peking University. My long-term interests lie in high-energy astrophysics, especially gravitational waves, compact objects, cosmology, and multi-messenger astronomy.',
        'I completed my undergraduate studies in physics at Wuhan University, where I worked on continuous gravitational radiation and X-ray polarimetry. Earlier, astronomy olympiad training shaped the way I approach quantitative problems.',
      ],
      researchTitle: 'Selected research',
      featuredTitle: 'Selected projects, talks & notes',
      resourcesTitle: 'Astronomy resource library',
      resourcesDescription: 'A maintained archive of IOAA, IAO, and CNAO materials, organised by competition and edition.',
      resourcesLink: 'Browse the archive',
      researchCta: 'Explore research', cvCta: 'View CV', allProjects: 'Browse all projects', allNotes: 'Browse all talks & notes',
    },
    research: {
      title: 'Research',
      description: 'I use theoretical models and observations to study gravitational waves, compact objects, and multi-messenger phenomena.',
      projectTitle: 'Research projects', notesCta: 'Browse talks & notes', cvCta: 'View CV',
    },
    projects: {
      title: 'Projects',
      description: 'Course projects, numerical experiments, and software tools.',
      empty: 'Projects will appear here when their reports, slides, or code are ready to share.',
    },
    notes: {
      title: 'Talks & Notes',
      description: 'Slides, talks, and notes on physics, mathematics, and astronomy.',
    },
    catalog: {
      filterLabel: 'Filter by type', all: 'All',
      filters: { coursework: 'Course projects', code: 'Code & tools', talk: 'Talks & slides', note: 'Notes & essays' },
      kinds: { coursework: 'Course project', code: 'Code & tools', talk: 'Talk', note: 'Note' },
      noMatches: 'No entries in this category yet.', details: 'View details',
      backProjects: 'Back to projects', backNotes: 'Back to talks & notes',
    },
    resources: {
      eyebrow: 'Astronomy archive', title: 'Resources', description: 'A curated collection of competition papers and supporting materials that are actively maintained on this site.',
      sectionTitle: 'Competition archive', sectionIntro: 'Choose a competition, then browse materials by edition.', listLabel: 'Competition collections', openLabel: 'Open collection',
    },
  },
  'zh-cn': {
    meta: { title: '郭雨泽', description: '北京大学天体物理博士生郭雨泽的学术个人主页。' },
    navigation: {
      menu: '菜单', search: '搜索', language: '语言', home: '首页', research: '研究', projects: '项目', notes: '报告与笔记', cv: '简历', resources: '资源库',
      locales: { en: 'English', 'zh-cn': '简体中文', 'zh-hk': '繁體中文' },
    },
    footer: {
      role: '北京大学天体物理博士生', academic: '学术', projects: '项目', notes: '报告与笔记', resources: '资源', connect: '联系',
      research: '研究', cv: '个人简历', resourceLibrary: '天文资源库', email: '电子邮件', sourceCode: '源代码', language: '语言',
      rights: '保留所有权利。', updated: '最近更新', builtWith: '使用', hostedOn: '托管于', backToTop: '回到顶部',
    },
    home: {
      name: '郭雨泽',
      role: '北京大学天体物理博士生',
      focus: '引力波天文学、致密天体与多信使天体物理',
      heroVisualAlt: '蟹状星云的多波段图像，一处超新星遗迹',
      profileTitle: '简要介绍',
      profileParagraphs: [
        '我目前是北京大学物理学院天文学系的天体物理博士生，长期兴趣集中在高能天体物理，尤其是引力波、致密天体、宇宙学与多信使天文学。',
        '本科就读于武汉大学物理科学与技术学院，曾开展连续引力辐射与 X 射线偏振研究。更早的天文奥赛训练塑造了我理解定量问题的方式。',
      ],
      researchTitle: '精选研究',
      featuredTitle: '精选项目、报告与笔记',
      resourcesTitle: '天文资源库',
      resourcesDescription: '持续维护的 IOAA、IAO 与 CNAO 资料归档，按赛事与届次组织。',
      resourcesLink: '浏览资源库',
      researchCta: '了解研究', cvCta: '查看简历', allProjects: '浏览全部项目', allNotes: '浏览全部报告与笔记',
    },
    research: {
      title: '研究',
      description: '我结合理论模型与观测，研究引力波、致密天体与多信使现象。',
      projectTitle: '研究项目', notesCta: '浏览报告与笔记', cvCta: '查看简历',
    },
    projects: {
      title: '项目',
      description: '课程项目、数值实验和软件工具。',
      empty: '报告、幻灯片或代码准备好分享后，项目将在这里展示。',
    },
    notes: {
      title: '报告与笔记',
      description: '物理、数学与天文学的报告幻灯片、讲稿和笔记。',
    },
    catalog: {
      filterLabel: '按类型筛选', all: '全部',
      filters: { coursework: '课程项目', code: '代码与工具', talk: '报告与讲稿', note: '笔记与随笔' },
      kinds: { coursework: '课程项目', code: '代码与工具', talk: '报告', note: '笔记' },
      noMatches: '这个类别暂时没有条目。', details: '查看详情',
      backProjects: '返回项目列表', backNotes: '返回报告与笔记',
    },
    resources: {
      eyebrow: '天文资料归档', title: '资源库', description: '本站持续维护的竞赛试题与配套资料精选集合。',
      sectionTitle: '竞赛题库', sectionIntro: '先选择赛事，再按届次浏览与下载资料。', listLabel: '竞赛资料集合', openLabel: '进入资料集合',
      trainingTitle: '训练材料', trainingDescription: '省赛、国决选拔、国际赛训练与专题讲义。', trainingLabel: '进入讲义页面',
    },
  },
  'zh-hk': {
    meta: { title: '郭雨澤', description: '北京大學天體物理博士生郭雨澤的學術個人主頁。' },
    navigation: {
      menu: '選單', search: '搜尋', language: '語言', home: '首頁', research: '研究', projects: '項目', notes: '報告與筆記', cv: '履歷', resources: '資源庫',
      locales: { en: 'English', 'zh-cn': '简体中文', 'zh-hk': '繁體中文' },
    },
    footer: {
      role: '北京大學天體物理博士生', academic: '學術', projects: '項目', notes: '報告與筆記', resources: '資源', connect: '聯絡',
      research: '研究', cv: '個人履歷', resourceLibrary: '天文資源庫', email: '電子郵件', sourceCode: '原始碼', language: '語言',
      rights: '保留所有權利。', updated: '最近更新', builtWith: '使用', hostedOn: '託管於', backToTop: '回到頂部',
    },
    home: {
      name: '郭雨澤',
      role: '北京大學天體物理博士生',
      focus: '引力波天文學、緻密天體與多信使天體物理',
      heroVisualAlt: '蟹狀星雲的多波段圖像，一處超新星遺跡',
      profileTitle: '簡要介紹',
      profileParagraphs: [
        '我目前是北京大學物理學院天文學系的天體物理博士生，長期興趣集中在高能天體物理，尤其是引力波、緻密天體、宇宙學與多信使天文學。',
        '本科就讀於武漢大學物理科學與技術學院，曾開展連續引力輻射與 X 射線偏振研究。更早的天文奧賽訓練塑造了我理解定量問題的方式。',
      ],
      researchTitle: '精選研究',
      featuredTitle: '精選項目、報告與筆記',
      resourcesTitle: '天文資源庫',
      resourcesDescription: '持續維護的 IOAA、IAO 與 CNAO 資料歸檔，按賽事與屆次組織。',
      resourcesLink: '瀏覽資源庫',
      researchCta: '了解研究', cvCta: '查看履歷', allProjects: '瀏覽全部項目', allNotes: '瀏覽全部報告與筆記',
    },
    research: {
      title: '研究',
      description: '我結合理論模型與觀測，研究引力波、緻密天體與多信使現象。',
      projectTitle: '研究項目', notesCta: '瀏覽報告與筆記', cvCta: '查看履歷',
    },
    projects: {
      title: '項目',
      description: '課程項目、數值實驗和軟件工具。',
      empty: '報告、投影片或程式碼準備好分享後，項目會在這裏展示。',
    },
    notes: {
      title: '報告與筆記',
      description: '物理、數學與天文學的報告投影片、講稿和筆記。',
    },
    catalog: {
      filterLabel: '按類型篩選', all: '全部',
      filters: { coursework: '課程項目', code: '程式碼與工具', talk: '報告與講稿', note: '筆記與隨筆' },
      kinds: { coursework: '課程項目', code: '程式碼與工具', talk: '報告', note: '筆記' },
      noMatches: '這個類別暫時沒有條目。', details: '查看詳情',
      backProjects: '返回項目列表', backNotes: '返回報告與筆記',
    },
    resources: {
      eyebrow: '天文資料歸檔', title: '資源庫', description: '本站持續維護的競賽試題與配套資料精選集合。',
      sectionTitle: '競賽題庫', sectionIntro: '先選擇賽事，再按屆次瀏覽與下載資料。', listLabel: '競賽資料集合', openLabel: '進入資料集合',
    },
  },
};
