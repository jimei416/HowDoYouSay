import type { PronunciationEntry } from "./types.js";

export const seedPronunciationEntries: PronunciationEntry[] = [
  {
    term: "TypeScript",
    ipa: "/ˈtaɪpˌskrɪpt/",
    zhApprox: "泰普-斯可瑞普特",
    meaning:
      "TypeScript（简称 TS）是微软推出的开源编程语言，它是 JavaScript 的超集，在原有语法上增加了可选静态类型、接口和更强的工程化能力，通常会先编译成 JavaScript 再运行。",
    breakdown: ["Type: /taɪp/", "Script: /skrɪpt/"],
    notes: "重音在 Type 上，Script 部分要短促。",
    aliases: ["ts"],
  },
  {
    term: "Kubernetes",
    ipa: "/ˌkuːbərˈnetɪs/",
    zhApprox: "库-伯-内-提斯",
    meaning:
      "Kubernetes 是用于自动化部署、扩缩容和管理容器化应用的开源编排平台，常被用来管理 Docker 容器集群。",
    breakdown: ["Ku: /kuː/", "ber: /bər/", "ne: /ne/", "tis: /tɪs/"],
    notes: "主重音在 ne，结尾通常读成短促的 tis。",
    aliases: ["k8s"],
  },
  {
    term: "Git",
    ipa: "/ɡɪt/",
    zhApprox: "给特",
    meaning:
      "Git 是目前最常见的分布式版本控制系统，用来管理代码历史、分支协作和团队合并流程。",
    breakdown: ["Git: /ɡɪt/"],
    notes: "不是 /dʒɪt/，首音是浊软腭音 /ɡ/。",
  },
  {
    term: "Node.js",
    ipa: "/noʊd dʒeɪ es/",
    zhApprox: "诺德-JS",
    meaning:
      "Node.js 是基于 Chrome V8 引擎的 JavaScript 运行时，常用于构建服务端应用、命令行工具和前端工程化脚本。",
    breakdown: ["Node: /noʊd/", "J: /dʒeɪ/", "S: /es/"],
    aliases: ["nodejs", "node"],
  },
  {
    term: "Hono",
    ipa: "/ˈhoʊnoʊ/",
    zhApprox: "霍诺",
    meaning:
      "Hono 是一个轻量级 Web 框架，适合运行在 Cloudflare Workers、Deno、Bun 等边缘或现代 JavaScript 运行时中。",
    breakdown: ["Ho: /hoʊ/", "no: /noʊ/"],
    notes: "两个音节都比较清晰，首音节略重。",
  },
  {
    term: "SQL",
    ipa: "/ˌes kjuː ˈel/ 或 /ˈsiːkwəl/",
    zhApprox: "艾斯-Q-艾勒 / 西扣",
    meaning:
      "SQL 是 Structured Query Language 的缩写，是关系型数据库中最常见的数据查询和操作语言。",
    breakdown: ["S: /es/", "Q: /kjuː/", "L: /el/", "sequel: /ˈsiːkwəl/"],
    notes: "两种读法都被广泛接受。",
    aliases: ["sequel"],
  },
  {
    term: "Nginx",
    ipa: "/ˌendʒɪnˈeks/",
    zhApprox: "恩金艾克斯",
    meaning:
      "Nginx 是高性能的 Web 服务器和反向代理软件，也常用于负载均衡、静态资源分发和网关场景。",
    breakdown: ["N: /en/", "gin: /dʒɪn/", "x: /eks/"],
    notes: "常见官方读法接近 engine-x。",
    aliases: ["engine x", "nginx"],
  },
  {
    term: "Cache",
    ipa: "/kæʃ/",
    zhApprox: "凯什",
    meaning:
      "缓存，把常用数据暂存在更快的存储层里，减少重复计算或请求。",
    breakdown: ["Cache: /kæʃ/"],
    notes: "和 cash 同音，不是 /keɪtʃ/。",
    aliases: ["缓存"],
  },
  {
    term: "Queue",
    ipa: "/kjuː/",
    zhApprox: "Q",
    meaning:
      "队列，先进先出的数据结构，也指消息队列系统。",
    breakdown: ["Queue: /kjuː/"],
    notes: "拼写很长，读音只有一个音节，和字母 Q 一样。",
    aliases: ["队列"],
  },
  {
    term: "Schema",
    ipa: "/ˈskiːmə/",
    zhApprox: "斯基-玛",
    meaning:
      "模式/结构定义，描述数据长什么样，如数据库表结构、JSON Schema。",
    breakdown: ["Sche: /skiː/", "ma: /mə/"],
    notes: "ch 在这里读 /k/，不是 /tʃ/。",
    aliases: ["模式"],
  },
  {
    term: "Daemon",
    ipa: "/ˈdiːmən/",
    zhApprox: "迪-门",
    meaning:
      "守护进程，在后台长期运行、提供服务的程序。",
    breakdown: ["Dae: /diː/", "mon: /mən/"],
    notes: "和 demon 同音，不是 /ˈdeɪmən/。",
    aliases: ["守护进程"],
  },
  {
    term: "Azure",
    ipa: "/ˈæʒər/",
    zhApprox: "艾-哲",
    meaning:
      "微软的云计算平台。",
    breakdown: ["A: /æ/", "zure: /ʒər/"],
    notes: "中间是 /ʒ/ 音，类似 measure 里的 s。",
    aliases: ["微软云"],
  },
  {
    term: "Linux",
    ipa: "/ˈlɪnəks/",
    zhApprox: "利-纳克斯",
    meaning:
      "开源操作系统内核，及基于它的一系列发行版。",
    breakdown: ["Li: /lɪ/", "nux: /nəks/"],
    notes: "Linus 本人读作 /ˈlɪnəks/，不是 /ˈlaɪnəks/。",
    aliases: ["linux"],
  },
  {
    term: "Ubuntu",
    ipa: "/ʊˈbʊntuː/",
    zhApprox: "乌-班-图",
    meaning:
      "流行的 Linux 发行版，名字源自非洲祖鲁语，意为“人道待人”。",
    breakdown: ["U: /ʊ/", "bun: /bʊn/", "tu: /tuː/"],
    notes: "重音在 bun 上。",
    aliases: ["ubuntu"],
  },
  {
    term: "Debian",
    ipa: "/ˈdebiən/",
    zhApprox: "德-比-恩",
    meaning:
      "历史悠久的 Linux 发行版，Ubuntu 的上游。",
    breakdown: ["Deb: /deb/", "i: /i/", "an: /ən/"],
    notes: "名字来自创始人 Debra 和 Ian 的拼接。",
    aliases: ["debian"],
  },
  {
    term: "GitHub",
    ipa: "/ˈɡɪthʌb/",
    zhApprox: "给特-哈布",
    meaning:
      "全球最大的代码托管与协作平台。",
    breakdown: ["Git: /ɡɪt/", "Hub: /hʌb/"],
    notes: "Git 的 g 是浊音 /ɡ/。",
    aliases: ["github"],
  },
  {
    term: "Docker",
    ipa: "/ˈdɑːkər/",
    zhApprox: "达-克",
    meaning:
      "容器化平台，把应用和依赖打包成镜像统一运行。",
    breakdown: ["Dock: /dɑːk/", "er: /ər/"],
    notes: "美式读法首音节是 /dɑː/。",
    aliases: ["容器"],
  },
  {
    term: "Redis",
    ipa: "/ˈredɪs/",
    zhApprox: "瑞-迪斯",
    meaning:
      "内存键值数据库，常用于缓存、排行榜、分布式锁。",
    breakdown: ["Re: /re/", "dis: /dɪs/"],
    notes: "官方读法重音在前，接近“瑞迪斯”。",
    aliases: ["redis"],
  },
  {
    term: "MySQL",
    ipa: "/ˌmaɪ ˌes kjuː ˈel/",
    zhApprox: "迈-SQL",
    meaning:
      "最流行的开源关系型数据库之一。",
    breakdown: ["My: /maɪ/", "SQL: /ˌes kjuː ˈel/"],
    notes: "官方读法是 My-S-Q-L 分开读。",
    aliases: ["mysql"],
  },
  {
    term: "PostgreSQL",
    ipa: "/ˈpoʊstɡrɛs ˌkjuː ˈel/",
    zhApprox: "坡斯特-格瑞斯-Q-L",
    meaning:
      "功能强大的开源关系型数据库，常简称为 Postgres。",
    breakdown: ["Post: /poʊst/", "gre: /ɡrɛs/", "SQL: /ˌkjuː ˈel/"],
    notes: "口语里常直接说 Postgres /ˈpoʊstɡrɛs/。",
    aliases: ["postgres", "pgsql"],
  },
  {
    term: "MongoDB",
    ipa: "/ˈmʌŋɡoʊ ˌdiː ˈbiː/",
    zhApprox: "芒-狗-DB",
    meaning:
      "文档型 NoSQL 数据库，以 JSON 风格文档存储数据。",
    breakdown: ["Mon: /mʌŋ/", "go: /ɡoʊ/", "DB: /ˌdiː ˈbiː/"],
    notes: "名字来自 humongous（巨大的）。",
    aliases: ["mongo"],
  },
  {
    term: "Elasticsearch",
    ipa: "/ɪˈlæstɪk sɜːrtʃ/",
    zhApprox: "伊-拉斯-提克-瑟奇",
    meaning:
      "分布式搜索与分析引擎，常用于全文检索和日志分析。",
    breakdown: ["E: /ɪ/", "las: /læs/", "tic: /tɪk/", "search: /sɜːrtʃ/"],
    notes: "常简称为 ES。",
    aliases: ["es"],
  },
  {
    term: "Kafka",
    ipa: "/ˈkɑːfkə/",
    zhApprox: "卡-夫卡",
    meaning:
      "分布式事件流平台，常用于消息队列和实时数据管道。",
    breakdown: ["Kaf: /kɑːf/", "ka: /kə/"],
    notes: "以作家卡夫卡命名。",
    aliases: ["kafka"],
  },
  {
    term: "GraphQL",
    ipa: "/ɡræf ˌkjuː ˈel/",
    zhApprox: "格拉夫-Q-L",
    meaning:
      "Facebook 开源的 API 查询语言，客户端按需取字段。",
    breakdown: ["Graph: /ɡræf/", "QL: /ˌkjuː ˈel/"],
    notes: "Graph 的 a 是 /æ/。",
    aliases: ["graphql"],
  },
  {
    term: "OAuth",
    ipa: "/ˈoʊ ɔːθ/",
    zhApprox: "欧-奥斯",
    meaning:
      "开放授权标准，让第三方应用在不拿密码的情况下获得授权。",
    breakdown: ["O: /oʊ/", "Auth: /ɔːθ/"],
    notes: "读作 O-Auth，不是 O-A-U-T-H 逐个字母。",
    aliases: ["oauth"],
  },
  {
    term: "JWT",
    ipa: "/dʒɒt/",
    zhApprox: "乔特",
    meaning:
      "JSON Web Token，用于无状态身份认证的令牌格式。",
    breakdown: ["JWT: /dʒɒt/"],
    notes: "官方建议读作 jot，不是逐个字母。",
    aliases: ["json web token"],
  },
  {
    term: "WebSocket",
    ipa: "/ˈweb ˌsɑːkɪt/",
    zhApprox: "韦布-萨-克特",
    meaning:
      "全双工通信协议，服务器可主动向客户端推送数据。",
    breakdown: ["Web: /web/", "sock: /sɑːk/", "et: /ɪt/"],
    notes: "Socket 的 o 是短音。",
    aliases: ["websocket", "ws"],
  },
  {
    term: "Regex",
    ipa: "/ˈredʒeks/",
    zhApprox: "瑞-杰克斯",
    meaning:
      "正则表达式，用模式匹配和处理文本。",
    breakdown: ["Re: /re/", "gex: /dʒeks/"],
    notes: "g 读 /dʒ/，不是 /ɡ/。",
    aliases: ["正则", "regexp"],
  },
  {
    term: "Boolean",
    ipa: "/ˈbuːliən/",
    zhApprox: "布-利-恩",
    meaning:
      "布尔类型，只有 true 和 false 两个值。",
    breakdown: ["Boo: /buː/", "le: /li/", "an: /ən/"],
    notes: "以数学家 George Boole 命名。",
    aliases: ["bool", "布尔"],
  },
  {
    term: "Integer",
    ipa: "/ˈɪntɪdʒər/",
    zhApprox: "因-提-杰",
    meaning:
      "整数类型。",
    breakdown: ["In: /ɪn/", "te: /tɪ/", "ger: /dʒər/"],
    notes: "重音在第一个音节。",
    aliases: ["int", "整数"],
  },
  {
    term: "Array",
    ipa: "/əˈreɪ/",
    zhApprox: "额-瑞",
    meaning:
      "数组，按顺序存放一组元素的数据结构。",
    breakdown: ["A: /ə/", "rray: /reɪ/"],
    notes: "重音在后面，不是 /ˈæreɪ/。",
    aliases: ["数组"],
  },
  {
    term: "Tuple",
    ipa: "/ˈtuːpəl/",
    zhApprox: "图-泼",
    meaning:
      "元组，不可变的有序元素集合。",
    breakdown: ["Tu: /tuː/", "ple: /pəl/"],
    notes: "也有人读 /ˈtʌpəl/，两种都常见。",
    aliases: ["元组"],
  },
  {
    term: "Closure",
    ipa: "/ˈkloʊʒər/",
    zhApprox: "克楼-哲",
    meaning:
      "闭包，函数连同它捕获的外部变量一起打包。",
    breakdown: ["Clo: /kloʊ/", "sure: /ʒər/"],
    notes: "s 读 /ʒ/，不是 /ʃ/。",
    aliases: ["闭包"],
  },
  {
    term: "Async",
    ipa: "/eɪˈsɪŋk/",
    zhApprox: "A-星克",
    meaning:
      "异步，任务不阻塞等待结果的执行方式。",
    breakdown: ["A: /eɪ/", "sync: /sɪŋk/"],
    notes: "是 asynchronous 的缩写读法。",
    aliases: ["异步", "asynchronous"],
  },
  {
    term: "Sync",
    ipa: "/sɪŋk/",
    zhApprox: "星克",
    meaning:
      "同步，或指数据同步。",
    breakdown: ["Sync: /sɪŋk/"],
    notes: "和 sink 同音。",
    aliases: ["同步"],
  },
  {
    term: "Thread",
    ipa: "/θred/",
    zhApprox: "斯瑞德",
    meaning:
      "线程，进程内独立执行的最小调度单位。",
    breakdown: ["Thread: /θred/"],
    notes: "th 是咬舌音 /θ/。",
    aliases: ["线程"],
  },
  {
    term: "Process",
    ipa: "/ˈprɑːses/",
    zhApprox: "普拉-塞斯",
    meaning:
      "进程，正在运行的程序实例。",
    breakdown: ["Pro: /prɑː/", "cess: /ses/"],
    notes: "名词重音在前。",
    aliases: ["进程"],
  },
  {
    term: "Kernel",
    ipa: "/ˈkɜːrnəl/",
    zhApprox: "克-诺",
    meaning:
      "操作系统内核，管理硬件与系统资源的核心部分。",
    breakdown: ["Ker: /kɜːr/", "nel: /nəl/"],
    notes: "和 colonel（上校）同音。",
    aliases: ["内核"],
  },
  {
    term: "Compiler",
    ipa: "/kəmˈpaɪlər/",
    zhApprox: "克姆-派-勒",
    meaning:
      "编译器，把源代码翻译成机器码或中间代码的程序。",
    breakdown: ["Com: /kəm/", "pi: /paɪ/", "ler: /lər/"],
    notes: "重音在 pi 上。",
    aliases: ["编译器"],
  },
  {
    term: "Interpreter",
    ipa: "/ɪnˈtɜːrprɪtər/",
    zhApprox: "因-特-普瑞-特",
    meaning:
      "解释器，逐行执行源代码的程序。",
    breakdown: ["In: /ɪn/", "ter: /tɜːr/", "pre: /prɪ/", "ter: /tər/"],
    notes: "重音在 ter 上。",
    aliases: ["解释器"],
  },
  {
    term: "Runtime",
    ipa: "/ˈrʌntaɪm/",
    zhApprox: "让-泰姆",
    meaning:
      "运行时，程序运行所需的环境或阶段。",
    breakdown: ["Run: /rʌn/", "time: /taɪm/"],
    notes: "run + time 直接拼读。",
    aliases: ["运行时"],
  },
  {
    term: "Framework",
    ipa: "/ˈfreɪmwɜːrk/",
    zhApprox: "福瑞姆-沃克",
    meaning:
      "框架，提供基础结构和约定的开发骨架。",
    breakdown: ["Frame: /freɪm/", "work: /wɜːrk/"],
    notes: "frame 的 a 是双元音 /eɪ/。",
    aliases: ["框架"],
  },
  {
    term: "Library",
    ipa: "/ˈlaɪbreri/",
    zhApprox: "莱-布瑞-瑞",
    meaning:
      "程序库，可复用的代码集合。",
    breakdown: ["Li: /laɪ/", "bra: /brə/", "ry: /ri/"],
    notes: "口语里常弱化成两个音节。",
    aliases: ["库"],
  },
  {
    term: "Module",
    ipa: "/ˈmɑːdʒuːl/",
    zhApprox: "马-久",
    meaning:
      "模块，独立封装的功能单元。",
    breakdown: ["Mo: /mɑː/", "dule: /dʒuːl/"],
    notes: "dule 读 /dʒuːl/，不是 /duːl/。",
    aliases: ["模块"],
  },
  {
    term: "Component",
    ipa: "/kəmˈpoʊnənt/",
    zhApprox: "克姆-坡-能特",
    meaning:
      "组件，前端中可复用的 UI 单元。",
    breakdown: ["Com: /kəm/", "po: /poʊ/", "nent: /nənt/"],
    notes: "重音在 po 上。",
    aliases: ["组件"],
  },
  {
    term: "Props",
    ipa: "/prɑːps/",
    zhApprox: "普拉普斯",
    meaning:
      "React 组件接收的外部参数，properties 的缩写。",
    breakdown: ["Props: /prɑːps/"],
    notes: "结尾是 /ps/ 连读。",
    aliases: ["props"],
  },
  {
    term: "State",
    ipa: "/steɪt/",
    zhApprox: "斯泰特",
    meaning:
      "状态，组件或应用在某一时刻的数据快照。",
    breakdown: ["State: /steɪt/"],
    notes: "a 读 /eɪ/。",
    aliases: ["状态"],
  },
  {
    term: "Hook",
    ipa: "/hʊk/",
    zhApprox: "胡克",
    meaning:
      "钩子，React 中在函数组件里使用状态和副作用的机制。",
    breakdown: ["Hook: /hʊk/"],
    notes: "oo 是短音 /ʊ/。",
    aliases: ["钩子"],
  },
  {
    term: "Render",
    ipa: "/ˈrendər/",
    zhApprox: "让-德",
    meaning:
      "渲染，把数据和模板生成最终界面的过程。",
    breakdown: ["Ren: /ren/", "der: /dər/"],
    notes: "重音在前。",
    aliases: ["渲染"],
  },
  {
    term: "Virtual DOM",
    ipa: "/ˈvɜːrtʃuəl dɑːm/",
    zhApprox: "沃-丘-欧-达姆",
    meaning:
      "虚拟 DOM，内存中的 UI 结构副本，用于高效更新界面。",
    breakdown: ["Vir: /vɜːr/", "tu: /tʃu/", "al: /əl/", "DOM: /dɑːm/"],
    notes: "DOM 通常读作一个词 dom。",
    aliases: ["vdom", "虚拟dom"],
  },
  {
    term: "Webpack",
    ipa: "/ˈwebˌpæk/",
    zhApprox: "韦布-派克",
    meaning:
      "前端模块打包工具。",
    breakdown: ["Web: /web/", "pack: /pæk/"],
    notes: "pack 的 a 是 /æ/。",
    aliases: ["webpack"],
  },
  {
    term: "Vite",
    ipa: "/viːt/",
    zhApprox: "维特",
    meaning:
      "新一代前端构建工具，以极快的开发服务器著称。",
    breakdown: ["Vite: /viːt/"],
    notes: "源自法语“快”，读 veet，不是 /vaɪt/。",
    aliases: ["vite"],
  },
  {
    term: "Babel",
    ipa: "/ˈbeɪbəl/",
    zhApprox: "贝-伯",
    meaning:
      "JavaScript 编译器，把新语法转译成兼容旧环境的代码。",
    breakdown: ["Ba: /beɪ/", "bel: /bəl/"],
    notes: "名字来自巴别塔，读 bay-bel。",
    aliases: ["babel"],
  },
  {
    term: "ESLint",
    ipa: "/ˈiː es lɪnt/",
    zhApprox: "E-S-林特",
    meaning:
      "JavaScript 代码规范检查工具。",
    breakdown: ["ES: /ˈiː es/", "Lint: /lɪnt/"],
    notes: "ES 逐字母读，lint 是一个词。",
    aliases: ["eslint"],
  },
  {
    term: "Prettier",
    ipa: "/ˈprɪtiər/",
    zhApprox: "普瑞-提-尔",
    meaning:
      "代码格式化工具，统一团队代码风格。",
    breakdown: ["Pret: /prɪt/", "ti: /ti/", "er: /ər/"],
    notes: "就是 pretty 的比较级读音。",
    aliases: ["prettier"],
  },
  // __DAILY_TERM_MARKER__
];
