(function(root){
  'use strict';
  var HIGHFREQ_TIERS = [
    { id: 1, code: 'T1', name: '核弹高频', sub: '出现 10–25 篇 · 必过', count: 36 },
    { id: 2, code: 'T2', name: '高复现核心', sub: '出现 6–9 篇 · 优先', count: 86 },
    { id: 3, code: 'T3', name: '中高频必刷', sub: '出现 4–5 篇 · 巩固', count: 153 },
    { id: 4, code: 'T4', name: '稳定复现', sub: '出现 2–3 篇 · 扫盲', count: 285 }
  ];
  var HIGHFREQ_VOCAB_DATA = [
  {
    "rank": 1,
    "tier": 1,
    "tierRank": 1,
    "en": "issue",
    "passages": 25,
    "count": 34,
    "years": 11,
    "cn": "议题；发行；颁布（动词：发布/引发）",
    "tags": [
      "熟词僻义",
      "灰词选留"
    ]
  },
  {
    "rank": 2,
    "tier": 1,
    "tierRank": 2,
    "en": "form",
    "passages": 19,
    "count": 24,
    "years": 10,
    "cn": "形式；形成",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 3,
    "tier": 1,
    "tierRank": 3,
    "en": "sense",
    "passages": 19,
    "count": 22,
    "years": 11,
    "cn": "感官；理智；感觉；含义",
    "tags": [
      "生词本",
      "灰词选留"
    ]
  },
  {
    "rank": 4,
    "tier": 1,
    "tierRank": 4,
    "en": "term",
    "passages": 16,
    "count": 37,
    "years": 9,
    "cn": "术语；条款；期限；把…称为",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 5,
    "tier": 1,
    "tierRank": 5,
    "en": "seek",
    "passages": 16,
    "count": 21,
    "years": 11,
    "cn": "寻求；谋求；试图",
    "tags": [
      "生词本",
      "熟词僻义",
      "灰词选留"
    ]
  },
  {
    "rank": 6,
    "tier": 1,
    "tierRank": 6,
    "en": "measure",
    "passages": 15,
    "count": 36,
    "years": 11,
    "cn": "衡量指标；措施；测量",
    "tags": [
      "生词本",
      "熟词僻义",
      "灰词选留"
    ]
  },
  {
    "rank": 7,
    "tier": 1,
    "tierRank": 7,
    "en": "control",
    "passages": 15,
    "count": 21,
    "years": 11,
    "cn": "控制；对照组（实验）",
    "tags": [
      "熟词僻义",
      "灰词选留"
    ]
  },
  {
    "rank": 8,
    "tier": 1,
    "tierRank": 8,
    "en": "digital",
    "passages": 14,
    "count": 42,
    "years": 10,
    "cn": "数字的；数码的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 9,
    "tier": 1,
    "tierRank": 9,
    "en": "policy",
    "passages": 14,
    "count": 23,
    "years": 11,
    "cn": "政策；方针；保险单",
    "tags": [
      "熟词僻义",
      "灰词选留"
    ]
  },
  {
    "rank": 10,
    "tier": 1,
    "tierRank": 10,
    "en": "scientific",
    "passages": 13,
    "count": 32,
    "years": 7,
    "cn": "科学的；学术的",
    "tags": []
  },
  {
    "rank": 11,
    "tier": 1,
    "tierRank": 11,
    "en": "institution",
    "passages": 13,
    "count": 19,
    "years": 8,
    "cn": "机构；制度；惯例",
    "tags": []
  },
  {
    "rank": 12,
    "tier": 1,
    "tierRank": 12,
    "en": "attempt",
    "passages": 13,
    "count": 16,
    "years": 10,
    "cn": "尝试；企图",
    "tags": [
      "生词本",
      "灰词选留"
    ]
  },
  {
    "rank": 13,
    "tier": 1,
    "tierRank": 13,
    "en": "due",
    "passages": 13,
    "count": 14,
    "years": 10,
    "cn": "应有的；预期的；归因于（due to）；到期的",
    "tags": [
      "生词本",
      "灰词选留"
    ]
  },
  {
    "rank": 14,
    "tier": 1,
    "tierRank": 14,
    "en": "condition",
    "passages": 13,
    "count": 13,
    "years": 11,
    "cn": "条件；状况；状态；环境",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 15,
    "tier": 1,
    "tierRank": 15,
    "en": "economic",
    "passages": 12,
    "count": 24,
    "years": 8,
    "cn": "经济的；经济学的",
    "tags": []
  },
  {
    "rank": 16,
    "tier": 1,
    "tierRank": 16,
    "en": "sign",
    "passages": 12,
    "count": 17,
    "years": 7,
    "cn": "迹象；签署；标志",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 17,
    "tier": 1,
    "tierRank": 17,
    "en": "infer",
    "passages": 12,
    "count": 13,
    "years": 7,
    "cn": "推断",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 18,
    "tier": 1,
    "tierRank": 18,
    "en": "preserve",
    "passages": 11,
    "count": 19,
    "years": 6,
    "cn": "保护；保存；维持",
    "tags": []
  },
  {
    "rank": 19,
    "tier": 1,
    "tierRank": 19,
    "en": "figure",
    "passages": 11,
    "count": 15,
    "years": 9,
    "cn": "数字；人物；认为（figure out）",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 20,
    "tier": 1,
    "tierRank": 20,
    "en": "unite",
    "passages": 11,
    "count": 15,
    "years": 8,
    "cn": "联合；团结；统一",
    "tags": []
  },
  {
    "rank": 21,
    "tier": 1,
    "tierRank": 21,
    "en": "rely",
    "passages": 11,
    "count": 14,
    "years": 8,
    "cn": "依赖；依靠（rely on）",
    "tags": []
  },
  {
    "rank": 22,
    "tier": 1,
    "tierRank": 22,
    "en": "promote",
    "passages": 11,
    "count": 13,
    "years": 8,
    "cn": "提升；促进",
    "tags": [
      "重点忘记",
      "灰词选留"
    ]
  },
  {
    "rank": 23,
    "tier": 1,
    "tierRank": 23,
    "en": "firm",
    "passages": 10,
    "count": 26,
    "years": 8,
    "cn": "公司；坚定的；稳固的",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 24,
    "tier": 1,
    "tierRank": 24,
    "en": "access",
    "passages": 10,
    "count": 25,
    "years": 8,
    "cn": "获取；进入权；使用机会（动词：访问/获取）",
    "tags": []
  },
  {
    "rank": 25,
    "tier": 1,
    "tierRank": 25,
    "en": "rate",
    "passages": 10,
    "count": 21,
    "years": 6,
    "cn": "比率；速度；评估（动词）",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 26,
    "tier": 1,
    "tierRank": 26,
    "en": "bill",
    "passages": 10,
    "count": 18,
    "years": 7,
    "cn": "议案；法案；账单",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 27,
    "tier": 1,
    "tierRank": 27,
    "en": "course",
    "passages": 10,
    "count": 16,
    "years": 7,
    "cn": "过程；进程；路线；当然（of course）",
    "tags": []
  },
  {
    "rank": 28,
    "tier": 1,
    "tierRank": 28,
    "en": "decline",
    "passages": 10,
    "count": 16,
    "years": 6,
    "cn": "下降；衰退；婉拒",
    "tags": []
  },
  {
    "rank": 29,
    "tier": 1,
    "tierRank": 29,
    "en": "define",
    "passages": 10,
    "count": 15,
    "years": 7,
    "cn": "定义；界定；明确",
    "tags": []
  },
  {
    "rank": 30,
    "tier": 1,
    "tierRank": 30,
    "en": "current",
    "passages": 10,
    "count": 14,
    "years": 6,
    "cn": "当前的；潮流；水流",
    "tags": []
  },
  {
    "rank": 31,
    "tier": 1,
    "tierRank": 31,
    "en": "address",
    "passages": 10,
    "count": 12,
    "years": 9,
    "cn": "处理；应对；向…发表演说",
    "tags": [
      "熟词僻义",
      "灰词选留"
    ]
  },
  {
    "rank": 32,
    "tier": 1,
    "tierRank": 32,
    "en": "deal",
    "passages": 10,
    "count": 12,
    "years": 8,
    "cn": "处理（deal with）；交易；大量",
    "tags": []
  },
  {
    "rank": 33,
    "tier": 1,
    "tierRank": 33,
    "en": "carry",
    "passages": 10,
    "count": 12,
    "years": 7,
    "cn": "携带；执行（carry out）；承载",
    "tags": []
  },
  {
    "rank": 34,
    "tier": 1,
    "tierRank": 34,
    "en": "relate",
    "passages": 10,
    "count": 11,
    "years": 7,
    "cn": "关联；涉及；叙述",
    "tags": []
  },
  {
    "rank": 35,
    "tier": 1,
    "tierRank": 35,
    "en": "contrast",
    "passages": 10,
    "count": 11,
    "years": 6,
    "cn": "对比；对照；反差",
    "tags": []
  },
  {
    "rank": 36,
    "tier": 1,
    "tierRank": 36,
    "en": "indicate",
    "passages": 10,
    "count": 10,
    "years": 9,
    "cn": "表明；指出",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 37,
    "tier": 2,
    "tierRank": 1,
    "en": "executive",
    "passages": 9,
    "count": 17,
    "years": 8,
    "cn": "高管；主管人员",
    "tags": [
      "重点忘记"
    ]
  },
  {
    "rank": 38,
    "tier": 2,
    "tierRank": 2,
    "en": "authority",
    "passages": 9,
    "count": 14,
    "years": 7,
    "cn": "权威；官方机构",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 39,
    "tier": 2,
    "tierRank": 3,
    "en": "display",
    "passages": 9,
    "count": 14,
    "years": 6,
    "cn": "陈列；展示；展台",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 40,
    "tier": 2,
    "tierRank": 4,
    "en": "reform",
    "passages": 9,
    "count": 13,
    "years": 7,
    "cn": "改革",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 41,
    "tier": 2,
    "tierRank": 5,
    "en": "explore",
    "passages": 9,
    "count": 12,
    "years": 7,
    "cn": "探索；探讨；勘探",
    "tags": []
  },
  {
    "rank": 42,
    "tier": 2,
    "tierRank": 6,
    "en": "worry",
    "passages": 9,
    "count": 11,
    "years": 7,
    "cn": "担心；担忧",
    "tags": []
  },
  {
    "rank": 43,
    "tier": 2,
    "tierRank": 7,
    "en": "generate",
    "passages": 9,
    "count": 10,
    "years": 8,
    "cn": "产生；引起；生成",
    "tags": []
  },
  {
    "rank": 44,
    "tier": 2,
    "tierRank": 8,
    "en": "court",
    "passages": 8,
    "count": 40,
    "years": 7,
    "cn": "法院；法庭；追求；招致",
    "tags": []
  },
  {
    "rank": 45,
    "tier": 2,
    "tierRank": 9,
    "en": "content",
    "passages": 8,
    "count": 20,
    "years": 7,
    "cn": "内容；满足的（be content with）",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 46,
    "tier": 2,
    "tierRank": 10,
    "en": "revenue",
    "passages": 8,
    "count": 15,
    "years": 7,
    "cn": "收入；营收",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 47,
    "tier": 2,
    "tierRank": 11,
    "en": "check",
    "passages": 8,
    "count": 15,
    "years": 6,
    "cn": "遏制；控制；核查",
    "tags": [
      "熟词僻义",
      "灰词选留"
    ]
  },
  {
    "rank": 48,
    "tier": 2,
    "tierRank": 12,
    "en": "charge",
    "passages": 8,
    "count": 13,
    "years": 7,
    "cn": "指控；收费；主管（in charge）；充电",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 49,
    "tier": 2,
    "tierRank": 13,
    "en": "cite",
    "passages": 8,
    "count": 13,
    "years": 6,
    "cn": "引用；引证；表彰",
    "tags": []
  },
  {
    "rank": 50,
    "tier": 2,
    "tierRank": 14,
    "en": "innovation",
    "passages": 8,
    "count": 11,
    "years": 5,
    "cn": "创新；革新；新发明",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 51,
    "tier": 2,
    "tierRank": 15,
    "en": "associate",
    "passages": 8,
    "count": 10,
    "years": 7,
    "cn": "联系（associate with）；同事；副的",
    "tags": []
  },
  {
    "rank": 52,
    "tier": 2,
    "tierRank": 16,
    "en": "connection",
    "passages": 8,
    "count": 10,
    "years": 7,
    "cn": "联系；关联；连接",
    "tags": []
  },
  {
    "rank": 53,
    "tier": 2,
    "tierRank": 17,
    "en": "regulation",
    "passages": 8,
    "count": 10,
    "years": 7,
    "cn": "法规；监管；管理规定",
    "tags": []
  },
  {
    "rank": 54,
    "tier": 2,
    "tierRank": 18,
    "en": "investment",
    "passages": 8,
    "count": 10,
    "years": 6,
    "cn": "投资；投入",
    "tags": []
  },
  {
    "rank": 55,
    "tier": 2,
    "tierRank": 19,
    "en": "specific",
    "passages": 8,
    "count": 10,
    "years": 6,
    "cn": "具体的；特定的；明确的",
    "tags": [
      "生词本",
      "灰词选留"
    ]
  },
  {
    "rank": 56,
    "tier": 2,
    "tierRank": 20,
    "en": "partly",
    "passages": 8,
    "count": 9,
    "years": 8,
    "cn": "部分地；在一定程度上",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 57,
    "tier": 2,
    "tierRank": 21,
    "en": "enhance",
    "passages": 8,
    "count": 9,
    "years": 7,
    "cn": "提高；增强；增进",
    "tags": []
  },
  {
    "rank": 58,
    "tier": 2,
    "tierRank": 22,
    "en": "expand",
    "passages": 8,
    "count": 9,
    "years": 6,
    "cn": "扩大；扩张；详述",
    "tags": []
  },
  {
    "rank": 59,
    "tier": 2,
    "tierRank": 23,
    "en": "store",
    "passages": 8,
    "count": 9,
    "years": 6,
    "cn": "储存；商店",
    "tags": []
  },
  {
    "rank": 60,
    "tier": 2,
    "tierRank": 24,
    "en": "relation",
    "passages": 8,
    "count": 9,
    "years": 5,
    "cn": "关系；联系；亲属",
    "tags": []
  },
  {
    "rank": 61,
    "tier": 2,
    "tierRank": 25,
    "en": "agency",
    "passages": 8,
    "count": 8,
    "years": 8,
    "cn": "机构；代理处；能动性",
    "tags": []
  },
  {
    "rank": 62,
    "tier": 2,
    "tierRank": 26,
    "en": "conclude",
    "passages": 8,
    "count": 8,
    "years": 7,
    "cn": "得出结论；结束；缔结",
    "tags": []
  },
  {
    "rank": 63,
    "tier": 2,
    "tierRank": 27,
    "en": "illustrate",
    "passages": 8,
    "count": 8,
    "years": 7,
    "cn": "说明；阐明",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 64,
    "tier": 2,
    "tierRank": 28,
    "en": "operation",
    "passages": 8,
    "count": 8,
    "years": 6,
    "cn": "运行；操作",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 65,
    "tier": 2,
    "tierRank": 29,
    "en": "particular",
    "passages": 8,
    "count": 8,
    "years": 6,
    "cn": "特定的；挑剔的；细节",
    "tags": [
      "熟词僻义",
      "灰词选留"
    ]
  },
  {
    "rank": 66,
    "tier": 2,
    "tierRank": 30,
    "en": "object",
    "passages": 7,
    "count": 20,
    "years": 5,
    "cn": "反对（object to）；物体；目标对象",
    "tags": []
  },
  {
    "rank": 67,
    "tier": 2,
    "tierRank": 31,
    "en": "commission",
    "passages": 7,
    "count": 16,
    "years": 7,
    "cn": "委托；受托",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 68,
    "tier": 2,
    "tierRank": 32,
    "en": "congress",
    "passages": 7,
    "count": 12,
    "years": 6,
    "cn": "国会；代表大会",
    "tags": []
  },
  {
    "rank": 69,
    "tier": 2,
    "tierRank": 33,
    "en": "analysis",
    "passages": 7,
    "count": 11,
    "years": 6,
    "cn": "分析；解析",
    "tags": []
  },
  {
    "rank": 70,
    "tier": 2,
    "tierRank": 34,
    "en": "artificial",
    "passages": 7,
    "count": 11,
    "years": 6,
    "cn": "人造的；人工的；虚假的",
    "tags": []
  },
  {
    "rank": 71,
    "tier": 2,
    "tierRank": 35,
    "en": "norm",
    "passages": 7,
    "count": 10,
    "years": 6,
    "cn": "常态；社会规范",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 72,
    "tier": 2,
    "tierRank": 36,
    "en": "crisis",
    "passages": 7,
    "count": 9,
    "years": 6,
    "cn": "危机",
    "tags": [
      "生词本",
      "灰词选留"
    ]
  },
  {
    "rank": 73,
    "tier": 2,
    "tierRank": 37,
    "en": "engage",
    "passages": 7,
    "count": 9,
    "years": 6,
    "cn": "从事（engage in）；吸引；聘用",
    "tags": []
  },
  {
    "rank": 74,
    "tier": 2,
    "tierRank": 38,
    "en": "invention",
    "passages": 7,
    "count": 9,
    "years": 6,
    "cn": "发明；人为形成的制度或观念",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 75,
    "tier": 2,
    "tierRank": 39,
    "en": "impose",
    "passages": 7,
    "count": 9,
    "years": 5,
    "cn": "推行；强制实行；强加于",
    "tags": [
      "重点忘记"
    ]
  },
  {
    "rank": 76,
    "tier": 2,
    "tierRank": 40,
    "en": "obtain",
    "passages": 7,
    "count": 8,
    "years": 6,
    "cn": "获得；取得",
    "tags": []
  },
  {
    "rank": 77,
    "tier": 2,
    "tierRank": 41,
    "en": "invest",
    "passages": 7,
    "count": 8,
    "years": 5,
    "cn": "投资；投入；赋予",
    "tags": []
  },
  {
    "rank": 78,
    "tier": 2,
    "tierRank": 42,
    "en": "attract",
    "passages": 7,
    "count": 7,
    "years": 6,
    "cn": "吸引；引起",
    "tags": []
  },
  {
    "rank": 79,
    "tier": 2,
    "tierRank": 43,
    "en": "crucial",
    "passages": 7,
    "count": 7,
    "years": 6,
    "cn": "至关重要的；决定性的",
    "tags": []
  },
  {
    "rank": 80,
    "tier": 2,
    "tierRank": 44,
    "en": "harm",
    "passages": 7,
    "count": 7,
    "years": 6,
    "cn": "伤害；损害",
    "tags": []
  },
  {
    "rank": 81,
    "tier": 2,
    "tierRank": 45,
    "en": "scale",
    "passages": 7,
    "count": 7,
    "years": 6,
    "cn": "规模；大小；缩减（scale back）",
    "tags": [
      "生词本",
      "熟词僻义",
      "灰词选留"
    ]
  },
  {
    "rank": 82,
    "tier": 2,
    "tierRank": 46,
    "en": "secure",
    "passages": 7,
    "count": 7,
    "years": 6,
    "cn": "确保；获得；安全的；稳固的",
    "tags": []
  },
  {
    "rank": 83,
    "tier": 2,
    "tierRank": 47,
    "en": "eliminate",
    "passages": 7,
    "count": 7,
    "years": 5,
    "cn": "消除；根除",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 84,
    "tier": 2,
    "tierRank": 48,
    "en": "review",
    "passages": 6,
    "count": 20,
    "years": 6,
    "cn": "审查；评审；回顾；评论",
    "tags": []
  },
  {
    "rank": 85,
    "tier": 2,
    "tierRank": 49,
    "en": "graduate",
    "passages": 6,
    "count": 15,
    "years": 5,
    "cn": "毕业生；研究生；毕业（动词）",
    "tags": []
  },
  {
    "rank": 86,
    "tier": 2,
    "tierRank": 50,
    "en": "supreme",
    "passages": 6,
    "count": 14,
    "years": 6,
    "cn": "最高的；至高无上的（Supreme Court 最高法院）",
    "tags": []
  },
  {
    "rank": 87,
    "tier": 2,
    "tierRank": 51,
    "en": "legal",
    "passages": 6,
    "count": 12,
    "years": 5,
    "cn": "法律的；合法的",
    "tags": []
  },
  {
    "rank": 88,
    "tier": 2,
    "tierRank": 52,
    "en": "hire",
    "passages": 6,
    "count": 11,
    "years": 5,
    "cn": "雇用；租用",
    "tags": []
  },
  {
    "rank": 89,
    "tier": 2,
    "tierRank": 53,
    "en": "lifestyle",
    "passages": 6,
    "count": 10,
    "years": 4,
    "cn": "生活方式",
    "tags": []
  },
  {
    "rank": 90,
    "tier": 2,
    "tierRank": 54,
    "en": "novel",
    "passages": 6,
    "count": 10,
    "years": 4,
    "cn": "新颖的（形容词常考）；小说",
    "tags": [
      "熟词僻义",
      "灰词选留"
    ]
  },
  {
    "rank": 91,
    "tier": 2,
    "tierRank": 55,
    "en": "damage",
    "passages": 6,
    "count": 9,
    "years": 6,
    "cn": "损害；破坏；损失",
    "tags": []
  },
  {
    "rank": 92,
    "tier": 2,
    "tierRank": 56,
    "en": "landscape",
    "passages": 6,
    "count": 9,
    "years": 6,
    "cn": "风景；风景画；景观",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 93,
    "tier": 2,
    "tierRank": 57,
    "en": "funding",
    "passages": 6,
    "count": 9,
    "years": 5,
    "cn": "资金；资助；拨款",
    "tags": []
  },
  {
    "rank": 94,
    "tier": 2,
    "tierRank": 58,
    "en": "boost",
    "passages": 6,
    "count": 8,
    "years": 5,
    "cn": "促进；提高；助推",
    "tags": []
  },
  {
    "rank": 95,
    "tier": 2,
    "tierRank": 59,
    "en": "extend",
    "passages": 6,
    "count": 8,
    "years": 5,
    "cn": "延伸；扩大；提供；延续",
    "tags": []
  },
  {
    "rank": 96,
    "tier": 2,
    "tierRank": 60,
    "en": "intellectual",
    "passages": 6,
    "count": 8,
    "years": 5,
    "cn": "思想的；智力的；知识分子",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 97,
    "tier": 2,
    "tierRank": 61,
    "en": "finding",
    "passages": 6,
    "count": 8,
    "years": 4,
    "cn": "研究发现；调查结果",
    "tags": []
  },
  {
    "rank": 98,
    "tier": 2,
    "tierRank": 62,
    "en": "eventually",
    "passages": 6,
    "count": 7,
    "years": 6,
    "cn": "最终；终于",
    "tags": []
  },
  {
    "rank": 99,
    "tier": 2,
    "tierRank": 63,
    "en": "phrase",
    "passages": 6,
    "count": 7,
    "years": 6,
    "cn": "短语；措辞；表述",
    "tags": []
  },
  {
    "rank": 100,
    "tier": 2,
    "tierRank": 64,
    "en": "willing",
    "passages": 6,
    "count": 7,
    "years": 6,
    "cn": "愿意的；乐意的",
    "tags": []
  },
  {
    "rank": 101,
    "tier": 2,
    "tierRank": 65,
    "en": "criticism",
    "passages": 6,
    "count": 7,
    "years": 5,
    "cn": "批评；评论；指责",
    "tags": []
  },
  {
    "rank": 102,
    "tier": 2,
    "tierRank": 66,
    "en": "dispute",
    "passages": 6,
    "count": 7,
    "years": 5,
    "cn": "纠纷；争端；争议",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 103,
    "tier": 2,
    "tierRank": 67,
    "en": "pattern",
    "passages": 6,
    "count": 7,
    "years": 5,
    "cn": "模式；规律；图案",
    "tags": []
  },
  {
    "rank": 104,
    "tier": 2,
    "tierRank": 68,
    "en": "reasonable",
    "passages": 6,
    "count": 7,
    "years": 5,
    "cn": "合理的；适度的；公道的",
    "tags": []
  },
  {
    "rank": 105,
    "tier": 2,
    "tierRank": 69,
    "en": "chief",
    "passages": 6,
    "count": 6,
    "years": 6,
    "cn": "主要的；首席的；首领",
    "tags": []
  },
  {
    "rank": 106,
    "tier": 2,
    "tierRank": 70,
    "en": "conflict",
    "passages": 6,
    "count": 6,
    "years": 6,
    "cn": "冲突；矛盾；抵触",
    "tags": []
  },
  {
    "rank": 107,
    "tier": 2,
    "tierRank": 71,
    "en": "arrangement",
    "passages": 6,
    "count": 6,
    "years": 5,
    "cn": "安排；协议；布置",
    "tags": []
  },
  {
    "rank": 108,
    "tier": 2,
    "tierRank": 72,
    "en": "collapse",
    "passages": 6,
    "count": 6,
    "years": 5,
    "cn": "崩溃；暴跌；大幅下降",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 109,
    "tier": 2,
    "tierRank": 73,
    "en": "costly",
    "passages": 6,
    "count": 6,
    "years": 5,
    "cn": "代价高昂的；昂贵的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 110,
    "tier": 2,
    "tierRank": 74,
    "en": "ease",
    "passages": 6,
    "count": 6,
    "years": 5,
    "cn": "缓解；减轻；舒适；容易",
    "tags": []
  },
  {
    "rank": 111,
    "tier": 2,
    "tierRank": 75,
    "en": "elsewhere",
    "passages": 6,
    "count": 6,
    "years": 5,
    "cn": "在别处；到别处",
    "tags": []
  },
  {
    "rank": 112,
    "tier": 2,
    "tierRank": 76,
    "en": "employ",
    "passages": 6,
    "count": 6,
    "years": 5,
    "cn": "雇用；使用/采用",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 113,
    "tier": 2,
    "tierRank": 77,
    "en": "inevitable",
    "passages": 6,
    "count": 6,
    "years": 5,
    "cn": "不可避免的；必然发生的",
    "tags": []
  },
  {
    "rank": 114,
    "tier": 2,
    "tierRank": 78,
    "en": "merely",
    "passages": 6,
    "count": 6,
    "years": 5,
    "cn": "仅仅；只不过",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 115,
    "tier": 2,
    "tierRank": 79,
    "en": "necessity",
    "passages": 6,
    "count": 6,
    "years": 5,
    "cn": "必要性；必需品",
    "tags": []
  },
  {
    "rank": 116,
    "tier": 2,
    "tierRank": 80,
    "en": "perspective",
    "passages": 6,
    "count": 6,
    "years": 5,
    "cn": "视角；观点；透视",
    "tags": []
  },
  {
    "rank": 117,
    "tier": 2,
    "tierRank": 81,
    "en": "prospect",
    "passages": 6,
    "count": 6,
    "years": 5,
    "cn": "前景；可能性；期望",
    "tags": [
      "熟词僻义",
      "灰词选留"
    ]
  },
  {
    "rank": 118,
    "tier": 2,
    "tierRank": 82,
    "en": "throughout",
    "passages": 6,
    "count": 6,
    "years": 5,
    "cn": "遍及；贯穿；自始至终",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 119,
    "tier": 2,
    "tierRank": 83,
    "en": "tolerance",
    "passages": 6,
    "count": 6,
    "years": 5,
    "cn": "容忍；宽容；耐受性",
    "tags": []
  },
  {
    "rank": 120,
    "tier": 2,
    "tierRank": 84,
    "en": "combine",
    "passages": 6,
    "count": 6,
    "years": 4,
    "cn": "结合；联合",
    "tags": []
  },
  {
    "rank": 121,
    "tier": 2,
    "tierRank": 85,
    "en": "undermine",
    "passages": 6,
    "count": 6,
    "years": 4,
    "cn": "削弱；逐渐破坏；暗中破坏",
    "tags": []
  },
  {
    "rank": 122,
    "tier": 2,
    "tierRank": 86,
    "en": "unique",
    "passages": 6,
    "count": 6,
    "years": 4,
    "cn": "独特的；独一无二的",
    "tags": []
  },
  {
    "rank": 123,
    "tier": 3,
    "tierRank": 1,
    "en": "mental",
    "passages": 5,
    "count": 20,
    "years": 5,
    "cn": "心理的；精神的；智力的",
    "tags": []
  },
  {
    "rank": 124,
    "tier": 3,
    "tierRank": 2,
    "en": "peer",
    "passages": 5,
    "count": 13,
    "years": 5,
    "cn": "同行；同龄人；凝视（peer at）",
    "tags": []
  },
  {
    "rank": 125,
    "tier": 3,
    "tierRank": 3,
    "en": "conservation",
    "passages": 5,
    "count": 12,
    "years": 4,
    "cn": "保护；节约；守恒",
    "tags": []
  },
  {
    "rank": 126,
    "tier": 3,
    "tierRank": 4,
    "en": "illegal",
    "passages": 5,
    "count": 11,
    "years": 5,
    "cn": "非法的；违法的",
    "tags": []
  },
  {
    "rank": 127,
    "tier": 3,
    "tierRank": 5,
    "en": "legitimate",
    "passages": 5,
    "count": 10,
    "years": 3,
    "cn": "合法的；正当的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 128,
    "tier": 3,
    "tierRank": 6,
    "en": "humanity",
    "passages": 5,
    "count": 9,
    "years": 5,
    "cn": "人类；人性；人文学科（humanities）",
    "tags": []
  },
  {
    "rank": 129,
    "tier": 3,
    "tierRank": 7,
    "en": "prompt",
    "passages": 5,
    "count": 9,
    "years": 5,
    "cn": "迅速的；促使；提示",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 130,
    "tier": 3,
    "tierRank": 8,
    "en": "post",
    "passages": 5,
    "count": 9,
    "years": 4,
    "cn": "职位；帖子；邮政；发布（动词）",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 131,
    "tier": 3,
    "tierRank": 9,
    "en": "era",
    "passages": 5,
    "count": 8,
    "years": 5,
    "cn": "时代；纪元",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 132,
    "tier": 3,
    "tierRank": 10,
    "en": "ordinary",
    "passages": 5,
    "count": 8,
    "years": 5,
    "cn": "普通的；平凡的",
    "tags": []
  },
  {
    "rank": 133,
    "tier": 3,
    "tierRank": 11,
    "en": "upgrade",
    "passages": 5,
    "count": 8,
    "years": 5,
    "cn": "升级；提升；改善",
    "tags": []
  },
  {
    "rank": 134,
    "tier": 3,
    "tierRank": 12,
    "en": "conservative",
    "passages": 5,
    "count": 8,
    "years": 4,
    "cn": "保守的；守旧的",
    "tags": []
  },
  {
    "rank": 135,
    "tier": 3,
    "tierRank": 13,
    "en": "debt",
    "passages": 5,
    "count": 8,
    "years": 4,
    "cn": "债务；欠款",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 136,
    "tier": 3,
    "tierRank": 14,
    "en": "interaction",
    "passages": 5,
    "count": 8,
    "years": 4,
    "cn": "相互作用；交流",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 137,
    "tier": 3,
    "tierRank": 15,
    "en": "engagement",
    "passages": 5,
    "count": 7,
    "years": 5,
    "cn": "参与；投入；约定",
    "tags": []
  },
  {
    "rank": 138,
    "tier": 3,
    "tierRank": 16,
    "en": "perceive",
    "passages": 5,
    "count": 7,
    "years": 5,
    "cn": "感知；认为；视作",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 139,
    "tier": 3,
    "tierRank": 17,
    "en": "legislation",
    "passages": 5,
    "count": 7,
    "years": 4,
    "cn": "立法；法规",
    "tags": []
  },
  {
    "rank": 140,
    "tier": 3,
    "tierRank": 18,
    "en": "mechanism",
    "passages": 5,
    "count": 7,
    "years": 4,
    "cn": "机制；机理；机械装置",
    "tags": []
  },
  {
    "rank": 141,
    "tier": 3,
    "tierRank": 19,
    "en": "scholar",
    "passages": 5,
    "count": 7,
    "years": 4,
    "cn": "学者；奖学金获得者",
    "tags": []
  },
  {
    "rank": 142,
    "tier": 3,
    "tierRank": 20,
    "en": "debate",
    "passages": 5,
    "count": 6,
    "years": 5,
    "cn": "辩论；争议；讨论",
    "tags": []
  },
  {
    "rank": 143,
    "tier": 3,
    "tierRank": 21,
    "en": "economist",
    "passages": 5,
    "count": 6,
    "years": 5,
    "cn": "经济学家",
    "tags": []
  },
  {
    "rank": 144,
    "tier": 3,
    "tierRank": 22,
    "en": "fund",
    "passages": 5,
    "count": 6,
    "years": 5,
    "cn": "资金；资助（动词）",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 145,
    "tier": 3,
    "tierRank": 23,
    "en": "sensitive",
    "passages": 5,
    "count": 6,
    "years": 5,
    "cn": "敏感的；体贴的；易受影响的",
    "tags": []
  },
  {
    "rank": 146,
    "tier": 3,
    "tierRank": 24,
    "en": "sight",
    "passages": 5,
    "count": 6,
    "years": 5,
    "cn": "视力；视野；景象",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 147,
    "tier": 3,
    "tierRank": 25,
    "en": "advise",
    "passages": 5,
    "count": 6,
    "years": 4,
    "cn": "建议；劝告；通知",
    "tags": []
  },
  {
    "rank": 148,
    "tier": 3,
    "tierRank": 26,
    "en": "constantly",
    "passages": 5,
    "count": 6,
    "years": 4,
    "cn": "不断地；经常地",
    "tags": []
  },
  {
    "rank": 149,
    "tier": 3,
    "tierRank": 27,
    "en": "convey",
    "passages": 5,
    "count": 6,
    "years": 4,
    "cn": "传达；表达；运送",
    "tags": []
  },
  {
    "rank": 150,
    "tier": 3,
    "tierRank": 28,
    "en": "distribute",
    "passages": 5,
    "count": 6,
    "years": 4,
    "cn": "分配；分发；分布",
    "tags": []
  },
  {
    "rank": 151,
    "tier": 3,
    "tierRank": 29,
    "en": "inspire",
    "passages": 5,
    "count": 6,
    "years": 4,
    "cn": "激励；鼓舞；启发",
    "tags": [
      "熟词僻义"
    ]
  },
  {
    "rank": 152,
    "tier": 3,
    "tierRank": 30,
    "en": "instance",
    "passages": 5,
    "count": 6,
    "years": 4,
    "cn": "例子；情况（for instance）",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 153,
    "tier": 3,
    "tierRank": 31,
    "en": "obscure",
    "passages": 5,
    "count": 6,
    "years": 4,
    "cn": "模糊的；晦涩的；无名的；掩盖",
    "tags": [
      "熟词僻义"
    ]
  },
  {
    "rank": 154,
    "tier": 3,
    "tierRank": 32,
    "en": "quote",
    "passages": 5,
    "count": 6,
    "years": 4,
    "cn": "引用；引述",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 155,
    "tier": 3,
    "tierRank": 33,
    "en": "regulate",
    "passages": 5,
    "count": 6,
    "years": 4,
    "cn": "监管；调节",
    "tags": [
      "重点忘记"
    ]
  },
  {
    "rank": 156,
    "tier": 3,
    "tierRank": 34,
    "en": "representative",
    "passages": 5,
    "count": 6,
    "years": 4,
    "cn": "代表；有代表性的；典型的",
    "tags": []
  },
  {
    "rank": 157,
    "tier": 3,
    "tierRank": 35,
    "en": "reward",
    "passages": 5,
    "count": 6,
    "years": 4,
    "cn": "回报；奖励；奖赏",
    "tags": []
  },
  {
    "rank": 158,
    "tier": 3,
    "tierRank": 36,
    "en": "infrastructure",
    "passages": 5,
    "count": 6,
    "years": 3,
    "cn": "基础设施；基础建设",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 159,
    "tier": 3,
    "tierRank": 37,
    "en": "additional",
    "passages": 5,
    "count": 5,
    "years": 5,
    "cn": "额外的；附加的",
    "tags": []
  },
  {
    "rank": 160,
    "tier": 3,
    "tierRank": 38,
    "en": "biased",
    "passages": 5,
    "count": 5,
    "years": 5,
    "cn": "有偏见的；有倾向性的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 161,
    "tier": 3,
    "tierRank": 39,
    "en": "curb",
    "passages": 5,
    "count": 5,
    "years": 5,
    "cn": "抑制；控制",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 162,
    "tier": 3,
    "tierRank": 40,
    "en": "demonstrate",
    "passages": 5,
    "count": 5,
    "years": 5,
    "cn": "展示；证明；演示",
    "tags": [
      "生词本",
      "灰词选留"
    ]
  },
  {
    "rank": 163,
    "tier": 3,
    "tierRank": 41,
    "en": "flawed",
    "passages": 5,
    "count": 5,
    "years": 5,
    "cn": "有缺陷的；有瑕疵的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 164,
    "tier": 3,
    "tierRank": 42,
    "en": "heritage",
    "passages": 5,
    "count": 5,
    "years": 5,
    "cn": "遗产；传统",
    "tags": []
  },
  {
    "rank": 165,
    "tier": 3,
    "tierRank": 43,
    "en": "operate",
    "passages": 5,
    "count": 5,
    "years": 5,
    "cn": "运作；操作；经营",
    "tags": []
  },
  {
    "rank": 166,
    "tier": 3,
    "tierRank": 44,
    "en": "permit",
    "passages": 5,
    "count": 5,
    "years": 5,
    "cn": "允许；许可证",
    "tags": []
  },
  {
    "rank": 167,
    "tier": 3,
    "tierRank": 45,
    "en": "spark",
    "passages": 5,
    "count": 5,
    "years": 5,
    "cn": "引发；激起",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 168,
    "tier": 3,
    "tierRank": 46,
    "en": "underline",
    "passages": 5,
    "count": 5,
    "years": 5,
    "cn": "强调；在…下划线",
    "tags": []
  },
  {
    "rank": 169,
    "tier": 3,
    "tierRank": 47,
    "en": "advance",
    "passages": 5,
    "count": 5,
    "years": 4,
    "cn": "推进；提前；进展（in advance）",
    "tags": []
  },
  {
    "rank": 170,
    "tier": 3,
    "tierRank": 48,
    "en": "advocate",
    "passages": 5,
    "count": 5,
    "years": 4,
    "cn": "提倡；拥护；提倡者",
    "tags": []
  },
  {
    "rank": 171,
    "tier": 3,
    "tierRank": 49,
    "en": "assumption",
    "passages": 5,
    "count": 5,
    "years": 4,
    "cn": "假定；设想；承担",
    "tags": []
  },
  {
    "rank": 172,
    "tier": 3,
    "tierRank": 50,
    "en": "controversy",
    "passages": 5,
    "count": 5,
    "years": 4,
    "cn": "争议；争论",
    "tags": []
  },
  {
    "rank": 173,
    "tier": 3,
    "tierRank": 51,
    "en": "excessive",
    "passages": 5,
    "count": 5,
    "years": 4,
    "cn": "过度的；过分的；过多的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 174,
    "tier": 3,
    "tierRank": 52,
    "en": "fade",
    "passages": 5,
    "count": 5,
    "years": 4,
    "cn": "逐渐消失；褪色；衰落",
    "tags": []
  },
  {
    "rank": 175,
    "tier": 3,
    "tierRank": 53,
    "en": "host",
    "passages": 5,
    "count": 5,
    "years": 4,
    "cn": "主办；东道主；大量（a host of）",
    "tags": []
  },
  {
    "rank": 176,
    "tier": 3,
    "tierRank": 54,
    "en": "incentive",
    "passages": 5,
    "count": 5,
    "years": 4,
    "cn": "激励；动机；刺激因素",
    "tags": []
  },
  {
    "rank": 177,
    "tier": 3,
    "tierRank": 55,
    "en": "isolate",
    "passages": 5,
    "count": 5,
    "years": 4,
    "cn": "隔离；使孤立",
    "tags": []
  },
  {
    "rank": 178,
    "tier": 3,
    "tierRank": 56,
    "en": "manage",
    "passages": 5,
    "count": 5,
    "years": 4,
    "cn": "管理；经营；设法做到",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 179,
    "tier": 3,
    "tierRank": 57,
    "en": "outdated",
    "passages": 5,
    "count": 5,
    "years": 4,
    "cn": "过时的；陈旧的",
    "tags": []
  },
  {
    "rank": 180,
    "tier": 3,
    "tierRank": 58,
    "en": "qualify",
    "passages": 5,
    "count": 5,
    "years": 4,
    "cn": "使具备资格；合格；限定",
    "tags": []
  },
  {
    "rank": 181,
    "tier": 3,
    "tierRank": 59,
    "en": "tough",
    "passages": 5,
    "count": 5,
    "years": 4,
    "cn": "棘手的；严厉的；坚韧的",
    "tags": []
  },
  {
    "rank": 182,
    "tier": 3,
    "tierRank": 60,
    "en": "transition",
    "passages": 5,
    "count": 5,
    "years": 4,
    "cn": "过渡；转变；转型",
    "tags": []
  },
  {
    "rank": 183,
    "tier": 3,
    "tierRank": 61,
    "en": "trigger",
    "passages": 5,
    "count": 5,
    "years": 4,
    "cn": "触发；引发",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 184,
    "tier": 3,
    "tierRank": 62,
    "en": "approval",
    "passages": 5,
    "count": 5,
    "years": 3,
    "cn": "批准；赞成；认可",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 185,
    "tier": 3,
    "tierRank": 63,
    "en": "challenging",
    "passages": 5,
    "count": 5,
    "years": 3,
    "cn": "有挑战性的；棘手的",
    "tags": []
  },
  {
    "rank": 186,
    "tier": 3,
    "tierRank": 64,
    "en": "argument",
    "passages": 4,
    "count": 27,
    "years": 3,
    "cn": "论点；论据；争论",
    "tags": [
      "熟词僻义"
    ]
  },
  {
    "rank": 187,
    "tier": 3,
    "tierRank": 65,
    "en": "artifact",
    "passages": 4,
    "count": 24,
    "years": 4,
    "cn": "人工制品；文物；手工艺品",
    "tags": []
  },
  {
    "rank": 188,
    "tier": 3,
    "tierRank": 66,
    "en": "privacy",
    "passages": 4,
    "count": 11,
    "years": 4,
    "cn": "隐私；私密",
    "tags": []
  },
  {
    "rank": 189,
    "tier": 3,
    "tierRank": 67,
    "en": "passenger",
    "passages": 4,
    "count": 10,
    "years": 3,
    "cn": "乘客；旅客",
    "tags": []
  },
  {
    "rank": 190,
    "tier": 3,
    "tierRank": 68,
    "en": "context",
    "passages": 4,
    "count": 9,
    "years": 4,
    "cn": "语境；背景；上下文",
    "tags": [
      "熟词僻义"
    ]
  },
  {
    "rank": 191,
    "tier": 3,
    "tierRank": 69,
    "en": "corporate",
    "passages": 4,
    "count": 9,
    "years": 4,
    "cn": "公司的；企业的；法人的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 192,
    "tier": 3,
    "tierRank": 70,
    "en": "platform",
    "passages": 4,
    "count": 9,
    "years": 4,
    "cn": "平台；站台；纲领",
    "tags": []
  },
  {
    "rank": 193,
    "tier": 3,
    "tierRank": 71,
    "en": "strike",
    "passages": 4,
    "count": 8,
    "years": 4,
    "cn": "罢工；打击；突然想到",
    "tags": [
      "生词本",
      "灰词选留"
    ]
  },
  {
    "rank": 194,
    "tier": 3,
    "tierRank": 72,
    "en": "inflation",
    "passages": 4,
    "count": 7,
    "years": 4,
    "cn": "通货膨胀；膨胀；充气",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 195,
    "tier": 3,
    "tierRank": 73,
    "en": "literacy",
    "passages": 4,
    "count": 7,
    "years": 4,
    "cn": "素养；读写能力",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 196,
    "tier": 3,
    "tierRank": 74,
    "en": "fundamental",
    "passages": 4,
    "count": 7,
    "years": 3,
    "cn": "根本的；基础的；基本原理",
    "tags": []
  },
  {
    "rank": 197,
    "tier": 3,
    "tierRank": 75,
    "en": "interpretation",
    "passages": 4,
    "count": 7,
    "years": 3,
    "cn": "解读；阐释",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 198,
    "tier": 3,
    "tierRank": 76,
    "en": "resemble",
    "passages": 4,
    "count": 7,
    "years": 3,
    "cn": "像；类似于",
    "tags": []
  },
  {
    "rank": 199,
    "tier": 3,
    "tierRank": 77,
    "en": "wealth",
    "passages": 4,
    "count": 7,
    "years": 3,
    "cn": "财富；大量（a wealth of）",
    "tags": []
  },
  {
    "rank": 200,
    "tier": 3,
    "tierRank": 78,
    "en": "burden",
    "passages": 4,
    "count": 6,
    "years": 4,
    "cn": "负担；重担；使负重",
    "tags": []
  },
  {
    "rank": 201,
    "tier": 3,
    "tierRank": 79,
    "en": "consensus",
    "passages": 4,
    "count": 6,
    "years": 4,
    "cn": "共识；一致意见；普遍看法",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 202,
    "tier": 3,
    "tierRank": 80,
    "en": "expression",
    "passages": 4,
    "count": 6,
    "years": 4,
    "cn": "表达；措辞；表情",
    "tags": []
  },
  {
    "rank": 203,
    "tier": 3,
    "tierRank": 81,
    "en": "performer",
    "passages": 4,
    "count": 6,
    "years": 4,
    "cn": "表演者；表现者",
    "tags": []
  },
  {
    "rank": 204,
    "tier": 3,
    "tierRank": 82,
    "en": "primary",
    "passages": 4,
    "count": 6,
    "years": 4,
    "cn": "主要的；初级的；小学的",
    "tags": [
      "生词本",
      "灰词选留"
    ]
  },
  {
    "rank": 205,
    "tier": 3,
    "tierRank": 83,
    "en": "republican",
    "passages": 4,
    "count": 6,
    "years": 4,
    "cn": "共和党的；共和主义的",
    "tags": []
  },
  {
    "rank": 206,
    "tier": 3,
    "tierRank": 84,
    "en": "rival",
    "passages": 4,
    "count": 6,
    "years": 4,
    "cn": "竞争对手；可与…匹敌的",
    "tags": []
  },
  {
    "rank": 207,
    "tier": 3,
    "tierRank": 85,
    "en": "trial",
    "passages": 4,
    "count": 6,
    "years": 4,
    "cn": "试验；审判",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 208,
    "tier": 3,
    "tierRank": 86,
    "en": "justify",
    "passages": 4,
    "count": 6,
    "years": 3,
    "cn": "证明…正当/有理；为…辩护",
    "tags": []
  },
  {
    "rank": 209,
    "tier": 3,
    "tierRank": 87,
    "en": "sector",
    "passages": 4,
    "count": 6,
    "years": 3,
    "cn": "行业；部门；领域",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 210,
    "tier": 3,
    "tierRank": 88,
    "en": "bias",
    "passages": 4,
    "count": 5,
    "years": 4,
    "cn": "偏见；偏向；使有偏见",
    "tags": []
  },
  {
    "rank": 211,
    "tier": 3,
    "tierRank": 89,
    "en": "controversial",
    "passages": 4,
    "count": 5,
    "years": 4,
    "cn": "有争议的；引起争论的",
    "tags": []
  },
  {
    "rank": 212,
    "tier": 3,
    "tierRank": 90,
    "en": "discovery",
    "passages": 4,
    "count": 5,
    "years": 4,
    "cn": "发现；发掘",
    "tags": []
  },
  {
    "rank": 213,
    "tier": 3,
    "tierRank": 91,
    "en": "federal",
    "passages": 4,
    "count": 5,
    "years": 4,
    "cn": "联邦的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 214,
    "tier": 3,
    "tierRank": 92,
    "en": "gap",
    "passages": 4,
    "count": 5,
    "years": 4,
    "cn": "差距；缺口；分歧",
    "tags": []
  },
  {
    "rank": 215,
    "tier": 3,
    "tierRank": 93,
    "en": "hormone",
    "passages": 4,
    "count": 5,
    "years": 4,
    "cn": "激素；荷尔蒙",
    "tags": []
  },
  {
    "rank": 216,
    "tier": 3,
    "tierRank": 94,
    "en": "implication",
    "passages": 4,
    "count": 5,
    "years": 4,
    "cn": "含义；暗示；潜在影响",
    "tags": []
  },
  {
    "rank": 217,
    "tier": 3,
    "tierRank": 95,
    "en": "patience",
    "passages": 4,
    "count": 5,
    "years": 4,
    "cn": "耐心；忍耐力",
    "tags": []
  },
  {
    "rank": 218,
    "tier": 3,
    "tierRank": 96,
    "en": "ruin",
    "passages": 4,
    "count": 5,
    "years": 4,
    "cn": "毁坏；破产；废墟",
    "tags": []
  },
  {
    "rank": 219,
    "tier": 3,
    "tierRank": 97,
    "en": "entire",
    "passages": 4,
    "count": 5,
    "years": 3,
    "cn": "全部的；完整的",
    "tags": []
  },
  {
    "rank": 220,
    "tier": 3,
    "tierRank": 98,
    "en": "everyday",
    "passages": 4,
    "count": 5,
    "years": 3,
    "cn": "日常的；每天的",
    "tags": []
  },
  {
    "rank": 221,
    "tier": 3,
    "tierRank": 99,
    "en": "insurance",
    "passages": 4,
    "count": 5,
    "years": 3,
    "cn": "保险；保障措施",
    "tags": []
  },
  {
    "rank": 222,
    "tier": 3,
    "tierRank": 100,
    "en": "reduction",
    "passages": 4,
    "count": 5,
    "years": 3,
    "cn": "减少；削减；降低",
    "tags": []
  },
  {
    "rank": 223,
    "tier": 3,
    "tierRank": 101,
    "en": "deliver",
    "passages": 4,
    "count": 5,
    "years": 2,
    "cn": "交付；发表（演讲）；兑现",
    "tags": []
  },
  {
    "rank": 224,
    "tier": 3,
    "tierRank": 102,
    "en": "acceptance",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "接受；认可；接纳",
    "tags": []
  },
  {
    "rank": 225,
    "tier": 3,
    "tierRank": 103,
    "en": "advanced",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "先进的；高级的；晚期的",
    "tags": []
  },
  {
    "rank": 226,
    "tier": 3,
    "tierRank": 104,
    "en": "aid",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "帮助；援助",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 227,
    "tier": 3,
    "tierRank": 105,
    "en": "arouse",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "引起；激发；唤醒",
    "tags": []
  },
  {
    "rank": 228,
    "tier": 3,
    "tierRank": 106,
    "en": "assume",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "假定；承担；呈现",
    "tags": [
      "熟词僻义",
      "灰词选留"
    ]
  },
  {
    "rank": 229,
    "tier": 3,
    "tierRank": 107,
    "en": "bound",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "必然的（bound to）；受约束；跳跃",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 230,
    "tier": 3,
    "tierRank": 108,
    "en": "cautious",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "谨慎的；小心的",
    "tags": []
  },
  {
    "rank": 231,
    "tier": 3,
    "tierRank": 109,
    "en": "comprehensive",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "全面的；综合的；详尽的",
    "tags": []
  },
  {
    "rank": 232,
    "tier": 3,
    "tierRank": 110,
    "en": "consolidate",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "巩固；加强；合并",
    "tags": []
  },
  {
    "rank": 233,
    "tier": 3,
    "tierRank": 111,
    "en": "construct",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "建造；构筑；组成",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 234,
    "tier": 3,
    "tierRank": 112,
    "en": "contain",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "包含；控制；抑制",
    "tags": [
      "熟词僻义"
    ]
  },
  {
    "rank": 235,
    "tier": 3,
    "tierRank": 113,
    "en": "counterpart",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "对应的人或物；同行；相对应的职务",
    "tags": []
  },
  {
    "rank": 236,
    "tier": 3,
    "tierRank": 114,
    "en": "curiosity",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "好奇心；求知欲",
    "tags": []
  },
  {
    "rank": 237,
    "tier": 3,
    "tierRank": 115,
    "en": "extent",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "程度；限度；范围；广度",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 238,
    "tier": 3,
    "tierRank": 116,
    "en": "facilitate",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "促进；使更容易",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 239,
    "tier": 3,
    "tierRank": 117,
    "en": "flexibility",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "灵活性；弹性",
    "tags": []
  },
  {
    "rank": 240,
    "tier": 3,
    "tierRank": 118,
    "en": "hostility",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "敌意；对抗；抵制",
    "tags": []
  },
  {
    "rank": 241,
    "tier": 3,
    "tierRank": 119,
    "en": "inform",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "告知；通知；影响",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 242,
    "tier": 3,
    "tierRank": 120,
    "en": "institute",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "研究所；学院；制定/实行",
    "tags": []
  },
  {
    "rank": 243,
    "tier": 3,
    "tierRank": 121,
    "en": "investor",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "投资者",
    "tags": []
  },
  {
    "rank": 244,
    "tier": 3,
    "tierRank": 122,
    "en": "likewise",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "同样地；也",
    "tags": []
  },
  {
    "rank": 245,
    "tier": 3,
    "tierRank": 123,
    "en": "multiple",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "多重的；多个的",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 246,
    "tier": 3,
    "tierRank": 124,
    "en": "notion",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "概念；观念；想法；看法",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 247,
    "tier": 3,
    "tierRank": 125,
    "en": "participant",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "参与者；参加者",
    "tags": []
  },
  {
    "rank": 248,
    "tier": 3,
    "tierRank": 126,
    "en": "preference",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "偏好",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 249,
    "tier": 3,
    "tierRank": 127,
    "en": "regardless",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "不管；不顾（regardless of）",
    "tags": []
  },
  {
    "rank": 250,
    "tier": 3,
    "tierRank": 128,
    "en": "reliance",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "依赖；依靠",
    "tags": []
  },
  {
    "rank": 251,
    "tier": 3,
    "tierRank": 129,
    "en": "religious",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "宗教的；虔诚的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 252,
    "tier": 3,
    "tierRank": 130,
    "en": "remarkable",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "卓越的；显著的；非凡的",
    "tags": []
  },
  {
    "rank": 253,
    "tier": 3,
    "tierRank": 131,
    "en": "reputation",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "声誉；名望",
    "tags": []
  },
  {
    "rank": 254,
    "tier": 3,
    "tierRank": 132,
    "en": "restriction",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "限制；约束；限定",
    "tags": []
  },
  {
    "rank": 255,
    "tier": 3,
    "tierRank": 133,
    "en": "single",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "单独挑出；单一的；单身的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 256,
    "tier": 3,
    "tierRank": 134,
    "en": "temporarily",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "暂时地；临时地",
    "tags": []
  },
  {
    "rank": 257,
    "tier": 3,
    "tierRank": 135,
    "en": "thrive",
    "passages": 4,
    "count": 4,
    "years": 4,
    "cn": "繁荣；兴旺；茁壮成长",
    "tags": []
  },
  {
    "rank": 258,
    "tier": 3,
    "tierRank": 136,
    "en": "algorithm",
    "passages": 4,
    "count": 4,
    "years": 3,
    "cn": "算法；计算程序",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 259,
    "tier": 3,
    "tierRank": 137,
    "en": "apparent",
    "passages": 4,
    "count": 4,
    "years": 3,
    "cn": "明显的；表面上的",
    "tags": []
  },
  {
    "rank": 260,
    "tier": 3,
    "tierRank": 138,
    "en": "compromise",
    "passages": 4,
    "count": 4,
    "years": 3,
    "cn": "妥协；折中；损害（熟词僻义）",
    "tags": [
      "熟词僻义"
    ]
  },
  {
    "rank": 261,
    "tier": 3,
    "tierRank": 139,
    "en": "consume",
    "passages": 4,
    "count": 4,
    "years": 3,
    "cn": "消耗；消费；吃喝",
    "tags": []
  },
  {
    "rank": 262,
    "tier": 3,
    "tierRank": 140,
    "en": "contribution",
    "passages": 4,
    "count": 4,
    "years": 3,
    "cn": "贡献；促成因素；捐款",
    "tags": []
  },
  {
    "rank": 263,
    "tier": 3,
    "tierRank": 141,
    "en": "deserve",
    "passages": 4,
    "count": 4,
    "years": 3,
    "cn": "值得；应得",
    "tags": []
  },
  {
    "rank": 264,
    "tier": 3,
    "tierRank": 142,
    "en": "immune",
    "passages": 4,
    "count": 4,
    "years": 3,
    "cn": "免疫的；不受影响的",
    "tags": [
      "重点忘记"
    ]
  },
  {
    "rank": 265,
    "tier": 3,
    "tierRank": 143,
    "en": "imply",
    "passages": 4,
    "count": 4,
    "years": 3,
    "cn": "暗示；意味",
    "tags": []
  },
  {
    "rank": 266,
    "tier": 3,
    "tierRank": 144,
    "en": "pace",
    "passages": 4,
    "count": 4,
    "years": 3,
    "cn": "步调；节奏；速度",
    "tags": []
  },
  {
    "rank": 267,
    "tier": 3,
    "tierRank": 145,
    "en": "panel",
    "passages": 4,
    "count": 4,
    "years": 3,
    "cn": "专家小组；座谈小组；面板",
    "tags": []
  },
  {
    "rank": 268,
    "tier": 3,
    "tierRank": 146,
    "en": "reminder",
    "passages": 4,
    "count": 4,
    "years": 3,
    "cn": "提醒物；提示",
    "tags": []
  },
  {
    "rank": 269,
    "tier": 3,
    "tierRank": 147,
    "en": "restrict",
    "passages": 4,
    "count": 4,
    "years": 3,
    "cn": "限制；约束；管控",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 270,
    "tier": 3,
    "tierRank": 148,
    "en": "significance",
    "passages": 4,
    "count": 4,
    "years": 3,
    "cn": "重要性；意义",
    "tags": []
  },
  {
    "rank": 271,
    "tier": 3,
    "tierRank": 149,
    "en": "surroundings",
    "passages": 4,
    "count": 4,
    "years": 3,
    "cn": "周围环境",
    "tags": []
  },
  {
    "rank": 272,
    "tier": 3,
    "tierRank": 150,
    "en": "underestimate",
    "passages": 4,
    "count": 4,
    "years": 3,
    "cn": "低估；小看",
    "tags": []
  },
  {
    "rank": 273,
    "tier": 3,
    "tierRank": 151,
    "en": "wellbeing",
    "passages": 4,
    "count": 4,
    "years": 3,
    "cn": "幸福；健康；安康",
    "tags": []
  },
  {
    "rank": 274,
    "tier": 3,
    "tierRank": 152,
    "en": "attach",
    "passages": 4,
    "count": 4,
    "years": 2,
    "cn": "附加；贴上；重视（attach importance to）",
    "tags": []
  },
  {
    "rank": 275,
    "tier": 3,
    "tierRank": 153,
    "en": "tension",
    "passages": 4,
    "count": 4,
    "years": 2,
    "cn": "紧张；矛盾；张力",
    "tags": []
  },
  {
    "rank": 276,
    "tier": 4,
    "tierRank": 1,
    "en": "archaeologist",
    "passages": 3,
    "count": 13,
    "years": 3,
    "cn": "考古学家",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 277,
    "tier": 4,
    "tierRank": 2,
    "en": "provider",
    "passages": 3,
    "count": 12,
    "years": 3,
    "cn": "提供者；供应商",
    "tags": []
  },
  {
    "rank": 278,
    "tier": 4,
    "tierRank": 3,
    "en": "rural",
    "passages": 3,
    "count": 11,
    "years": 3,
    "cn": "农村的；乡村的",
    "tags": []
  },
  {
    "rank": 279,
    "tier": 4,
    "tierRank": 4,
    "en": "ethical",
    "passages": 3,
    "count": 10,
    "years": 3,
    "cn": "伦理的；道德的",
    "tags": []
  },
  {
    "rank": 280,
    "tier": 4,
    "tierRank": 5,
    "en": "literary",
    "passages": 3,
    "count": 10,
    "years": 3,
    "cn": "文学的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 281,
    "tier": 4,
    "tierRank": 6,
    "en": "consciousness",
    "passages": 3,
    "count": 9,
    "years": 3,
    "cn": "意识；觉悟；清醒",
    "tags": []
  },
  {
    "rank": 282,
    "tier": 4,
    "tierRank": 7,
    "en": "gender",
    "passages": 3,
    "count": 9,
    "years": 3,
    "cn": "性别",
    "tags": []
  },
  {
    "rank": 283,
    "tier": 4,
    "tierRank": 8,
    "en": "productivity",
    "passages": 3,
    "count": 9,
    "years": 3,
    "cn": "生产力；生产率",
    "tags": []
  },
  {
    "rank": 284,
    "tier": 4,
    "tierRank": 9,
    "en": "employer",
    "passages": 3,
    "count": 9,
    "years": 2,
    "cn": "雇主；用人单位",
    "tags": []
  },
  {
    "rank": 285,
    "tier": 4,
    "tierRank": 10,
    "en": "poverty",
    "passages": 3,
    "count": 8,
    "years": 3,
    "cn": "贫困；贫穷；缺乏",
    "tags": []
  },
  {
    "rank": 286,
    "tier": 4,
    "tierRank": 11,
    "en": "undergraduate",
    "passages": 3,
    "count": 8,
    "years": 3,
    "cn": "大学本科生；本科的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 287,
    "tier": 4,
    "tierRank": 12,
    "en": "bury",
    "passages": 3,
    "count": 7,
    "years": 3,
    "cn": "埋葬；掩埋；隐匿",
    "tags": []
  },
  {
    "rank": 288,
    "tier": 4,
    "tierRank": 13,
    "en": "client",
    "passages": 3,
    "count": 7,
    "years": 3,
    "cn": "客户；委托人",
    "tags": []
  },
  {
    "rank": 289,
    "tier": 4,
    "tierRank": 14,
    "en": "operator",
    "passages": 3,
    "count": 7,
    "years": 3,
    "cn": "运营商；操作员；经营者",
    "tags": []
  },
  {
    "rank": 290,
    "tier": 4,
    "tierRank": 15,
    "en": "species",
    "passages": 3,
    "count": 7,
    "years": 3,
    "cn": "物种；种类",
    "tags": []
  },
  {
    "rank": 291,
    "tier": 4,
    "tierRank": 16,
    "en": "wage",
    "passages": 3,
    "count": 7,
    "years": 3,
    "cn": "工资；工钱；发动；开展",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 292,
    "tier": 4,
    "tierRank": 17,
    "en": "branch",
    "passages": 3,
    "count": 7,
    "years": 2,
    "cn": "分店；分行；分支",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 293,
    "tier": 4,
    "tierRank": 18,
    "en": "entrepreneur",
    "passages": 3,
    "count": 6,
    "years": 3,
    "cn": "企业家；创业者",
    "tags": []
  },
  {
    "rank": 294,
    "tier": 4,
    "tierRank": 19,
    "en": "exposure",
    "passages": 3,
    "count": 6,
    "years": 3,
    "cn": "暴露；接触；曝光",
    "tags": []
  },
  {
    "rank": 295,
    "tier": 4,
    "tierRank": 20,
    "en": "historian",
    "passages": 3,
    "count": 6,
    "years": 3,
    "cn": "历史学家",
    "tags": []
  },
  {
    "rank": 296,
    "tier": 4,
    "tierRank": 21,
    "en": "infant",
    "passages": 3,
    "count": 6,
    "years": 3,
    "cn": "婴儿；幼儿",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 297,
    "tier": 4,
    "tierRank": 22,
    "en": "procedure",
    "passages": 3,
    "count": 6,
    "years": 3,
    "cn": "程序；步骤",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 298,
    "tier": 4,
    "tierRank": 23,
    "en": "provision",
    "passages": 3,
    "count": 6,
    "years": 3,
    "cn": "法律条款；规定；提供；补给",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 299,
    "tier": 4,
    "tierRank": 24,
    "en": "valley",
    "passages": 3,
    "count": 6,
    "years": 3,
    "cn": "山谷；流域",
    "tags": []
  },
  {
    "rank": 300,
    "tier": 4,
    "tierRank": 25,
    "en": "intensive",
    "passages": 3,
    "count": 6,
    "years": 2,
    "cn": "高强度的；密集的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 301,
    "tier": 4,
    "tierRank": 26,
    "en": "commercial",
    "passages": 3,
    "count": 6,
    "years": 1,
    "cn": "商业的",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 302,
    "tier": 4,
    "tierRank": 27,
    "en": "enforcement",
    "passages": 3,
    "count": 5,
    "years": 3,
    "cn": "执行；实施；强制执行",
    "tags": []
  },
  {
    "rank": 303,
    "tier": 4,
    "tierRank": 28,
    "en": "enrollment",
    "passages": 3,
    "count": 5,
    "years": 3,
    "cn": "登记；入学；注册人数",
    "tags": []
  },
  {
    "rank": 304,
    "tier": 4,
    "tierRank": 29,
    "en": "ethics",
    "passages": 3,
    "count": 5,
    "years": 3,
    "cn": "伦理；道德规范",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 305,
    "tier": 4,
    "tierRank": 30,
    "en": "evaluate",
    "passages": 3,
    "count": 5,
    "years": 3,
    "cn": "评估；评价",
    "tags": []
  },
  {
    "rank": 306,
    "tier": 4,
    "tierRank": 31,
    "en": "exhibit",
    "passages": 3,
    "count": 5,
    "years": 3,
    "cn": "展示；表现出；展品",
    "tags": []
  },
  {
    "rank": 307,
    "tier": 4,
    "tierRank": 32,
    "en": "habitat",
    "passages": 3,
    "count": 5,
    "years": 3,
    "cn": "栖息地；居住环境",
    "tags": []
  },
  {
    "rank": 308,
    "tier": 4,
    "tierRank": 33,
    "en": "inequality",
    "passages": 3,
    "count": 5,
    "years": 3,
    "cn": "不平等；不均衡",
    "tags": []
  },
  {
    "rank": 309,
    "tier": 4,
    "tierRank": 34,
    "en": "narrative",
    "passages": 3,
    "count": 5,
    "years": 3,
    "cn": "叙事；社会话语",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 310,
    "tier": 4,
    "tierRank": 35,
    "en": "oxytocin",
    "passages": 3,
    "count": 5,
    "years": 3,
    "cn": "催产素",
    "tags": []
  },
  {
    "rank": 311,
    "tier": 4,
    "tierRank": 36,
    "en": "register",
    "passages": 3,
    "count": 5,
    "years": 3,
    "cn": "登记；注册；流露出；记录",
    "tags": []
  },
  {
    "rank": 312,
    "tier": 4,
    "tierRank": 37,
    "en": "regulatory",
    "passages": 3,
    "count": 5,
    "years": 3,
    "cn": "监管的；管理的",
    "tags": []
  },
  {
    "rank": 313,
    "tier": 4,
    "tierRank": 38,
    "en": "route",
    "passages": 3,
    "count": 5,
    "years": 3,
    "cn": "路线；途径；渠道",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 314,
    "tier": 4,
    "tierRank": 39,
    "en": "sophisticated",
    "passages": 3,
    "count": 5,
    "years": 3,
    "cn": "复杂的；精密的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 315,
    "tier": 4,
    "tierRank": 40,
    "en": "sponsor",
    "passages": 3,
    "count": 5,
    "years": 3,
    "cn": "赞助；发起；赞助商",
    "tags": []
  },
  {
    "rank": 316,
    "tier": 4,
    "tierRank": 41,
    "en": "sustainable",
    "passages": 3,
    "count": 5,
    "years": 3,
    "cn": "可持续的；能长期维持的",
    "tags": []
  },
  {
    "rank": 317,
    "tier": 4,
    "tierRank": 42,
    "en": "unemployment",
    "passages": 3,
    "count": 5,
    "years": 3,
    "cn": "失业；失业率",
    "tags": []
  },
  {
    "rank": 318,
    "tier": 4,
    "tierRank": 43,
    "en": "violate",
    "passages": 3,
    "count": 5,
    "years": 3,
    "cn": "违反；侵犯；违背",
    "tags": []
  },
  {
    "rank": 319,
    "tier": 4,
    "tierRank": 44,
    "en": "communicate",
    "passages": 3,
    "count": 5,
    "years": 2,
    "cn": "交流；传达；沟通",
    "tags": []
  },
  {
    "rank": 320,
    "tier": 4,
    "tierRank": 45,
    "en": "corporation",
    "passages": 3,
    "count": 5,
    "years": 2,
    "cn": "公司；企业；法人",
    "tags": []
  },
  {
    "rank": 321,
    "tier": 4,
    "tierRank": 46,
    "en": "stock",
    "passages": 3,
    "count": 5,
    "years": 2,
    "cn": "股票；库存；储备",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 322,
    "tier": 4,
    "tierRank": 47,
    "en": "aged",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "年老的；…岁的",
    "tags": []
  },
  {
    "rank": 323,
    "tier": 4,
    "tierRank": 48,
    "en": "alliance",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "联盟；同盟",
    "tags": []
  },
  {
    "rank": 324,
    "tier": 4,
    "tierRank": 49,
    "en": "alter",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "改变；更改；修改",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 325,
    "tier": 4,
    "tierRank": 50,
    "en": "annually",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "每年地；年度地",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 326,
    "tier": 4,
    "tierRank": 51,
    "en": "brand",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "品牌；商标；打烙印",
    "tags": []
  },
  {
    "rank": 327,
    "tier": 4,
    "tierRank": 52,
    "en": "complaint",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "抱怨；投诉；控告",
    "tags": []
  },
  {
    "rank": 328,
    "tier": 4,
    "tierRank": 53,
    "en": "convention",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "惯例；习俗；大会；公约",
    "tags": []
  },
  {
    "rank": 329,
    "tier": 4,
    "tierRank": 54,
    "en": "criterion",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "标准；准则；衡量尺度",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 330,
    "tier": 4,
    "tierRank": 55,
    "en": "democrat",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "民主党人；民主主义者",
    "tags": []
  },
  {
    "rank": 331,
    "tier": 4,
    "tierRank": 56,
    "en": "diminish",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "减少；削弱",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 332,
    "tier": 4,
    "tierRank": 57,
    "en": "dismiss",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "驳回；解雇；开除；摒弃",
    "tags": [
      "重点忘记"
    ]
  },
  {
    "rank": 333,
    "tier": 4,
    "tierRank": 58,
    "en": "emotion",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "情感；情绪",
    "tags": []
  },
  {
    "rank": 334,
    "tier": 4,
    "tierRank": 59,
    "en": "enforce",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "强制执行；实施",
    "tags": []
  },
  {
    "rank": 335,
    "tier": 4,
    "tierRank": 60,
    "en": "enthusiasm",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "热情；热忱",
    "tags": []
  },
  {
    "rank": 336,
    "tier": 4,
    "tierRank": 61,
    "en": "governance",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "治理；管理方式；统治",
    "tags": []
  },
  {
    "rank": 337,
    "tier": 4,
    "tierRank": 62,
    "en": "governor",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "州长；主管；理事",
    "tags": []
  },
  {
    "rank": 338,
    "tier": 4,
    "tierRank": 63,
    "en": "guilty",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "有罪的；内疚的",
    "tags": []
  },
  {
    "rank": 339,
    "tier": 4,
    "tierRank": 64,
    "en": "industrial",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "工业的；产业的",
    "tags": []
  },
  {
    "rank": 340,
    "tier": 4,
    "tierRank": 65,
    "en": "inherent",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "固有的；内在的",
    "tags": []
  },
  {
    "rank": 341,
    "tier": 4,
    "tierRank": 66,
    "en": "iron",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "铁；熨烫；坚强的",
    "tags": []
  },
  {
    "rank": 342,
    "tier": 4,
    "tierRank": 67,
    "en": "prosperity",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "繁荣；兴旺",
    "tags": []
  },
  {
    "rank": 343,
    "tier": 4,
    "tierRank": 68,
    "en": "reference",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "参考；提及；证明人",
    "tags": []
  },
  {
    "rank": 344,
    "tier": 4,
    "tierRank": 69,
    "en": "retire",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "撤下；移走；退休",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 345,
    "tier": 4,
    "tierRank": 70,
    "en": "roughly",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "大约；粗略地；大致",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 346,
    "tier": 4,
    "tierRank": 71,
    "en": "sample",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "样本；抽样；品尝",
    "tags": []
  },
  {
    "rank": 347,
    "tier": 4,
    "tierRank": 72,
    "en": "sanction",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "制裁；处罚；认可；支持",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 348,
    "tier": 4,
    "tierRank": 73,
    "en": "senate",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "参议院；大学评议会",
    "tags": []
  },
  {
    "rank": 349,
    "tier": 4,
    "tierRank": 74,
    "en": "spot",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "发现（动词）；地点；斑点",
    "tags": [
      "熟词僻义",
      "灰词选留"
    ]
  },
  {
    "rank": 350,
    "tier": 4,
    "tierRank": 75,
    "en": "subscription",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "订阅费；订阅服务",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 351,
    "tier": 4,
    "tierRank": 76,
    "en": "urgency",
    "passages": 3,
    "count": 4,
    "years": 3,
    "cn": "紧迫性；紧急",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 352,
    "tier": 4,
    "tierRank": 77,
    "en": "cast",
    "passages": 3,
    "count": 4,
    "years": 2,
    "cn": "投射；演员阵容；塑造",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 353,
    "tier": 4,
    "tierRank": 78,
    "en": "circulation",
    "passages": 3,
    "count": 4,
    "years": 2,
    "cn": "流通；发行量；循环",
    "tags": []
  },
  {
    "rank": 354,
    "tier": 4,
    "tierRank": 79,
    "en": "compensation",
    "passages": 3,
    "count": 4,
    "years": 2,
    "cn": "赔偿金；补偿；弥补",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 355,
    "tier": 4,
    "tierRank": 80,
    "en": "fascinate",
    "passages": 3,
    "count": 4,
    "years": 2,
    "cn": "使着迷；深深吸引",
    "tags": []
  },
  {
    "rank": 356,
    "tier": 4,
    "tierRank": 81,
    "en": "privilege",
    "passages": 3,
    "count": 4,
    "years": 2,
    "cn": "特权；优待；荣幸",
    "tags": []
  },
  {
    "rank": 357,
    "tier": 4,
    "tierRank": 82,
    "en": "threshold",
    "passages": 3,
    "count": 4,
    "years": 2,
    "cn": "门槛；起点；阈值",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 358,
    "tier": 4,
    "tierRank": 83,
    "en": "widespread",
    "passages": 3,
    "count": 4,
    "years": 2,
    "cn": "广泛的；普遍的",
    "tags": []
  },
  {
    "rank": 359,
    "tier": 4,
    "tierRank": 84,
    "en": "absolute",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "绝对的；完全的；无条件的",
    "tags": []
  },
  {
    "rank": 360,
    "tier": 4,
    "tierRank": 85,
    "en": "acknowledge",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "承认；致谢；确认",
    "tags": []
  },
  {
    "rank": 361,
    "tier": 4,
    "tierRank": 86,
    "en": "adjustment",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "调整；适应；调节",
    "tags": []
  },
  {
    "rank": 362,
    "tier": 4,
    "tierRank": 87,
    "en": "anticipate",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "预期；预料；抢先",
    "tags": []
  },
  {
    "rank": 363,
    "tier": 4,
    "tierRank": 88,
    "en": "assessment",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "评估；评价；估价",
    "tags": []
  },
  {
    "rank": 364,
    "tier": 4,
    "tierRank": 89,
    "en": "attribute",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "把…归因于（attribute to）；属性；特质",
    "tags": []
  },
  {
    "rank": 365,
    "tier": 4,
    "tierRank": 90,
    "en": "automate",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "使自动化",
    "tags": []
  },
  {
    "rank": 366,
    "tier": 4,
    "tierRank": 91,
    "en": "availability",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "可用性；可得性；有效",
    "tags": []
  },
  {
    "rank": 367,
    "tier": 4,
    "tierRank": 92,
    "en": "bear",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "承担；负担；忍受；生育",
    "tags": [
      "生词本",
      "灰词选留"
    ]
  },
  {
    "rank": 368,
    "tier": 4,
    "tierRank": 93,
    "en": "boundary",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "边界；界限",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 369,
    "tier": 4,
    "tierRank": 94,
    "en": "breadth",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "宽度；广度；渊博",
    "tags": []
  },
  {
    "rank": 370,
    "tier": 4,
    "tierRank": 95,
    "en": "classify",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "分类；归类",
    "tags": []
  },
  {
    "rank": 371,
    "tier": 4,
    "tierRank": 96,
    "en": "cognitive",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "认知的；认识的",
    "tags": []
  },
  {
    "rank": 372,
    "tier": 4,
    "tierRank": 97,
    "en": "complexity",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "复杂性；错综复杂",
    "tags": []
  },
  {
    "rank": 373,
    "tier": 4,
    "tierRank": 98,
    "en": "conscience",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "良心；道德心",
    "tags": []
  },
  {
    "rank": 374,
    "tier": 4,
    "tierRank": 99,
    "en": "consequently",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "因此；结果",
    "tags": []
  },
  {
    "rank": 375,
    "tier": 4,
    "tierRank": 100,
    "en": "consult",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "咨询；请教；查阅",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 376,
    "tier": 4,
    "tierRank": 101,
    "en": "contemptuous",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "轻蔑的；鄙视的",
    "tags": []
  },
  {
    "rank": 377,
    "tier": 4,
    "tierRank": 102,
    "en": "craft",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "工艺；手艺；精心制作",
    "tags": []
  },
  {
    "rank": 378,
    "tier": 4,
    "tierRank": 103,
    "en": "delivery",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "交付；递送；演讲风格",
    "tags": []
  },
  {
    "rank": 379,
    "tier": 4,
    "tierRank": 104,
    "en": "dense",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "密集的；浓密的；难懂的",
    "tags": []
  },
  {
    "rank": 380,
    "tier": 4,
    "tierRank": 105,
    "en": "devote",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "奉献；投入（devote to）",
    "tags": []
  },
  {
    "rank": 381,
    "tier": 4,
    "tierRank": 106,
    "en": "dilemma",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "两难困境",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 382,
    "tier": 4,
    "tierRank": 107,
    "en": "disapproval",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "不赞成；反对",
    "tags": []
  },
  {
    "rank": 383,
    "tier": 4,
    "tierRank": 108,
    "en": "distort",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "歪曲；曲解；使变形",
    "tags": []
  },
  {
    "rank": 384,
    "tier": 4,
    "tierRank": 109,
    "en": "district",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "地区；辖区",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 385,
    "tier": 4,
    "tierRank": 110,
    "en": "diverse",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "多样的；不同的",
    "tags": []
  },
  {
    "rank": 386,
    "tier": 4,
    "tierRank": 111,
    "en": "diversity",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "多样性；差异",
    "tags": []
  },
  {
    "rank": 387,
    "tier": 4,
    "tierRank": 112,
    "en": "dominance",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "支配地位；优势；统治",
    "tags": []
  },
  {
    "rank": 388,
    "tier": 4,
    "tierRank": 113,
    "en": "efficiency",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "效率；效能",
    "tags": []
  },
  {
    "rank": 389,
    "tier": 4,
    "tierRank": 114,
    "en": "embarrass",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "使尴尬；使窘迫；使陷入困境",
    "tags": [
      "熟词僻义"
    ]
  },
  {
    "rank": 390,
    "tier": 4,
    "tierRank": 115,
    "en": "entitle",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "使有资格（be entitled to）；给…题名",
    "tags": []
  },
  {
    "rank": 391,
    "tier": 4,
    "tierRank": 116,
    "en": "exclude",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "排除；不包括；排斥",
    "tags": [
      "重点忘记"
    ]
  },
  {
    "rank": 392,
    "tier": 4,
    "tierRank": 117,
    "en": "external",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "外部的",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 393,
    "tier": 4,
    "tierRank": 118,
    "en": "favorable",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "有利的；赞成的；讨人喜欢的",
    "tags": []
  },
  {
    "rank": 394,
    "tier": 4,
    "tierRank": 119,
    "en": "fiction",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "小说；虚构的事",
    "tags": []
  },
  {
    "rank": 395,
    "tier": 4,
    "tierRank": 120,
    "en": "finance",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "金融；财政；资助（动词）",
    "tags": []
  },
  {
    "rank": 396,
    "tier": 4,
    "tierRank": 121,
    "en": "forecast",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "预测；预报",
    "tags": []
  },
  {
    "rank": 397,
    "tier": 4,
    "tierRank": 122,
    "en": "foreseeable",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "可预见的",
    "tags": []
  },
  {
    "rank": 398,
    "tier": 4,
    "tierRank": 123,
    "en": "forth",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "向前；向外",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 399,
    "tier": 4,
    "tierRank": 124,
    "en": "foster",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "培养；促进",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 400,
    "tier": 4,
    "tierRank": 125,
    "en": "fragment",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "碎片；片段；使碎裂",
    "tags": []
  },
  {
    "rank": 401,
    "tier": 4,
    "tierRank": 126,
    "en": "glory",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "光荣；荣誉",
    "tags": []
  },
  {
    "rank": 402,
    "tier": 4,
    "tierRank": 127,
    "en": "guideline",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "指导方针；指导准则；准则",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 403,
    "tier": 4,
    "tierRank": 128,
    "en": "inadequate",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "不充分的；不足的；不胜任的",
    "tags": []
  },
  {
    "rank": 404,
    "tier": 4,
    "tierRank": 129,
    "en": "index",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "指数；索引；指标",
    "tags": []
  },
  {
    "rank": 405,
    "tier": 4,
    "tierRank": 130,
    "en": "inhabitant",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "居民；栖居动物",
    "tags": []
  },
  {
    "rank": 406,
    "tier": 4,
    "tierRank": 131,
    "en": "instinct",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "本能；直觉",
    "tags": []
  },
  {
    "rank": 407,
    "tier": 4,
    "tierRank": 132,
    "en": "instruction",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "教学；指导",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 408,
    "tier": 4,
    "tierRank": 133,
    "en": "insure",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "确保；给…投保",
    "tags": []
  },
  {
    "rank": 409,
    "tier": 4,
    "tierRank": 134,
    "en": "integrate",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "融入；使结合",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 410,
    "tier": 4,
    "tierRank": 135,
    "en": "intensify",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "加强；加剧",
    "tags": [
      "重点忘记"
    ]
  },
  {
    "rank": 411,
    "tier": 4,
    "tierRank": 136,
    "en": "interact",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "相互作用；互动；交流",
    "tags": []
  },
  {
    "rank": 412,
    "tier": 4,
    "tierRank": 137,
    "en": "leak",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "泄露；渗漏；漏洞",
    "tags": []
  },
  {
    "rank": 413,
    "tier": 4,
    "tierRank": 138,
    "en": "legally",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "合法地；法律上",
    "tags": []
  },
  {
    "rank": 414,
    "tier": 4,
    "tierRank": 139,
    "en": "literally",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "照字面地；简直；确实",
    "tags": []
  },
  {
    "rank": 415,
    "tier": 4,
    "tierRank": 140,
    "en": "margin",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "利润率；差额；边缘",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 416,
    "tier": 4,
    "tierRank": 141,
    "en": "meantime",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "与此同时；其间",
    "tags": []
  },
  {
    "rank": 417,
    "tier": 4,
    "tierRank": 142,
    "en": "merit",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "优点；价值；值得（动词）",
    "tags": []
  },
  {
    "rank": 418,
    "tier": 4,
    "tierRank": 143,
    "en": "misguide",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "误导；使误入歧途",
    "tags": []
  },
  {
    "rank": 419,
    "tier": 4,
    "tierRank": 144,
    "en": "modify",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "修改；调整；缓和",
    "tags": []
  },
  {
    "rank": 420,
    "tier": 4,
    "tierRank": 145,
    "en": "monetary",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "货币的；金融的",
    "tags": []
  },
  {
    "rank": 421,
    "tier": 4,
    "tierRank": 146,
    "en": "mutual",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "相互的；共同的",
    "tags": []
  },
  {
    "rank": 422,
    "tier": 4,
    "tierRank": 147,
    "en": "neuroscientist",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "神经科学家",
    "tags": []
  },
  {
    "rank": 423,
    "tier": 4,
    "tierRank": 148,
    "en": "obstacle",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "障碍；阻碍",
    "tags": []
  },
  {
    "rank": 424,
    "tier": 4,
    "tierRank": 149,
    "en": "occasion",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "场合；时机",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 425,
    "tier": 4,
    "tierRank": 150,
    "en": "occupy",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "占用；占领；使忙碌",
    "tags": []
  },
  {
    "rank": 426,
    "tier": 4,
    "tierRank": 151,
    "en": "odd",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "古怪的；奇数的；临时的",
    "tags": [
      "熟词僻义"
    ]
  },
  {
    "rank": 427,
    "tier": 4,
    "tierRank": 152,
    "en": "peak",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "巅峰；峰值；达到顶峰（动词）",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 428,
    "tier": 4,
    "tierRank": 153,
    "en": "peculiar",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "奇怪的；古怪的；特有的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 429,
    "tier": 4,
    "tierRank": 154,
    "en": "phenomenon",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "现象；非凡的人或物",
    "tags": []
  },
  {
    "rank": 430,
    "tier": 4,
    "tierRank": 155,
    "en": "praise",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "赞扬；赞美",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 431,
    "tier": 4,
    "tierRank": 156,
    "en": "premise",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "前提；假定；先决条件；场所",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 432,
    "tier": 4,
    "tierRank": 157,
    "en": "primarily",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "主要地；首先",
    "tags": []
  },
  {
    "rank": 433,
    "tier": 4,
    "tierRank": 158,
    "en": "profitable",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "有利可图的；有益的",
    "tags": []
  },
  {
    "rank": 434,
    "tier": 4,
    "tierRank": 159,
    "en": "punish",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "惩罚；严厉对待",
    "tags": []
  },
  {
    "rank": 435,
    "tier": 4,
    "tierRank": 160,
    "en": "reinforce",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "加强；巩固",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 436,
    "tier": 4,
    "tierRank": 161,
    "en": "reluctant",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "不情愿的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 437,
    "tier": 4,
    "tierRank": 162,
    "en": "revival",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "复兴；恢复；重演",
    "tags": []
  },
  {
    "rank": 438,
    "tier": 4,
    "tierRank": 163,
    "en": "rigid",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "死板的；僵化的；严格的",
    "tags": []
  },
  {
    "rank": 439,
    "tier": 4,
    "tierRank": 164,
    "en": "safeguard",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "保护；捍卫；保障措施",
    "tags": []
  },
  {
    "rank": 440,
    "tier": 4,
    "tierRank": 165,
    "en": "satisfy",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "满足；使满意",
    "tags": []
  },
  {
    "rank": 441,
    "tier": 4,
    "tierRank": 166,
    "en": "scan",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "扫描；浏览；细查",
    "tags": []
  },
  {
    "rank": 442,
    "tier": 4,
    "tierRank": 167,
    "en": "sensible",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "明智的；合理的；察觉到的",
    "tags": []
  },
  {
    "rank": 443,
    "tier": 4,
    "tierRank": 168,
    "en": "shareholder",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "股东",
    "tags": []
  },
  {
    "rank": 444,
    "tier": 4,
    "tierRank": 169,
    "en": "shrink",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "缩小；减少；萎缩；缩水",
    "tags": [
      "重点忘记"
    ]
  },
  {
    "rank": 445,
    "tier": 4,
    "tierRank": 170,
    "en": "signature",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "签名；标志；特征",
    "tags": []
  },
  {
    "rank": 446,
    "tier": 4,
    "tierRank": 171,
    "en": "split",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "分裂；分摊；裂开",
    "tags": []
  },
  {
    "rank": 447,
    "tier": 4,
    "tierRank": 172,
    "en": "stimulate",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "激发；刺激",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 448,
    "tier": 4,
    "tierRank": 173,
    "en": "substantial",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "大量的；巨额的；实质性",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 449,
    "tier": 4,
    "tierRank": 174,
    "en": "suitable",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "合适的；适宜的",
    "tags": []
  },
  {
    "rank": 450,
    "tier": 4,
    "tierRank": 175,
    "en": "surpass",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "超过；超越；破纪录",
    "tags": [
      "重点忘记"
    ]
  },
  {
    "rank": 451,
    "tier": 4,
    "tierRank": 176,
    "en": "symptom",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "症状；征兆",
    "tags": []
  },
  {
    "rank": 452,
    "tier": 4,
    "tierRank": 177,
    "en": "territory",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "领土；领域；版图",
    "tags": []
  },
  {
    "rank": 453,
    "tier": 4,
    "tierRank": 178,
    "en": "triumph",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "胜利；巨大成功",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 454,
    "tier": 4,
    "tierRank": 179,
    "en": "unlikely",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "不大可能的；靠不住的",
    "tags": []
  },
  {
    "rank": 455,
    "tier": 4,
    "tierRank": 180,
    "en": "unpopular",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "不受欢迎的；不得人心的",
    "tags": []
  },
  {
    "rank": 456,
    "tier": 4,
    "tierRank": 181,
    "en": "urgent",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "紧急的；紧迫的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 457,
    "tier": 4,
    "tierRank": 182,
    "en": "worthwhile",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "值得的；有价值的",
    "tags": []
  },
  {
    "rank": 458,
    "tier": 4,
    "tierRank": 183,
    "en": "yield",
    "passages": 3,
    "count": 3,
    "years": 3,
    "cn": "产生（收益/结果）；屈服；产量",
    "tags": [
      "熟词僻义"
    ]
  },
  {
    "rank": 459,
    "tier": 4,
    "tierRank": 184,
    "en": "anxious",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "焦虑的；渴望的",
    "tags": []
  },
  {
    "rank": 460,
    "tier": 4,
    "tierRank": 185,
    "en": "artwork",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "艺术品；插图",
    "tags": []
  },
  {
    "rank": 461,
    "tier": 4,
    "tierRank": 186,
    "en": "bleak",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "暗淡的；凄凉的；毫无希望的",
    "tags": []
  },
  {
    "rank": 462,
    "tier": 4,
    "tierRank": 187,
    "en": "collaborate",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "合作；协作",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 463,
    "tier": 4,
    "tierRank": 188,
    "en": "competitor",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "竞争者；对手",
    "tags": []
  },
  {
    "rank": 464,
    "tier": 4,
    "tierRank": 189,
    "en": "core",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "核心；核心的",
    "tags": []
  },
  {
    "rank": 465,
    "tier": 4,
    "tierRank": 190,
    "en": "curious",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "奇特的；好奇的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 466,
    "tier": 4,
    "tierRank": 191,
    "en": "embrace",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "拥抱；欣然接受；涵盖",
    "tags": []
  },
  {
    "rank": 467,
    "tier": 4,
    "tierRank": 192,
    "en": "encounter",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "遭遇；遇到",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 468,
    "tier": 4,
    "tierRank": 193,
    "en": "equality",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "平等；均等",
    "tags": []
  },
  {
    "rank": 469,
    "tier": 4,
    "tierRank": 194,
    "en": "fierce",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "激烈的；凶猛的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 470,
    "tier": 4,
    "tierRank": 195,
    "en": "grasp",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "理解；领会；抓住",
    "tags": []
  },
  {
    "rank": 471,
    "tier": 4,
    "tierRank": 196,
    "en": "massive",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "巨大的；大规模的",
    "tags": []
  },
  {
    "rank": 472,
    "tier": 4,
    "tierRank": 197,
    "en": "mere",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "仅仅的；纯粹的",
    "tags": []
  },
  {
    "rank": 473,
    "tier": 4,
    "tierRank": 198,
    "en": "millennia",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "数千年",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 474,
    "tier": 4,
    "tierRank": 199,
    "en": "minimize",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "使减到最小；低估；贬低",
    "tags": []
  },
  {
    "rank": 475,
    "tier": 4,
    "tierRank": 200,
    "en": "prominent",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "重要的；显眼的；突出的",
    "tags": [
      "重点忘记"
    ]
  },
  {
    "rank": 476,
    "tier": 4,
    "tierRank": 201,
    "en": "render",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "使成为；提供；翻译；递交",
    "tags": []
  },
  {
    "rank": 477,
    "tier": 4,
    "tierRank": 202,
    "en": "retain",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "保留；保持；留住",
    "tags": []
  },
  {
    "rank": 478,
    "tier": 4,
    "tierRank": 203,
    "en": "routine",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "常规；日常的",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 479,
    "tier": 4,
    "tierRank": 204,
    "en": "stake",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "利害关系；风险；赌注",
    "tags": [
      "重点忘记"
    ]
  },
  {
    "rank": 480,
    "tier": 4,
    "tierRank": 205,
    "en": "sustain",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "维持；支撑；承受",
    "tags": []
  },
  {
    "rank": 481,
    "tier": 4,
    "tierRank": 206,
    "en": "trick",
    "passages": 3,
    "count": 3,
    "years": 2,
    "cn": "诡计；窍门；欺骗",
    "tags": []
  },
  {
    "rank": 482,
    "tier": 4,
    "tierRank": 207,
    "en": "carbon",
    "passages": 2,
    "count": 9,
    "years": 2,
    "cn": "碳",
    "tags": []
  },
  {
    "rank": 483,
    "tier": 4,
    "tierRank": 208,
    "en": "preservation",
    "passages": 2,
    "count": 9,
    "years": 2,
    "cn": "保存；保护；维护",
    "tags": []
  },
  {
    "rank": 484,
    "tier": 4,
    "tierRank": 209,
    "en": "emission",
    "passages": 2,
    "count": 8,
    "years": 2,
    "cn": "排放",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 485,
    "tier": 4,
    "tierRank": 210,
    "en": "hunter",
    "passages": 2,
    "count": 7,
    "years": 2,
    "cn": "猎人；搜寻者",
    "tags": []
  },
  {
    "rank": 486,
    "tier": 4,
    "tierRank": 211,
    "en": "moral",
    "passages": 2,
    "count": 7,
    "years": 2,
    "cn": "道德的；道义上的；寓意",
    "tags": []
  },
  {
    "rank": 487,
    "tier": 4,
    "tierRank": 212,
    "en": "copyright",
    "passages": 2,
    "count": 6,
    "years": 2,
    "cn": "版权；著作权",
    "tags": []
  },
  {
    "rank": 488,
    "tier": 4,
    "tierRank": 213,
    "en": "scheme",
    "passages": 2,
    "count": 5,
    "years": 2,
    "cn": "计划；项目；方案",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 489,
    "tier": 4,
    "tierRank": 214,
    "en": "ownership",
    "passages": 2,
    "count": 4,
    "years": 2,
    "cn": "所有权；产权",
    "tags": []
  },
  {
    "rank": 490,
    "tier": 4,
    "tierRank": 215,
    "en": "partnership",
    "passages": 2,
    "count": 4,
    "years": 2,
    "cn": "合作关系；合伙制",
    "tags": []
  },
  {
    "rank": 491,
    "tier": 4,
    "tierRank": 216,
    "en": "raw",
    "passages": 2,
    "count": 4,
    "years": 2,
    "cn": "未加工的；原始的",
    "tags": [
      "生词本",
      "灰词选留"
    ]
  },
  {
    "rank": 492,
    "tier": 4,
    "tierRank": 217,
    "en": "taxpayer",
    "passages": 2,
    "count": 4,
    "years": 2,
    "cn": "纳税人",
    "tags": []
  },
  {
    "rank": 493,
    "tier": 4,
    "tierRank": 218,
    "en": "academy",
    "passages": 2,
    "count": 3,
    "years": 2,
    "cn": "学院；研究院；学会",
    "tags": []
  },
  {
    "rank": 494,
    "tier": 4,
    "tierRank": 219,
    "en": "antique",
    "passages": 2,
    "count": 3,
    "years": 2,
    "cn": "古董；古老的",
    "tags": []
  },
  {
    "rank": 495,
    "tier": 4,
    "tierRank": 220,
    "en": "clue",
    "passages": 2,
    "count": 3,
    "years": 2,
    "cn": "线索；提示",
    "tags": []
  },
  {
    "rank": 496,
    "tier": 4,
    "tierRank": 221,
    "en": "conditional",
    "passages": 2,
    "count": 3,
    "years": 2,
    "cn": "有条件的；视…而定的",
    "tags": []
  },
  {
    "rank": 497,
    "tier": 4,
    "tierRank": 222,
    "en": "fairness",
    "passages": 2,
    "count": 3,
    "years": 2,
    "cn": "公平；公正",
    "tags": []
  },
  {
    "rank": 498,
    "tier": 4,
    "tierRank": 223,
    "en": "flag",
    "passages": 2,
    "count": 3,
    "years": 2,
    "cn": "标记；旗帜；衰退",
    "tags": []
  },
  {
    "rank": 499,
    "tier": 4,
    "tierRank": 224,
    "en": "founder",
    "passages": 2,
    "count": 3,
    "years": 2,
    "cn": "创始人；建立者",
    "tags": []
  },
  {
    "rank": 500,
    "tier": 4,
    "tierRank": 225,
    "en": "harvest",
    "passages": 2,
    "count": 3,
    "years": 2,
    "cn": "收获；收割；获取",
    "tags": []
  },
  {
    "rank": 501,
    "tier": 4,
    "tierRank": 226,
    "en": "inherit",
    "passages": 2,
    "count": 3,
    "years": 2,
    "cn": "继承；遗传",
    "tags": []
  },
  {
    "rank": 502,
    "tier": 4,
    "tierRank": 227,
    "en": "innocent",
    "passages": 2,
    "count": 3,
    "years": 2,
    "cn": "无辜的；清白的；天真的",
    "tags": []
  },
  {
    "rank": 503,
    "tier": 4,
    "tierRank": 228,
    "en": "motivate",
    "passages": 2,
    "count": 3,
    "years": 2,
    "cn": "激励；促使；激发",
    "tags": []
  },
  {
    "rank": 504,
    "tier": 4,
    "tierRank": 229,
    "en": "prestige",
    "passages": 2,
    "count": 3,
    "years": 2,
    "cn": "威望；声誉；影响力",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 505,
    "tier": 4,
    "tierRank": 230,
    "en": "storm",
    "passages": 2,
    "count": 3,
    "years": 2,
    "cn": "风暴；风波；猛攻",
    "tags": []
  },
  {
    "rank": 506,
    "tier": 4,
    "tierRank": 231,
    "en": "unrelated",
    "passages": 2,
    "count": 3,
    "years": 2,
    "cn": "无关的；不相关的",
    "tags": []
  },
  {
    "rank": 507,
    "tier": 4,
    "tierRank": 232,
    "en": "vary",
    "passages": 2,
    "count": 3,
    "years": 2,
    "cn": "变化；不同；使多样化",
    "tags": []
  },
  {
    "rank": 508,
    "tier": 4,
    "tierRank": 233,
    "en": "establishment",
    "passages": 2,
    "count": 3,
    "years": 1,
    "cn": "建立；机构；当权派",
    "tags": []
  },
  {
    "rank": 509,
    "tier": 4,
    "tierRank": 234,
    "en": "abrupt",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "突然的；意外的；唐突的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 510,
    "tier": 4,
    "tierRank": 235,
    "en": "abruptly",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "突然地；唐突地",
    "tags": []
  },
  {
    "rank": 511,
    "tier": 4,
    "tierRank": 236,
    "en": "accompany",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "伴随；配合",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 512,
    "tier": 4,
    "tierRank": 237,
    "en": "authorize",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "授权；批准",
    "tags": []
  },
  {
    "rank": 513,
    "tier": 4,
    "tierRank": 238,
    "en": "awareness",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "意识；认知",
    "tags": []
  },
  {
    "rank": 514,
    "tier": 4,
    "tierRank": 239,
    "en": "barely",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "几乎不；仅仅；勉强",
    "tags": []
  },
  {
    "rank": 515,
    "tier": 4,
    "tierRank": 240,
    "en": "beneath",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "在…之下；配不上",
    "tags": []
  },
  {
    "rank": 516,
    "tier": 4,
    "tierRank": 241,
    "en": "bottle",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "抑制（bottle up）；瓶子",
    "tags": [
      "熟词僻义",
      "灰词选留"
    ]
  },
  {
    "rank": 517,
    "tier": 4,
    "tierRank": 242,
    "en": "chaos",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "混乱；无序状态",
    "tags": []
  },
  {
    "rank": 518,
    "tier": 4,
    "tierRank": 243,
    "en": "coalition",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "联盟；联合组织",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 519,
    "tier": 4,
    "tierRank": 244,
    "en": "colonist",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "殖民者；移民",
    "tags": []
  },
  {
    "rank": 520,
    "tier": 4,
    "tierRank": 245,
    "en": "compute",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "计算；估算",
    "tags": []
  },
  {
    "rank": 521,
    "tier": 4,
    "tierRank": 246,
    "en": "considerably",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "相当大地；显著地",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 522,
    "tier": 4,
    "tierRank": 247,
    "en": "conspire",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "密谋；串通勾结；共同导致",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 523,
    "tier": 4,
    "tierRank": 248,
    "en": "crack",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "破解；严厉打击（crack down）；裂缝",
    "tags": [
      "熟词僻义",
      "灰词选留"
    ]
  },
  {
    "rank": 524,
    "tier": 4,
    "tierRank": 249,
    "en": "crop",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "一批人；一茬事物；庄稼",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 525,
    "tier": 4,
    "tierRank": 250,
    "en": "curricula",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "课程（curriculum 的复数）",
    "tags": []
  },
  {
    "rank": 526,
    "tier": 4,
    "tierRank": 251,
    "en": "database",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "数据库",
    "tags": []
  },
  {
    "rank": 527,
    "tier": 4,
    "tierRank": 252,
    "en": "democracy",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "民主",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 528,
    "tier": 4,
    "tierRank": 253,
    "en": "dioxide",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "二氧化物（carbon dioxide 二氧化碳）",
    "tags": []
  },
  {
    "rank": 529,
    "tier": 4,
    "tierRank": 254,
    "en": "disorder",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "混乱；失调；疾病",
    "tags": []
  },
  {
    "rank": 530,
    "tier": 4,
    "tierRank": 255,
    "en": "distribution",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "分配；分布；发行",
    "tags": []
  },
  {
    "rank": 531,
    "tier": 4,
    "tierRank": 256,
    "en": "domain",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "领域；范围；域",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 532,
    "tier": 4,
    "tierRank": 257,
    "en": "editorial",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "编辑的；编者的；社论",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 533,
    "tier": 4,
    "tierRank": 258,
    "en": "embarrassment",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "尴尬；窘迫；困局",
    "tags": []
  },
  {
    "rank": 534,
    "tier": 4,
    "tierRank": 259,
    "en": "evolution",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "演变；进化；发展",
    "tags": []
  },
  {
    "rank": 535,
    "tier": 4,
    "tierRank": 260,
    "en": "grounds",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "理由；依据（on the grounds of）",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 536,
    "tier": 4,
    "tierRank": 261,
    "en": "hence",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "因此；由此；自此",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 537,
    "tier": 4,
    "tierRank": 262,
    "en": "implement",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "实施；执行",
    "tags": [
      "灰词选留"
    ]
  },
  {
    "rank": 538,
    "tier": 4,
    "tierRank": 263,
    "en": "jam",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "堵塞；困境；果酱",
    "tags": []
  },
  {
    "rank": 539,
    "tier": 4,
    "tierRank": 264,
    "en": "predecessor",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "前辈；前任；前身",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 540,
    "tier": 4,
    "tierRank": 265,
    "en": "prevail",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "盛行；占优势；获胜",
    "tags": []
  },
  {
    "rank": 541,
    "tier": 4,
    "tierRank": 266,
    "en": "rear",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "后面的；后部；抚养",
    "tags": []
  },
  {
    "rank": 542,
    "tier": 4,
    "tierRank": 267,
    "en": "regime",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "制度；体制；政权；管理法",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 543,
    "tier": 4,
    "tierRank": 268,
    "en": "revolutionary",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "革命性的；突破性的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 544,
    "tier": 4,
    "tierRank": 269,
    "en": "row",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "一排；争吵；划船",
    "tags": []
  },
  {
    "rank": 545,
    "tier": 4,
    "tierRank": 270,
    "en": "satellite",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "卫星",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 546,
    "tier": 4,
    "tierRank": 271,
    "en": "scrap",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "废弃；取消；碎片；废料",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 547,
    "tier": 4,
    "tierRank": 272,
    "en": "shortage",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "短缺；不足",
    "tags": []
  },
  {
    "rank": 548,
    "tier": 4,
    "tierRank": 273,
    "en": "sift",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "筛分；仔细筛选",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 549,
    "tier": 4,
    "tierRank": 274,
    "en": "skilled",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "熟练的；有技能的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 550,
    "tier": 4,
    "tierRank": 275,
    "en": "specify",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "具体说明；明确规定",
    "tags": []
  },
  {
    "rank": 551,
    "tier": 4,
    "tierRank": 276,
    "en": "successive",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "连续的；接连的；历届的",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 552,
    "tier": 4,
    "tierRank": 277,
    "en": "suspicion",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "怀疑",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 553,
    "tier": 4,
    "tierRank": 278,
    "en": "symphony",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "交响乐；交响曲；和谐",
    "tags": [
      "生词本"
    ]
  },
  {
    "rank": 554,
    "tier": 4,
    "tierRank": 279,
    "en": "systematic",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "系统的；有条理的",
    "tags": []
  },
  {
    "rank": 555,
    "tier": 4,
    "tierRank": 280,
    "en": "unworthy",
    "passages": 2,
    "count": 2,
    "years": 2,
    "cn": "不值得的；配不上的",
    "tags": []
  },
  {
    "rank": 556,
    "tier": 4,
    "tierRank": 281,
    "en": "benefactor",
    "passages": 2,
    "count": 2,
    "years": 1,
    "cn": "捐助人；恩人；施主",
    "tags": []
  },
  {
    "rank": 557,
    "tier": 4,
    "tierRank": 282,
    "en": "disruptive",
    "passages": 2,
    "count": 2,
    "years": 1,
    "cn": "颠覆性的；破坏性的；捣乱的",
    "tags": []
  },
  {
    "rank": 558,
    "tier": 4,
    "tierRank": 283,
    "en": "seemingly",
    "passages": 2,
    "count": 2,
    "years": 1,
    "cn": "表面上；看似",
    "tags": []
  },
  {
    "rank": 559,
    "tier": 4,
    "tierRank": 284,
    "en": "systematically",
    "passages": 2,
    "count": 2,
    "years": 1,
    "cn": "系统地；有条不紊地",
    "tags": []
  },
  {
    "rank": 560,
    "tier": 4,
    "tierRank": 285,
    "en": "comprehension",
    "passages": 1,
    "count": 3,
    "years": 1,
    "cn": "理解；理解力",
    "tags": []
  }
];
  root.HIGHFREQ_TIERS = HIGHFREQ_TIERS;
  root.HIGHFREQ_VOCAB_DATA = HIGHFREQ_VOCAB_DATA;
})(typeof window !== 'undefined' ? window : globalThis);
