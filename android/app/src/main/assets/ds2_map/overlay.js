(function () {
  "use strict";

  var requestedLanguage = new URLSearchParams(window.location.search).get("lang") || "zh-CN";
  var english = requestedLanguage.toLowerCase().indexOf("en") === 0;
  var locale = english ? window.DS2_EN : null;
  var ui = locale ? locale.ui : {};

  function tr(key, fallback) {
    return ui[key] || fallback;
  }

  function trDistance(templateKey, fallback, distance) {
    return tr(templateKey, fallback).replace("{distance}", String(distance));
  }

  var namesZh = [
    "安第尔之馆",
    "青之守护者竞技场",
    "辉石镇盖多勒 + 公爵私人房间",
    "血之兄弟竞技场",
    "远古暗穴",
    "法洛斯门径",
    "龙祭坛 + 龙之巢穴",
    "古龙记忆",
    "王城多兰古雷格 + 王之回廊 + 渴望王座",
    "巨人陨落之森",
    "圣人墓地",
    "流油谷 + 堆土塔",
    "海德巨火塔 + 青教圣堂",
    "狩猎森林 + 不死人刑场",
    "熔铁城 + 太阳钟楼",
    "如蜜",
    "巨人记忆（温格、奥杰、杰尔）",
    "密港",
    "虚影森林 + 冬之庙",
    "阿玛纳祭坛",
    "废渊 + 黑溪谷",
    "遗忘囚笼 + 罪人塔 + 月亮钟楼",
    "一线天森林",
    "不死灵庙",
    "圣壁之都萨尔瓦 + 龙之圣壁 + 龙之休息处 + 死者洞穴",
    "黑雾之塔 + 铁之回廊 + 旧铁王的回忆",
    "冰冻的埃斯·洛耶斯 + 大圣堂 + 远古混沌 + 壁外雪原",
    "国王的回忆"
  ];

  // Beginner-friendly Scholar of the First Sin progression. Several collision
  // files contain multiple connected areas, so one route entry can represent
  // more than one in-game location. Drangleic Castle is intentionally repeated
  // at the end because the same file also contains the Throne of Want.
  var recommendedRoute = [
    { source: 22, label: "01 · 一线天森林" },
    { source: 15, label: "02 · 如蜜" },
    { source: 9,  label: "03 · 巨人陨落之森" },
    { source: 12, label: "04 · 海德巨火塔 + 青教圣堂" },
    { source: 17, label: "05 · 密港" },
    { source: 21, label: "06 · 遗忘囚笼 + 月亮钟楼 + 罪人塔" },
    { source: 13, label: "07 · 狩猎森林 + 不死人刑场" },
    { source: 11, label: "08 · 流油谷 + 堆土塔" },
    { source: 10, label: "09 · 圣人墓地" },
    { source: 20, label: "10 · 废渊 + 黑溪谷" },
    { source: 18, label: "11 · 虚影森林（冬之庙稍后进入）" },
    { source: 5,  label: "12 · 法洛斯门径" },
    { source: 2,  label: "13 · 辉石镇盖多勒 + 公爵私人房间" },
    { source: 14, label: "14 · 熔铁城 + 太阳钟楼" },
    { source: 8,  label: "15 · 冬之庙 + 王城多兰古雷格 + 王之回廊" },
    { source: 19, label: "16 · 阿玛纳祭坛" },
    { source: 23, label: "17 · 不死灵庙" },
    { source: 0,  label: "18 · 安第尔之馆" },
    { source: 6,  label: "19 · 龙之巢穴 + 龙祭坛" },
    { source: 4,  label: "20 · 远古暗穴（可选）" },
    { source: 16, label: "21 · 巨人记忆（温格、奥杰、杰尔）" },
    { source: 7,  label: "22 · 古龙记忆（可选）" },
    { source: 27, label: "23 · 国王的回忆（可选）" },
    { source: 24, label: "24 · 深渊王之冠：圣壁之都萨尔瓦" },
    { source: 25, label: "25 · 铁之古王冠：黑雾之塔" },
    { source: 26, label: "26 · 白王王冠：冰冻的埃斯·洛耶斯" },
    { source: 8,  label: "27 · 渴望王座（最终区域）" },
    { source: 1,  label: "28 · 青之守护者竞技场（可选 PvP）" },
    { source: 3,  label: "29 · 血之兄弟竞技场（可选 PvP）" }
  ];

  // Key positions are centers of verified in-game coordinate ranges. Lines are
  // directional guides between landmarks, not turn-by-turn navigation paths.
  var explorationRoutes = {
    "0": {
      title: "安第尔之馆主线",
      points: [
        { name: "入口大门", p: [-249, -487, 58.5] },
        { name: "守护龙竞技场", p: [-249.5, -776, 80.5] },
        { name: "通往龙之巢穴的升降梯", p: [-250, -844.5, 82.5] }
      ], paths: [[0, 1, 2]]
    },
    "2": {
      title: "辉石镇主线",
      points: [
        { name: "礼拜堂前营地", p: [-140, -693, 137] },
        { name: "徘徊术士与信徒", p: [-45.5, -639.5, 116.5] },
        { name: "公爵的宠物芙雷雅", p: [-104.5, -565, 73] },
        { name: "始源篝火", p: [-71.5, -482, 70.5] }
      ], paths: [[0, 1, 2, 3]]
    },
    "4": {
      title: "远古暗穴终点",
      points: [{ name: "黑暗潜伏者", p: [282.5, -1018.5, 12.5] }], paths: []
    },
    "5": {
      title: "法洛斯门径",
      points: [
        { name: "盖鲁姆休息处篝火", p: [-215, -560, 97.5] },
        { name: "鼠王试炼竞技场", p: [-188.5, -520.5, 107.5] }
      ], paths: [[0, 1]]
    },
    "6": {
      title: "龙祭坛关键点",
      points: [
        { name: "古龙所在处", p: [-732.5, -863, 336.5] }
      ], paths: []
    },
    "9": {
      title: "巨人陨落之森主线",
      points: [
        { name: "主塔篝火", p: [-183, 80, 1.5] },
        { name: "最后的巨人", p: [-127.5, 99.5, -40] },
        { name: "咒缚者", p: [-197.5, 137.5, 10] },
        { name: "前往遗忘囚笼的鸟巢", p: [-148, 158, 12.5] }
      ], paths: [[0, 1, 2, 3]]
    },
    "10": {
      title: "圣人墓地终点",
      points: [{ name: "鼠王先锋竞技场", p: [19, -118, -30] }], paths: []
    },
    "11": {
      title: "流油谷与堆土塔主线",
      points: [
        { name: "贪婪恶魔", p: [544, -535, 53] },
        { name: "毒池篝火", p: [324.5, -477, 48.5] },
        { name: "毒妃米妲", p: [549.5, -562, 86] },
        { name: "通往熔铁城的升降梯", p: [590, -554, 90] }
      ], paths: [[0, 1, 2, 3]]
    },
    "12": {
      title: "海德巨火塔主线与支线",
      points: [
        { name: "海德废墟篝火", p: [278, 6.5, -5.5] },
        { name: "龙骑兵", p: [282.5, 7.5, -14.5] },
        { name: "林德的利西亚", p: [281.5, 14, -6] },
        { name: "猎龙者（青教圣堂支线）", p: [164.5, -164, 8] }
      ], paths: [[0, 1, 2], [0, 3]]
    },
    "13": {
      title: "狩猎森林主线与支线",
      points: [
        { name: "不死石牢附近篝火", p: [56, -172.5, 24.5] },
        { name: "桥之接近篝火", p: [41.5, -245.5, 28.5] },
        { name: "骷髅王", p: [246.5, -414, 38] },
        { name: "刑吏查略特（可选）", p: [-86.5, -251.5, 48] }
      ], paths: [[0, 1, 2], [1, 3]]
    },
    "14": {
      title: "熔铁城主线",
      points: [
        { name: "入口桥篝火", p: [593.5, -582, 165.5] },
        { name: "熔铁恶魔", p: [656, -718.5, 176.5] },
        { name: "熔铁恶魔后方通路", p: [649.5, -735, 184.5] },
        { name: "铁之古王", p: [720, -640, 166.5] },
        { name: "旧铁王王冠入口（可选）", p: [663, -671.5, 157.5] }
      ], paths: [[0, 1, 2, 3], [2, 4]]
    },
    "15": {
      title: "如蜜关键点",
      points: [{ name: "如蜜篝火", p: [-16.5, 10.5, 5.5] }], paths: []
    },
    "16": {
      title: "巨人记忆关键点（各记忆相互独立）",
      points: [
        { name: "温格记忆关键区域", p: [-201.5, 44, -29.5] },
        { name: "奥杰记忆出口", p: [-203, 122, -25] },
        { name: "巨人王", p: [-225, 143.5, -2] },
        { name: "巨人王附近怀念香木", p: [-177.5, 28, -21.5] }
      ], paths: []
    },
    "17": {
      title: "密港终点",
      points: [{ name: "四臂守卫竞技场", p: [525, 12, -71.5] }], paths: []
    },
    "18": {
      title: "虚影森林主线与支线",
      points: [
        { name: "歧路遗迹篝火", p: [-160, -329.5, 32.5] },
        { name: "虚影遗迹篝火", p: [-180.5, -428.5, 61.5] },
        { name: "蝎子纳吉卡", p: [-306, -452, 85.5] },
        { name: "远古暗穴入口（可选）", p: [-215, -454, 58] }
      ], paths: [[0, 1, 2], [1, 3]]
    },
    "19": {
      title: "阿玛纳祭坛主线",
      points: [
        { name: "歌唱恶魔", p: [-143, -1091, -32] },
        { name: "通往不死灵庙的门", p: [-87, -1036.5, -27.5] }
      ], paths: [[0, 1]]
    },
    "20": {
      title: "黑溪谷关键路线",
      points: [
        { name: "地下巨人", p: [-116, -218.5, -231.5] },
        { name: "腐败物", p: [-110.5, -262.5, -226.5] },
        { name: "远古暗穴入口（可选）", p: [-110.5, -194.5, -220.5] }
      ], paths: [[0, 1], [0, 2]]
    },
    "21": {
      title: "遗忘囚笼主线与支线",
      points: [
        { name: "麦道夫工场篝火", p: [601.5, -87.5, -0.5] },
        { name: "遗忘罪人守卫", p: [547.5, -157, 5.5] },
        { name: "守卫后方篝火", p: [549, -183, 7.5] },
        { name: "钟楼石像鬼（可选）", p: [511, -207, 13.5] },
        { name: "遗忘罪人", p: [535.5, -123, -77] },
        { name: "始源篝火", p: [484, -121.5, -80.5] }
      ], paths: [[0, 1, 2, 4, 5], [2, 3]]
    },
    "23": {
      title: "不死灵庙主线",
      points: [
        { name: "王盾韦施塔德", p: [-55.5, -995, -132] },
        { name: "汪德里克", p: [-16, -970, -137.5] },
        { name: "国王戒指", p: [-7.5, -965, -137.5] }
      ], paths: [[0, 1, 2]]
    },
    "castle": {
      title: "王城与王之回廊主线",
      points: [
        { name: "王门前篝火", p: [-371, -465.5, 72.5] },
        { name: "双龙骑兵", p: [-363, -481, 109] },
        { name: "镜之骑士", p: [-341.5, -655, 104] },
        { name: "通往阿玛纳的升降梯", p: [-342, -680, 106] },
        { name: "远古暗穴入口（可选）", p: [-324.5, -446, 65.5] }
      ], paths: [[0, 1, 2, 3], [0, 4]]
    },
    "throne": {
      title: "渴望王座最终路线",
      points: [
        { name: "王座守护者雾门", p: [-258, -700, -5.5] },
        { name: "渴望王座竞技场", p: [-249.5, -722, -5] }
      ], paths: [[0, 1]]
    }
  };

  // Full-collection sources. Exact pickups use verified coordinates; NPC,
  // covenant, boss-soul and regional sources reuse a verified nearby landmark
  // and are explicitly labelled as area markers instead of fabricated pickups.
  var importantItems = {
    "22": {
      title: "一线天森林全收集",
      items: [
        { name: "石之戒指", type: "稀有戒指", marker: "rare", note: "击杀教程区河马获得；暂无可靠三维拾取坐标" },
        { name: "侍女汤勺", type: "支线武器", marker: "rare", note: "击杀教程区两只河马后与米里贝斯交谈" }
      ]
    },
    "9": {
      title: "巨人陨落之森全收集",
      items: [
        { name: "强力灵魂箭", type: "奖杯法术", marker: "achievement", precision: "area", p: [-183, 80, 1.5], note: "区域来源提示；也可向卡利昂购买" },
        { name: "梅伦提亚、培特与凯尔支线奖励", type: "稀有装备", marker: "rare", precision: "area", p: [-127.5, 99.5, -40], note: "完成对话、召唤和宅邸钥匙相关收集" }
      ]
    },
    "12": {
      title: "海德与青教圣堂全收集",
      items: [
        { name: "利西亚：奖杯奇迹商店／抚慰阳光支线", type: "奇迹与支线", marker: "achievement", precision: "area", p: [281.5, 14, -6], note: "NPC 来源点；抚慰阳光需完成入侵支线" },
        { name: "塔格雷：决斗鞠躬／青之守护者奖励", type: "姿势与契约", marker: "achievement", precision: "area", p: [164.5, -164, 8], note: "青教圣堂区域来源" },
        { name: "远古狮子戒指", type: "稀有戒指", marker: "rare", precision: "area", p: [164.5, -164, 8], note: "击败远古猎龙者" }
      ]
    },
    "17": {
      title: "密港全收集",
      items: [
        { name: "火球／原力迸射", type: "奖杯法术", marker: "achievement", precision: "area", p: [525, 12, -71.5], note: "密港地面拾取区域提示，不代表 Boss 房内" },
        { name: "卡利昂法术与装备", type: "法术商店", marker: "achievement", precision: "area", p: [525, 12, -71.5], note: "智力达到要求后对话，之后迁往如蜜" }
      ]
    },
    "13": {
      title: "狩猎森林与不死人刑场全收集",
      items: [
        { name: "菲尔金：暗术商店与暗术套装", type: "奖杯暗术", marker: "achievement", precision: "area", p: [56, -172.5, 24.5], note: "INT/FTH 达到要求可取得套装与日暮之杖" },
        { name: "灵魂枪／引燃烈火", type: "奖杯法术", marker: "achievement", precision: "area", p: [41.5, -245.5, 28.5], note: "区域拾取来源" },
        { name: "握拳／血之兄弟法术来源", type: "姿势与契约", marker: "achievement", precision: "area", p: [-86.5, -251.5, 48], note: "克雷顿与提格·格伦相关；契约法术也可在 NG++ 购买" }
      ]
    },
    "11": {
      title: "流油谷与堆土塔全收集",
      items: [
        { name: "拟态／强力灵魂箭／雷枪", type: "奖杯法术", marker: "achievement", precision: "area", p: [324.5, -477, 48.5], note: "流油谷与堆土塔区域拾取" },
        { name: "赞美太阳／阳光之枪", type: "姿势与契约", marker: "achievement", precision: "area", p: [544, -535, 53], note: "太阳祭坛与太阳继承者等级 3 奖励" },
        { name: "五体投地", type: "全姿势", marker: "achievement", precision: "area", p: [590, -554, 90], note: "梯子商人吉里甘；之后可在如蜜补学" }
      ]
    },
    "10": {
      title: "圣人墓地全收集",
      items: [
        { name: "强力治疗／绝望低语", type: "奖杯法术", marker: "achievement", precision: "area", p: [19, -118, -30], note: "圣人墓地区域拾取" },
        { name: "圆盘铃／鼠王先锋魂兑换剧毒喷雾", type: "稀有武器与法术", marker: "rare", precision: "area", p: [19, -118, -30], note: "圆盘铃为跳跃拾取；王魂交给史垂德" }
      ]
    },
    "20": {
      title: "废渊与黑溪谷全收集",
      items: [
        { name: "被遗忘的钥匙", type: "关键收集", marker: "rare", sourceKind: "enemy-drop", precision: "exact", p: [-116, -218.5, -231.5], note: "击杀地下两只巨人后掉落" },
        { name: "黑雾／强力魔法武器／生命残渣", type: "奖杯法术", marker: "achievement", precision: "area", p: [-110.5, -194.5, -220.5], note: "废渊、黑溪谷及葛兰达尔区域来源" },
        { name: "旧死者灵魂 → 麻木", type: "NG+奖杯暗术", marker: "achievement", precision: "area", p: [-110.5, -262.5, -226.5], note: "NG+ 腐败物王魂，交给史垂德兑换" }
      ]
    },
    "2": {
      title: "辉石镇全收集",
      items: [
        { name: "营火探究者", type: "稀有消耗品", marker: "rare", precision: "exact", p: [-40.5, -645.5, 125.5] },
        { name: "强力火球／灵魂漩涡", type: "奖杯法术", marker: "achievement", precision: "area", p: [-45.5, -639.5, 116.5], note: "辉石镇区域拾取" },
        { name: "结晶灵魂枪", type: "NG+奖杯法术", marker: "achievement", precision: "area", p: [-104.5, -565, 73], note: "NG+ 芙蕾雅旧白龙魂，交给史垂德兑换" },
        { name: "欧尼菲克斯 Boss 魂兑换", type: "稀有武器", marker: "rare", precision: "area", p: [-71.5, -482, 70.5], note: "解救后在辉石镇工坊集中兑换唯一武器" }
      ]
    },
    "15": {
      title: "如蜜全收集枢纽",
      items: [
        { name: "龙爪（DLC 圣壁钥匙）", type: "DLC关键道具", marker: "dlc", precision: "exact", p: [-0.5, -40, -34.5], note: "通往圣壁之都的收集入口" },
        { name: "如蜜商店与迁居 NPC 全收集", type: "戒指／套装／法术", marker: "rare", precision: "area", p: [-16.5, 10.5, 5.5], note: "夏尔夸尔戒指、毛克林消费解锁套装及迁居 NPC 商店" },
        { name: "欢迎／喜悦等支线姿势", type: "全姿势", marker: "achievement", precision: "area", p: [-16.5, 10.5, 5.5], note: "索丹、班哈尔特等 NPC；注意完整对话和召唤条件" },
        { name: "灵魂漩涡／强烈雷光枪", type: "奖杯法术", marker: "achievement", precision: "area", p: [-0.5, -40, -34.5], note: "大坑隐藏门区域；需要被遗忘的钥匙" }
      ]
    },
    "16": {
      title: "巨人记忆全收集",
      items: [
        { name: "怀念香木", type: "关键道具", marker: "rare", precision: "exact", p: [-177.5, 28, -21.5] },
        { name: "巨人王魂 → 排斥", type: "奖杯暗术", marker: "achievement", precision: "area", p: [-225, 143.5, -2], note: "巨人王魂交给史垂德兑换" },
        { name: "喝彩／班哈尔特支线装备", type: "姿势与稀有装备", marker: "achievement", precision: "area", p: [-201.5, 44, -29.5], note: "与德拉蒙德交谈；完成班哈尔特召唤支线" }
      ]
    },
    "18": {
      title: "虚影森林全收集",
      items: [
        { name: "红泪石戒指", type: "稀有戒指", marker: "rare", precision: "exact", p: [-213, -351, 43] },
        { name: "追踪灵魂块", type: "奖杯法术", marker: "achievement", precision: "area", p: [-180.5, -428.5, 61.5], note: "区域拾取；也可向欧尼菲克斯购买" },
        { name: "斩首／热身", type: "全姿势", marker: "achievement", precision: "area", p: [-180.5, -428.5, 61.5], note: "温格头颅与蝎人塔克" },
        { name: "纳吉卡魂 → 灵魂倾泻", type: "奖杯法术", marker: "achievement", precision: "area", p: [-306, -452, 85.5], note: "Boss 魂交给史垂德兑换" },
        { name: "欧尼菲克斯解救点", type: "稀有武器商人", marker: "rare", precision: "area", p: [-215, -454, 58], note: "解救后迁往辉石镇工坊" }
      ]
    },
    "5": {
      title: "法洛斯门径全收集",
      items: [
        { name: "扭曲壁垒", type: "奖杯暗术", marker: "achievement", precision: "area", p: [-215, -560, 97.5], note: "区域拾取" },
        { name: "鼠王试炼魂 → 酸性喷雾", type: "奖杯咒术", marker: "achievement", precision: "area", p: [-188.5, -520.5, 107.5], note: "Boss 魂交给史垂德兑换" }
      ]
    },
    "14": {
      title: "熔铁城与太阳钟楼全收集",
      items: [
        { name: "混沌风暴／焚身火", type: "奖杯咒术", marker: "achievement", precision: "area", p: [649.5, -735, 184.5], note: "熔铁城区域拾取" },
        { name: "麦格赫拉德法术与稀有装备", type: "商店收集", marker: "rare", precision: "area", p: [593.5, -582, 165.5], note: "消费并多次交谈可取得贪婪金蛇戒指+1" },
        { name: "狂战士套装／狂战士刀", type: "稀有掉落", marker: "rare", sourceKind: "enemy-drop", precision: "area", p: [656, -718.5, 176.5], note: "太阳钟楼狂战士限定掉落；区域提示" },
        { name: "旧铁王王冠 DLC 全收集入口", type: "DLC法术与装备", marker: "dlc", precision: "exact", p: [663, -671.5, 157.5], note: "呐喊、火焰之舞、火蛇、回忆等在 DLC 地图内" }
      ]
    },
    "21": {
      title: "遗忘囚笼与钟楼全收集",
      items: [
        { name: "营火探究者", type: "稀有消耗品", marker: "rare", precision: "exact", p: [592, -116, 14.5] },
        { name: "史垂德：奖杯法术与 Boss 魂兑换", type: "法术／稀有武器", marker: "achievement", precision: "area", p: [547.5, -157, 5.5], note: "解石化后集中购买和兑换；区域来源提示" },
        { name: "隐形武器", type: "契约奖杯法术", marker: "achievement", precision: "area", p: [511, -207, 13.5], note: "钟卫契约等级 2 奖励" },
        { name: "旧魔女灵魂 → 火焰武器", type: "NG+奖杯咒术", marker: "achievement", precision: "area", p: [535.5, -123, -77], note: "NG+ 遗忘罪人王魂，交给史垂德兑换" }
      ]
    },
    "23": {
      title: "不死灵庙全收集",
      items: [
        { name: "国王戒指", type: "关键道具", marker: "rare", precision: "exact", p: [-7.5, -965, -137.5] },
        { name: "强烈雷光枪／温暖／饶命", type: "法术与姿势", marker: "achievement", precision: "area", p: [-55.5, -995, -132], note: "阿格达因商店、区域拾取及姿势" },
        { name: "汪德里克灵魂与王者套装", type: "稀有装备", marker: "rare", precision: "area", p: [-16, -970, -137.5], note: "击败汪德里克后前往阿玛纳隐藏区域取得" }
      ]
    },
    "0": {
      title: "安第尔之馆全收集",
      items: [
        { name: "灵魂喷泉", type: "奖杯法术", marker: "achievement", precision: "area", p: [-249, -487, 58.5], note: "安第尔之馆区域拾取" },
        { name: "纳瓦兰支线：魔力解放／禁忌太阳", type: "奖杯法术", marker: "achievement", precision: "area", p: [-249, -487, 58.5], note: "切勿误放机关；按支线要求取得两种法术" },
        { name: "守护龙魂与稀有龙系装备", type: "Boss魂／掉落", marker: "rare", sourceKind: "mixed-drop", precision: "area", p: [-249.5, -776, 80.5], note: "Boss 魂兑换与馆内敌人限定掉落" }
      ]
    },
    "6": {
      title: "龙之巢穴与龙祭坛全收集",
      items: [
        { name: "结晶魔法武器", type: "奖杯法术", marker: "achievement", precision: "area", p: [-732.5, -863, 336.5], note: "龙祭坛区域拾取" },
        { name: "灰雾核心／远古龙魂相关收集", type: "关键与稀有收集", marker: "rare", precision: "area", p: [-732.5, -863, 336.5], note: "与古龙交谈；远古龙魂位于古龙记忆" },
        { name: "黑龙武器与龙骑士套装", type: "稀有掉落", marker: "rare", sourceKind: "enemy-drop", precision: "area", p: [-732.5, -863, 336.5], note: "龙祭坛敌人限定掉落" }
      ]
    },
    "4": {
      title: "远古暗穴全收集",
      items: [
        { name: "黑暗朝圣者等级奖励", type: "奖杯暗术", marker: "achievement", precision: "area", p: [282.5, -1018.5, 12.5], note: "共鸣灵魂、强烈共鸣灵魂、高潮" },
        { name: "黑暗潜伏者魂 → 生命残渣", type: "奖杯暗术", marker: "achievement", precision: "area", p: [282.5, -1018.5, 12.5], note: "Boss 魂交给史垂德兑换" }
      ]
    },
    "castle": {
      title: "王城与王之回廊全收集",
      items: [
        { name: "凯萨的铃铛（Caitha's Chime）", type: "稀有圣铃", marker: "rare", precision: "exact", p: [-330, -535.5, 125.5] },
        { name: "灵魂大剑／灵魂枪／火焰风暴／强烈引燃", type: "奖杯法术", marker: "achievement", precision: "area", p: [-363, -481, 109], note: "王城区域拾取" },
        { name: "维拉格：这是我的／NG++ 三项奖杯法术", type: "姿势与法术", marker: "achievement", precision: "area", p: [-371, -465.5, 72.5], note: "NG++ 可购买神怒、丰饶阳光、巨大混沌火球" },
        { name: "冰冻之花：白王王冠 DLC 入口", type: "DLC全收集", marker: "dlc", precision: "area", p: [-341.5, -655, 104], note: "灵魂闪光、分裂雷枪、黑暗之舞等位于 DLC 地图" }
      ]
    },
    "19": {
      title: "阿玛纳祭坛全收集",
      items: [
        { name: "追踪结晶灵魂块／火焰风暴／阳光之剑", type: "奖杯法术", marker: "achievement", precision: "area", p: [-143, -1091, -32], note: "阿玛纳区域拾取" },
        { name: "阿玛纳之杖／歌者裙装", type: "稀有掉落", marker: "rare", sourceKind: "enemy-drop", precision: "area", p: [-143, -1091, -32], note: "区域敌人与歌唱恶魔限定掉落" },
        { name: "汪德里克灵魂与王者套装入口", type: "稀有装备", marker: "rare", precision: "area", p: [-87, -1036.5, -27.5], note: "击败汪德里克后开启隐藏门" }
      ]
    },
    "7": {
      title: "古龙记忆全收集",
      items: [
        { name: "远古龙魂", type: "唯一 Boss 魂", marker: "rare", note: "进入古龙记忆后取得；当前区域暂无可靠三维标点" }
      ]
    },
    "24": {
      title: "深渊王之冠 DLC 全收集",
      items: [
        { name: "污秽艾蕾娜灵魂 → 愤怒斧", type: "Boss魂武器", marker: "rare", precision: "area", p: [-21.1, -126.1, -71.62], note: "Boss 来源点；灵魂交给欧尼菲克斯兑换" },
        { name: "沉睡之龙辛灵魂 → 尤尔格之枪", type: "Boss魂武器", marker: "rare", precision: "area", p: [20.85, -238.43, -79.15], note: "Boss 来源点；灵魂交给欧尼菲克斯兑换" }
      ]
    },
    "25": {
      title: "旧铁王王冠 DLC 全收集",
      items: [
        { name: "烟之术士限定掉落：蓝色匕首／影之短刀", type: "稀有敌人掉落", marker: "rare", sourceKind: "enemy-drop", precision: "area", p: [420.84, -167.59, 71.75], note: "以大厅篝火附近烟之术士密集区作为来源标记" },
        { name: "烟之骑士灵魂 → 烟之剑／烟之特大剑", type: "Boss魂武器", marker: "rare", precision: "area", p: [407.5, -141.81, -60.78], note: "Boss 来源点；分别向史垂德和欧尼菲克斯兑换" },
        { name: "亚伦骑士长灵魂 → 熔铁刀", type: "Boss魂武器", marker: "rare", precision: "area", p: [715.48, -100.17, 52.61], note: "旧铁王的回忆 Boss 来源点；交给欧尼菲克斯兑换" },
        { name: "熔铁恶魔灵魂 → 老旧熔铁剑", type: "Boss魂武器", marker: "rare", precision: "area", p: [445.84, -243.02, -26.83], note: "铁之回廊 Boss 来源点；交给欧尼菲克斯兑换" },
        { name: "娜德拉灵魂碎片／呐喊", type: "关键收集与奖杯咒术", marker: "achievement", precision: "area", p: [407.5, -141.81, -60.78], note: "用熔铁之楔清除煤炭像并击败烟之骑士，集齐灵魂后向史垂德兑换呐喊" }
      ]
    },
    "26": {
      title: "白王王冠 DLC 全收集",
      items: [
        { name: "王宠艾娃灵魂 → 白之直剑", type: "Boss魂武器", marker: "rare", precision: "area", p: [-13.22, 6.82, -16.72], note: "Boss 来源点；交给欧尼菲克斯兑换" },
        { name: "白王灵魂 → 白王特大剑", type: "Boss魂武器", marker: "rare", precision: "area", p: [-54.68, 308.32, -283.82], note: "远古混沌 Boss 来源点；交给欧尼菲克斯兑换" },
        { name: "路德／萨伦灵魂 → 洛耶斯大剑／洛耶斯盾", type: "Boss魂武器", marker: "rare", precision: "area", p: [392.93, -393.32, -63.63], note: "壁外雪原 Boss 来源点；交给欧尼菲克斯兑换" },
        { name: "冰刺剑／侍从短剑／壁垒巨偶武器", type: "区域稀有掉落", marker: "rare", sourceKind: "enemy-drop", precision: "area", p: [-284.81, 27.16, -80.38], note: "冰原士兵、侍从与壁垒巨偶限定掉落；下层驻地为来源提示" },
        { name: "阿尔舒娜灵魂 → 洛耶斯", type: "支线武器", marker: "rare", precision: "area", p: [-53.62, 194.34, 17.27], note: "向阿尔舒娜交付 50 个洛耶斯灵魂后取得她的灵魂，再向欧尼菲克斯兑换" }
      ]
    },
    "27": {
      title: "国王的回忆收集",
      items: [
        { name: "汎克拉德的祝福", type: "三王冠最终奖励", marker: "dlc", precision: "exact", p: [187.25, 148.95, 19.55], note: "集齐三顶 DLC 王冠与国王王冠后，在回忆中与汎克拉德交谈" }
      ]
    },
    "throne": {
      title: "渴望王座收尾提醒",
      items: [
        { name: "最终 Boss 魂兑换与 NG+ 前查漏", type: "全收集提醒", marker: "rare", precision: "area", p: [-249.5, -722, -5], note: "进入下一周目前先完成 NPC、契约、Boss 魂和 DLC 查漏" }
      ]
    }
  };

  // Stable, language-independent identities for the original area-source
  // list. Only concrete equipment/spell/key targets are auto-trackable;
  // general shop/quest reminders and stackable consumables stay reminders.
  // Multiple groups mean ALL named rewards, with aliases allowed per group.
  var importantOwnershipTargets = {
    "22": { 0: [[40230000]], 1: [[2500000]] },
    "9": { 0: [[31020000]] },
    "12": { 2: [[40295000]] },
    "17": { 0: [[33010000], [32120000]] },
    "13": { 1: [[31090000], [33150000]] },
    "11": { 0: [[31280000], [31020000], [32140000]] },
    "10": { 0: [[32040000], [34070000]], 1: [[4110000], [33120000]] },
    "20": { 0: [[50820000]], 1: [[34030000], [31190000], [35010000]], 2: [[34100000]] },
    "2": { 1: [[33030000], [31150000]], 2: [[31100000]] },
    "15": { 0: [[52000000]], 3: [[31150000], [32150000]] },
    "16": { 1: [[34080000]] },
    "18": { 0: [[40260000]], 1: [[31070000]], 3: [[31130000]] },
    "5": { 0: [[34090000]], 1: [[33130000]] },
    "14": { 0: [[33070000], [33210000]] },
    "21": { 2: [[31250000]], 3: [[33170000]] },
    "23": { 0: [[40510000]] },
    "0": { 0: [[31170000]] },
    "6": { 0: [[31200000]] },
    "castle": { 0: [[4090000]], 1: [[31140000], [31090000], [33050000], [33090000]], 3: [[52200000]] },
    "19": { 0: [[31080000], [33050000], [32260000]] },
    "24": { 0: [[3370000]], 1: [[2855000]] },
    "25": { 0: [[1140000], [1150000]], 1: [[1290000], [5250000]], 2: [[1790000]], 3: [[5225000]], 4: [[33320000]] },
    "26": { 0: [[1390000]], 1: [[5255000]], 2: [[1995000], [11290000]], 4: [[1630000]] }
  };
  Object.keys(importantItems).forEach(function (mapKey) {
    importantItems[mapKey].items.forEach(function (entry, index) {
      entry.id = "important:" + mapKey + ":" + index;
      entry.itemIdGroups = (importantOwnershipTargets[mapKey] || {})[index] || null;
    });
  });

  recommendedRoute[14].routeKey = "castle";
  recommendedRoute[26].routeKey = "throne";

  if (!locale) {
    namesZh.forEach(function (name, index) {
      if (Config.ds2[index]) Config.ds2[index].name = name;
    });
  }

  if (locale) {
    locale.mapNames.forEach(function (name, index) {
      if (Config.ds2[index]) Config.ds2[index].name = name;
    });
    locale.routeLabels.forEach(function (label, index) {
      if (recommendedRoute[index]) recommendedRoute[index].label = label;
    });
    Object.keys(locale.routes).forEach(function (key) {
      var translated = locale.routes[key];
      var route = explorationRoutes[key];
      if (!route) return;
      route.title = translated.title;
      translated.points.forEach(function (name, index) {
        if (route.points[index]) route.points[index].name = name;
      });
    });
    Object.keys(locale.items).forEach(function (key) {
      var translated = locale.items[key];
      var definition = importantItems[key];
      if (!definition) return;
      definition.title = translated.title;
      translated.items.forEach(function (values, index) {
        var entry = definition.items[index];
        if (!entry) return;
        entry.name = values[0];
        entry.type = values[1];
        if (values[2]) entry.note = values[2];
        else delete entry.note;
      });
    });
  }

  // Map IDs read from the game let us select the correct collision map even
  // when two disconnected areas happen to use overlapping world coordinates.
  var mapIdToRouteIndex = {
    "167903232": 0,  // Things Betwixt
    "168034304": 1,  // Majula
    "168427520": 2,  // Forest of Fallen Giants
    "169803776": 3,  // Heide's Tower of Flame
    "168951808": 4,  // No-man's Wharf
    "168820736": 5,  // Lost Bastille / Sinner's Rise / Belfry Luna
    "169279488": 6,  // Huntsman's Copse / Undead Purgatory
    "168886272": 7,  // Harvest Valley / Earthen Peak
    "170000384": 8,  // Grave of Saints
    "169410560": 9,  // Gutter / Black Gulch
    "169672704": 10, // Shaded Woods approach
    "169869312": 10, // Shaded Woods / Shrine of Winter
    "169934848": 11, // Doors of Pharros
    "168689664": 12, // Brightstone Cove Tseldora
    "169017344": 13, // Iron Keep / Belfry Sol
    "336920576": 14, // Drangleic Castle / Throne of Want
    "336265216": 15, // Shrine of Amana
    "337117184": 16, // Undead Crypt
    "168755200": 17, // Aldia's Keep
    "169541632": 18, // Dragon Aerie / Dragon Shrine
    "671285248": 19, // Dark Chasm of Old
    "336199680": 20, // Giant memories
    "841351168": 22, // Memory of the King
    "841154560": 23, // Crown of the Sunken King
    "841220096": 24, // Crown of the Old Iron King
    "841285632": 25  // Crown of the Ivory King
  };

  var viewport = document.getElementById("viewport");
  var status = document.getElementById("status");
  var mapSelect = document.getElementById("mapSelect");
  var edgeButton = document.getElementById("edgeButton");
  var routeButton = document.getElementById("routeButton");
  var itemButton = document.getElementById("itemButton");
  var bonfireButton = document.getElementById("bonfireButton");
  var weaponButton = document.getElementById("weaponButton");
  var ringButton = document.getElementById("ringButton");
  var spellButton = document.getElementById("spellButton");
  var npcButton = document.getElementById("npcButton");
  var secretButton = document.getElementById("secretButton");
  var pinsButton = document.getElementById("pinsButton");
  var clearMapPinsButton = document.getElementById("clearMapPinsButton");
  var longPressRing = document.getElementById("longPressRing");
  var pinCreateMenu = document.getElementById("pinCreateMenu");
  var pinInfoCard = document.getElementById("pinInfoCard");
  var pinInfoTitle = document.getElementById("pinInfoTitle");
  var pinCenterBtn = document.getElementById("pinCenterBtn");
  var pinDeleteBtn = document.getElementById("pinDeleteBtn");
  var markerInfoCard = document.getElementById("markerInfoCard");
  var markerInfoBadge = document.getElementById("markerInfoBadge");
  var markerInfoTitle = document.getElementById("markerInfoTitle");
  var markerInfoMeta = document.getElementById("markerInfoMeta");
  var markerInfoHint = document.getElementById("markerInfoHint");
  var markerCenterBtn = document.getElementById("markerCenterBtn");
  var markerToggleDoneBtn = document.getElementById("markerToggleDoneBtn");
  var followButton = document.getElementById("followButton");
  var viewButton = document.getElementById("viewButton");
  var interiorButton = document.getElementById("interiorButton");
  var viewPresetButton = document.getElementById("viewPresetButton");
  var centerButton = document.getElementById("centerButton");
  var markerDrawerButton = document.getElementById("markerDrawerButton");
  var markerDrawer = document.getElementById("markerDrawer");
  var regionNameEl = document.getElementById("regionName");
  var trackingDotEl = document.getElementById("trackingDot");
  var bloodstainBadge = document.getElementById("bloodstainBadge");
  var bloodstainText = document.getElementById("bloodstainText");
  var bloodstainClear = document.getElementById("bloodstainClear");
  var routePanel = document.getElementById("routePanel");
  var itemPanel = document.getElementById("itemPanel");
  var playerStatus = document.getElementById("playerStatus");
  var gamepadStatus = document.getElementById("gamepadStatus");

  var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(1);
  renderer.setClearColor(0x000000, 0);
  viewport.appendChild(renderer.domElement);

  var scene = new THREE.Scene();
  var ORTHO_TAN_HALF_FOV = Math.tan(52 * Math.PI / 360);
  var perspCamera = new THREE.PerspectiveCamera(52, 1, 0.1, 100000);
  var orthoCamera = new THREE.OrthographicCamera(-50, 50, 50, -50, 1, 20000);
  var mapMode2D = localStorage.getItem("ds2-pocket-map-mode") !== "3d";
  var camera = mapMode2D ? orthoCamera : perspCamera;
  var material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: true,
    derivatives: true,
    lights: true,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.lights,
      BigShader.uniforms
    ]),
    vertexShader: BigShader.vertexShader,
    fragmentShader: BigShader.fragmentShader
  });
  material.uniforms.is2D.value = mapMode2D ? 1 : 0;
  material.uniforms.edgeHighlight.value = 0;
  material.uniforms.edgeAttenuation.value = 1;
  material.uniforms.wrapAround.value = 1;
  material.uniforms.edgeColor.value = new THREE.Color(0x14100c);

  var creaseMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: THREE.UniformsUtils.clone(BigShader.creaseEdge.uniforms),
    vertexShader: BigShader.creaseEdge.vertexShader,
    fragmentShader: BigShader.creaseEdge.fragmentShader
  });
  creaseMaterial.uniforms.is2D.value = mapMode2D ? 1 : 0;

  scene.add(new THREE.AmbientLight(0x302c26));
  var light = new THREE.DirectionalLight(0xfff8ec, 0.92);
  light.position.set(1.2, 2.8, 1.8);
  scene.add(light);

  var meshes = [];
  var creaseLines = null;
  var routeGroup = null;
  var routeSegments = [];
  var routeGuideLine = null;
  var routeGuideStatus = null;
  var routePointRows = [];
  var navigationGraph = null;
  var itemGroup = null;
  var keyItemGroup = null;
  var bonfireGroup = null;
  var weaponGroup = null;
  var ringGroup = null;
  var spellGroup = null;
  var npcGroup = null;
  var secretGroup = null;
  var bloodstainGroup = null;
  var bloodstainSprite = null;
  var bloodstainStorageKey = "ds2-pocket-bloodstain-v1";
  var bloodstainData = loadBloodstainState();
  var userPinGroup = null;
  var userPinSprites = [];
  var interactiveMarkerSprites = [];
  var routeMarkerSprites = [];
  var markerTextureCache = Object.create(null);
  var userPinTextureCache = Object.create(null);
  var userPinsStorageKey = "ds2-pocket-user-pins-v1";
  var pinsVisible = localStorage.getItem("ds2-pocket-pins-visible") !== "false";
  var userPins = [];
  var pendingPinDraft = null;
  var activeInfoPinId = null;
  var activeInfoMarker = null;
  var clearPinsConfirmTimer = null;
  var pinRaycaster = new THREE.Raycaster();
  var pinPointerNdc = new THREE.Vector2();
  var pinTypeMeta = {
    branch:  { label: "香木", symbol: "木", color: "#52c48c" },
    pharros: { label: "法洛斯", symbol: "机", color: "#cf8c46" },
    lock:    { label: "锁门", symbol: "锁", color: "#dfc062" },
    memo:    { label: "备忘", symbol: "钉", color: "#e2744a" }
  };
  var routeSourceToDefaultMapId = {};
  Object.keys(mapIdToRouteIndex).forEach(function (mid) {
    var rIdx = mapIdToRouteIndex[mid];
    var rEntry = recommendedRoute[rIdx];
    if (rEntry && routeSourceToDefaultMapId[rEntry.source] == null) {
      routeSourceToDefaultMapId[rEntry.source] = Number(mid);
    }
  });
  var npcProgressStorageKey = "ds2-pocket-npc-progress-v1";
  var npcProgress = loadNpcProgress();
  var collectibleRouteGroup = null;
  var collectibleRouteTarget = null;
  var collectibleRoutePath = [];
  var collectibleRouteStart = null;
  var collectibleRows = [];
  var collectibleStateStorageKey = "ds2-overlay-collected-v1";
  var autoCollectibleStateStorageKey = "ds2-overlay-auto-collected-v1";
  var manualIncompleteStorageKey = "ds2-overlay-auto-ignore-v1";
  var completedCollectibles = loadCollectibleState(collectibleStateStorageKey);
  var autoCompletedCollectibles = loadCollectibleState(autoCollectibleStateStorageKey);
  var manualIncompleteCollectibles = loadCollectibleState(manualIncompleteStorageKey);
  var autoProgressAvailable = false;
  var autoProgressItemCount = 0;
  var autoProgressBonfireCount = 0;
  var acquiredItemIdsStorageKey = "ds2-overlay-acquired-item-ids-v1";
  var acquiredItemIds = loadCollectibleState(acquiredItemIdsStorageKey);
  restoreObservedItemHistory();
  var lastCollectibleDistanceUpdate = 0;
  var playerGroup = null;
  var playerMarker = null;
  var playerDirectionMarker = null;
  var playerMarkerBaseSize = 8;
  var playerHeading = null;
  var headingProjectionStart = new THREE.Vector3();
  var headingProjectionEnd = new THREE.Vector3();
  var gameCameraHeading = null;
  var followGameView = false;
  var gameViewInitialized = false;
  var cameraRaycaster = new THREE.Raycaster();
  var cameraRayDirection = new THREE.Vector3();
  var cameraCandidatePosition = new THREE.Vector3();
  var cameraResolvedPosition = new THREE.Vector3();
  var cameraViewDirection = new THREE.Vector3();
  var cameraDesiredScreenUp = new THREE.Vector3();
  var cameraHeadingForward = new THREE.Vector3();
  var cameraAvoidanceIndex = 0;
  var cameraAvoidanceDistance = null;
  var cameraAvoidanceActive = false;
  var cameraLineOfSightClear = true;
  var cameraLastOcclusionCheck = 0;
  var cameraThetaAtOcclusionCheck = null;
  var PHI_TOPDOWN = 0.48;
  var PHI_OBLIQUE = 1.05;
  var cameraActualTheta = -0.75;
  var cameraActualPhi = PHI_OBLIQUE;
  var indoorCutEnabled = localStorage.getItem("ds2-pocket-indoor-cut") !== "false";
  var indoorCutActive = false;
  var indoorCutEvidence = 0;
  var indoorLastCheck = 0;
  var indoorCeilingDistance = null;
  var indoorCutClearance = 3.0;
  var indoorCutHeight = 100000;
  var indoorCutRadius = 12.0;
  var indoorRaycaster = new THREE.Raycaster();
  var indoorRayOrigin = new THREE.Vector3();
  var indoorRayDirection = new THREE.Vector3(0, 1, 0);
  var indoorRayOffsets = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(-1, 0, 0),
    new THREE.Vector3(0, 0, 1),
    new THREE.Vector3(0, 0, -1)
  ];
  var routeVisible = localStorage.getItem("ds2-pocket-route-visible") === "true";
  var itemVisible = localStorage.getItem("ds2-pocket-item-visible") === "true";
  var bonfireVisible = localStorage.getItem("ds2-pocket-bonfire-visible") !== "false";
  var weaponVisible = localStorage.getItem("ds2-pocket-weapon-visible") === "true";
  var ringVisible = localStorage.getItem("ds2-pocket-ring-visible") === "true";
  var spellVisible = localStorage.getItem("ds2-pocket-spell-visible") === "true";
  var npcVisible = localStorage.getItem("ds2-pocket-npc-visible") === "true";
  var secretVisible = localStorage.getItem("ds2-pocket-secret-visible") !== "false";
  var followPlayer = localStorage.getItem("ds2-pocket-follow-player") !== "false";
  var lastPlayerMessage = null;
  var lastPlayerMapPosition = null;
  var playerOnCurrentMap = false;
  var followRadiusInitialized = false;
  var currentRouteIndex = 0;
  var loadToken = 0;
  var bounds = new THREE.Box3();
  var target = new THREE.Vector3();
  var radius = 100;
  var theta = -0.75;
  var phi = PHI_OBLIQUE;
  var dragMode = 0;
  var lastX = 0;
  var lastY = 0;
  var gamepadMode = false;
  var hostWindowExpanded = false;
  var compactRadiusBeforeExpansion = null;
  var compactMapFramedBeforeExpansion = false;
  var expandedRangeScale = 1.75;
  var mapViewFramed = false;
  var mapOverviewRadius = 100;
  var mapFraming = null;

  // On-demand WebGL rendering scheduler (zero idle GPU usage, ~22 fps cap while active)
  var renderPaused = false;
  var needsRender = false;
  var renderScheduled = false;
  var renderTimerId = null;
  var lastRenderTime = 0;
  var MIN_FRAME_MS = 44;
  var cameraAnim = null;
  var navigationBuilt = false;

  function requestRender() {
    needsRender = true;
    if (renderPaused || renderScheduled) return;
    renderScheduled = true;
    var now = typeof performance !== "undefined" ? performance.now() : Date.now();
    var elapsed = now - lastRenderTime;
    if (elapsed >= MIN_FRAME_MS) {
      requestAnimationFrame(performRender);
    } else {
      renderTimerId = setTimeout(function () {
        renderTimerId = null;
        if (!renderPaused) {
          requestAnimationFrame(performRender);
        } else {
          renderScheduled = false;
        }
      }, Math.max(4, MIN_FRAME_MS - elapsed));
    }
  }

  function performRender() {
    renderScheduled = false;
    if (renderPaused) return;
    var now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (cameraAnim) {
      var rawT = Math.min(1, (now - cameraAnim.startTime) / cameraAnim.duration);
      var ease = 1 - Math.pow(1 - rawT, 3);
      if (cameraAnim.endPhi != null) {
        phi = cameraAnim.startPhi + (cameraAnim.endPhi - cameraAnim.startPhi) * ease;
      }
      if (cameraAnim.endRadius != null) {
        radius = cameraAnim.startRadius + (cameraAnim.endRadius - cameraAnim.startRadius) * ease;
        updateActiveProjection();
      }
      if (cameraAnim.endTarget) {
        target.lerpVectors(cameraAnim.startTarget, cameraAnim.endTarget, ease);
      }
      updateCamera(false);
      if (rawT >= 1) {
        cameraAnim = null;
      }
    }
    if (playerMarker && playerGroup && playerGroup.visible) {
      updatePlayerMarkerScale();
      updatePlayerMarkerRotation();
    }
    if (bloodstainSprite && bloodstainGroup && bloodstainGroup.visible) {
      updateBloodstainMarkerScale();
    }
    if (userPinGroup && userPinGroup.visible && userPinSprites.length) {
      updateUserPinMarkerScales();
    }
    updateAllMarkerScales();
    renderer.render(scene, camera);
    lastRenderTime = typeof performance !== "undefined" ? performance.now() : Date.now();
    needsRender = false;
    if (cameraAnim) {
      requestRender();
    }
  }

  function setRenderPaused(paused) {
    renderPaused = !!paused;
    if (renderPaused) {
      if (renderTimerId != null) {
        clearTimeout(renderTimerId);
        renderTimerId = null;
        renderScheduled = false;
      }
      return;
    }
    if (needsRender || cameraAnim || meshes.length) {
      requestRender();
    }
  }

  function animateCameraTo(opts) {
    var now = typeof performance !== "undefined" ? performance.now() : Date.now();
    cameraAnim = {
      startTime: now,
      duration: opts.duration || 240,
      startPhi: phi,
      endPhi: opts.phi != null ? opts.phi : null,
      startRadius: radius,
      endRadius: opts.radius != null ? opts.radius : null,
      startTarget: opts.target ? target.clone() : null,
      endTarget: opts.target ? opts.target.clone() : null
    };
    requestRender();
  }

  function cleanRegionName(label) {
    return String(label || "").replace(/^\d+\s*·\s*/, "").trim();
  }

  function updateRegionBadge(label, state) {
    if (regionNameEl && label) {
      regionNameEl.textContent = cleanRegionName(label);
    }
    if (trackingDotEl && state) {
      trackingDotEl.className = "dot " + state;
    }
  }

  function notifyAndroid(method, arg) {
    try {
      if (window.AndroidMapHost && typeof window.AndroidMapHost[method] === "function") {
        if (arg !== undefined) window.AndroidMapHost[method](arg);
        else window.AndroidMapHost[method]();
      }
    } catch (_) {}
  }

  function postHost(action, details) {
    if (window.chrome && window.chrome.webview) {
      var message = details || {};
      message.action = action;
      window.chrome.webview.postMessage(message);
    }
  }

  function setStatus(text) {
    if (status) status.textContent = text;
  }

  function updateActiveProjection() {
    var width = Math.max(1, viewport.clientWidth);
    var height = Math.max(1, viewport.clientHeight);
    var aspect = width / height;
    if (mapMode2D) {
      var halfH = Math.max(4, radius * ORTHO_TAN_HALF_FOV);
      orthoCamera.left = -halfH * aspect;
      orthoCamera.right = halfH * aspect;
      orthoCamera.top = halfH;
      orthoCamera.bottom = -halfH;
      var topPad = bounds.empty() ? 1000 : Math.max(600, (bounds.max.y - target.y) + 400);
      var botPad = bounds.empty() ? 2000 : Math.max(1200, (target.y - bounds.min.y) + 800);
      orthoCamera.near = 1;
      orthoCamera.far = topPad + botPad;
      orthoCamera.updateProjectionMatrix();
    } else {
      perspCamera.aspect = aspect;
      perspCamera.near = Math.max(radius / 2000, 0.1);
      perspCamera.far = Math.max(radius * 30, 10000);
      perspCamera.updateProjectionMatrix();
    }
  }

  function effectiveCameraDistance(worldPos) {
    if (mapMode2D) return Math.max(12, radius);
    var d = perspCamera.position.distanceTo(worldPos);
    return (Number.isFinite(d) && d >= 1) ? d : Math.max(12, radius);
  }

  // Smart screen-space-targeted zoom curve:
  // - Gently converges smaller when zoomed far out to avoid marker overlap
  // - Caps cleanly when zoomed close in so icons never bloat into pancakes
  function computeMarkerWorldScale(worldPos, targetPx, isCompleted) {
    var vh = Math.max(240, viewport.clientHeight || window.innerHeight || 624);
    var camDist = effectiveCameraDistance(worldPos);
    var worldPerPx = (2 * camDist * ORTHO_TAN_HALF_FOV) / vh;
    var zoomFactor = Math.pow(55 / Math.max(12, camDist), 0.22);
    zoomFactor = Math.max(0.68, Math.min(1.12, zoomFactor));
    var fsBoost = document.body.classList.contains("fullscreen") ? 1.10 : 1.0;
    var completedFactor = isCompleted ? 0.84 : 1.0;
    return Math.max(0.45, worldPerPx * targetPx * zoomFactor * fsBoost * completedFactor);
  }

  function updateAllMarkerScales() {
    var i, sp, sz;
    for (i = 0; i < interactiveMarkerSprites.length; i++) {
      sp = interactiveMarkerSprites[i];
      if (!sp || (sp.parent && !sp.parent.visible)) continue;
      sz = computeMarkerWorldScale(sp.position, sp.userData.targetPx || 24, !!sp.userData.collectibleCompleted);
      sp.scale.set(sz, sz, 1);
    }
    if (routeGroup && routeGroup.visible && routeMarkerSprites.length) {
      for (i = 0; i < routeMarkerSprites.length; i++) {
        sp = routeMarkerSprites[i];
        if (!sp) continue;
        sz = computeMarkerWorldScale(sp.position, sp.userData.targetPx || 28, false);
        sp.scale.set(sz, sz, 1);
      }
    }
  }

  function resize() {
    var width = Math.max(1, viewport.clientWidth);
    var height = Math.max(1, viewport.clientHeight);
    renderer.setSize(width, height);
    updateActiveProjection();
    if (mapViewFramed && meshes.length) fitCurrentMap();
    requestRender();
  }

  function updateCollectionLayout() {
    var visible = itemPanel.childElementCount > 0 && itemPanel.style.display !== "none" &&
      !document.body.classList.contains("host-locked");
    document.body.classList.toggle("has-item-sidebar", hostWindowExpanded && visible);
    resize();
  }

  function normalizeRadians(value) {
    var twoPi = Math.PI * 2;
    return ((value + Math.PI) % twoPi + twoPi) % twoPi - Math.PI;
  }

  function shortestAngleDelta(from, to) {
    return normalizeRadians(to - from);
  }

  function applyIndoorCutUniforms() {
    var active = mapMode2D
      ? !!(indoorCutEnabled && playerOnCurrentMap && lastPlayerMapPosition)
      : !!(indoorCutEnabled && indoorCutActive && lastPlayerMapPosition);
    var cutX = lastPlayerMapPosition ? lastPlayerMapPosition.x : 0;
    var cutZ = lastPlayerMapPosition ? lastPlayerMapPosition.z : 0;
    var cutH = mapMode2D
      ? (lastPlayerMapPosition ? lastPlayerMapPosition.y + 2.6 : 100000)
      : indoorCutHeight;
    var cutR = mapMode2D ? 100000.0 : Math.max(10.0, Math.min(14.0, indoorCutRadius || 12.0));
    var hasPY = (playerOnCurrentMap && lastPlayerMapPosition) ? 1 : 0;
    var py = lastPlayerMapPosition ? lastPlayerMapPosition.y : 0;
    material.uniforms.is2D.value = mapMode2D ? 1 : 0;
    material.uniforms.indoorCut.value = active ? 1 : 0;
    material.uniforms.indoorCutHeight.value = cutH;
    material.uniforms.indoorCutCenter.value.set(cutX, cutZ);
    material.uniforms.indoorCutRadius.value = cutR;
    material.uniforms.hasPlayerY.value = hasPY;
    material.uniforms.playerY.value = py;
    if (creaseMaterial) {
      creaseMaterial.uniforms.is2D.value = mapMode2D ? 1 : 0;
      creaseMaterial.uniforms.indoorCut.value = active ? 1 : 0;
      creaseMaterial.uniforms.indoorCutHeight.value = cutH;
      creaseMaterial.uniforms.indoorCutCenter.value.set(cutX, cutZ);
      creaseMaterial.uniforms.indoorCutRadius.value = cutR;
      creaseMaterial.uniforms.hasPlayerY.value = hasPY;
      creaseMaterial.uniforms.playerY.value = py;
    }
    interiorButton.classList.toggle("active", indoorCutEnabled);
    interiorButton.classList.toggle("cutting", active);
    updateIndoorMarkerVisibility();
    requestRender();
  }

  function indoorFloorOpacity(height) {
    if (!indoorCutActive || !lastPlayerMapPosition || !Number.isFinite(height)) return 1;
    var difference = Math.abs(height - lastPlayerMapPosition.y);
    if (difference <= 6) return 1;
    if (difference >= 15) return 0.14;
    return 1 - (difference - 6) / 9 * 0.86;
  }

  function stackedFloorOpacity(object) {
    if (!lastPlayerMapPosition || !object || !object.userData ||
        !Number.isFinite(object.userData.mapHeight) ||
        !Number.isFinite(object.userData.mapX) || !Number.isFinite(object.userData.mapZ)) return 1;
    var horizontal = Math.hypot(
      object.userData.mapX - lastPlayerMapPosition.x,
      object.userData.mapZ - lastPlayerMapPosition.z
    );
    var vertical = Math.abs(object.userData.mapHeight - lastPlayerMapPosition.y);
    if (horizontal > 35 || vertical <= 5) return 1;
    if (vertical >= 10) return 0.18;
    return 1 - (vertical - 5) / 5 * 0.82;
  }

  function updateIndoorMarkerVisibility() {
    [routeGroup, collectibleRouteGroup, itemGroup, keyItemGroup, bonfireGroup, weaponGroup, ringGroup, spellGroup, npcGroup, secretGroup, userPinGroup].forEach(function (group) {
      if (!group) return;
      group.traverse(function (object) {
        if (!object.userData || !object.userData.floorAware || !object.material) return;
        var completedFactor = object.userData.collectibleCompleted ? 0.42 : 1;
        var floorAlpha = Math.min(
          indoorFloorOpacity(object.userData.mapHeight),
          stackedFloorOpacity(object)
        );
        if (object.userData.isUserPin) {
          floorAlpha = Math.max(0.36, floorAlpha);
        }
        object.material.opacity = floorAlpha * completedFactor;
        if (!object.userData.isUserPin && !object.userData.targetPx && Number.isFinite(object.userData.baseSize)) {
          var scale = object.userData.baseSize * (indoorCutActive ? 0.66 : 1) *
            (object.userData.collectibleCompleted ? 0.82 : 1);
          object.scale.set(scale, scale, 1);
        }
      });
    });
  }

  function floorAwarenessDiagnostics() {
    var markers = 0;
    var fadedMarkers = 0;
    [routeGroup, collectibleRouteGroup, itemGroup, keyItemGroup, bonfireGroup, weaponGroup, ringGroup, spellGroup, npcGroup, secretGroup].forEach(function (group) {
      if (!group) return;
      group.traverse(function (object) {
        if (!object.userData || !object.userData.floorAware || !object.material) return;
        markers += 1;
        if (Number(object.material.opacity) < 0.5) fadedMarkers += 1;
      });
    });
    return {
      markers: markers,
      fadedMarkers: fadedMarkers,
      otherFloorRows: document.querySelectorAll(".collectible-row.other-floor").length,
      higherFloorRows: document.querySelectorAll(".collectible-row.higher-floor").length,
      lowerFloorRows: document.querySelectorAll(".collectible-row.lower-floor").length
    };
  }

  function routeSegmentFloorOpacity(segment) {
    if (!indoorCutActive || !lastPlayerMapPosition || !segment || !segment.points) return 1;
    var closestHeightDifference = Infinity;
    for (var index = 0; index < segment.points.length; index++) {
      closestHeightDifference = Math.min(
        closestHeightDifference,
        Math.abs(segment.points[index].y - lastPlayerMapPosition.y)
      );
    }
    return indoorFloorOpacity(lastPlayerMapPosition.y + closestHeightDifference);
  }

  function resetIndoorCut() {
    indoorCutActive = false;
    indoorCutEvidence = 0;
    indoorLastCheck = 0;
    indoorCeilingDistance = null;
    indoorCutClearance = 3.0;
    indoorCutHeight = 100000;
    indoorCutRadius = 12.0;
    applyIndoorCutUniforms();
  }

  function pointIsCutAway(point) {
    if (!indoorCutEnabled || !playerOnCurrentMap || !lastPlayerMapPosition || !point) return false;
    if (mapMode2D) {
      return point.y > lastPlayerMapPosition.y + 2.8;
    }
    if (!indoorCutActive) return false;
    var dx = point.x - lastPlayerMapPosition.x;
    var dz = point.z - lastPlayerMapPosition.z;
    return point.y > indoorCutHeight && dx * dx + dz * dz < indoorCutRadius * indoorCutRadius;
  }

  function desiredFollowRadius() {
    var baseRadius;
    if (bounds.empty()) {
      baseRadius = indoorCutActive ? 41 : 50;
      return baseRadius * (hostWindowExpanded ? expandedRangeScale : 1);
    }
    var mapSize = bounds.size(new THREE.Vector3());
    var largestDimension = Math.max(mapSize.x, mapSize.y, mapSize.z);
    baseRadius = indoorCutActive
      ? Math.max(41, Math.min(180, largestDimension * 0.162))
      : Math.max(50, Math.min(252, largestDimension * 0.216));
    return baseRadius * (hostWindowExpanded ? expandedRangeScale : 1);
  }

  function updateHostWindowMode(message) {
    var expanded = !!message.expanded;
    if (expanded === hostWindowExpanded) return;

    if (expanded) {
      compactRadiusBeforeExpansion = radius;
      compactMapFramedBeforeExpansion = mapViewFramed;
    }
    hostWindowExpanded = expanded;
    document.body.classList.toggle("host-expanded", hostWindowExpanded);
    updateCollectionLayout();
    resetCameraAvoidance();
    if (playerOnCurrentMap) detectIndoorMode(true);

    if (followPlayer && playerOnCurrentMap) {
      followRadiusInitialized = false;
      focusOnPlayer(true);
    } else if (expanded || compactMapFramedBeforeExpansion || compactRadiusBeforeExpansion == null) {
      frameCurrentMap();
    } else {
      mapViewFramed = false;
      radius = clampZoomRadius(compactRadiusBeforeExpansion);
      updateActiveProjection();
      updateCamera(true);
    }

    if (!expanded) compactRadiusBeforeExpansion = null;
  }

  function detectIndoorMode(force) {
    if (!indoorCutEnabled || !lastPlayerMapPosition || !playerOnCurrentMap || !meshes.length) {
      if (indoorCutActive || indoorCutEvidence) resetIndoorCut();
      else applyIndoorCutUniforms();
      return;
    }

    // In 2D parchment blueprint mode, vertical ink-fade above playerY + 2.6m handles
    // roofs smoothly without expensive upward raycasts.
    if (mapMode2D) {
      indoorCutActive = true;
      indoorCutHeight = lastPlayerMapPosition.y + 2.6;
      indoorCutRadius = 12.0;
      applyIndoorCutUniforms();
      return;
    }

    var now = Date.now();
    if (!force && now - indoorLastCheck < 320) {
      indoorCutHeight = lastPlayerMapPosition.y + indoorCutClearance;
      applyIndoorCutUniforms();
      return;
    }
    indoorLastCheck = now;
    scene.updateMatrixWorld(true);

    var sampleSpan = Math.max(1.4, Math.min(3.5, radius * 0.035));
    var maximumCeilingDistance = Math.max(10, Math.min(30, radius * 0.65));
    var ceilingHits = 0;
    var centerHit = false;
    var nearestCeiling = Infinity;
    for (var sampleIndex = 0; sampleIndex < indoorRayOffsets.length; sampleIndex++) {
      var offset = indoorRayOffsets[sampleIndex];
      indoorRayOrigin.copy(lastPlayerMapPosition);
      indoorRayOrigin.x += offset.x * sampleSpan;
      indoorRayOrigin.y += 1.1;
      indoorRayOrigin.z += offset.z * sampleSpan;
      indoorRaycaster.set(indoorRayOrigin, indoorRayDirection);
      indoorRaycaster.near = 0.35;
      indoorRaycaster.far = maximumCeilingDistance;
      var intersections = indoorRaycaster.intersectObjects(meshes, false);
      if (!intersections.length) continue;
      ceilingHits += 1;
      if (sampleIndex === 0) centerHit = true;
      nearestCeiling = Math.min(nearestCeiling, intersections[0].distance);
    }

    var ceilingDetected = centerHit || ceilingHits >= 2;
    indoorCutEvidence = ceilingDetected
      ? Math.min(4, indoorCutEvidence + 1)
      : Math.max(-4, indoorCutEvidence - 1);
    var wasActive = indoorCutActive;
    if (indoorCutActive) {
      if (indoorCutEvidence <= -3) indoorCutActive = false;
    } else if (indoorCutEvidence >= 2) {
      indoorCutActive = true;
    }

    if (Number.isFinite(nearestCeiling)) {
      indoorCeilingDistance = nearestCeiling;
      var desiredClearance = Math.max(2.6, Math.min(3.8, 1.1 + nearestCeiling * 0.55));
      indoorCutClearance += (desiredClearance - indoorCutClearance) * (force ? 1 : 0.42);
    }
    indoorCutHeight = lastPlayerMapPosition.y + indoorCutClearance;
    // Local cylindrical soft cutaway (radius 12m, soft band 10~14m) directly over player
    indoorCutRadius = 12.0;
    applyIndoorCutUniforms();

    if (wasActive !== indoorCutActive) {
      resetCameraAvoidance();
    }
  }

  function setIndoorCutEnabled(enabled, persist) {
    indoorCutEnabled = !!enabled;
    if (persist) {
      localStorage.setItem("ds2-pocket-indoor-cut", indoorCutEnabled ? "true" : "false");
    }
    if (!indoorCutEnabled) resetIndoorCut();
    else detectIndoorMode(true);
    followRadiusInitialized = false;
    if (followPlayer && playerOnCurrentMap) focusOnPlayer(true);
    else updateCamera(true);
  }

  function cameraOrbitPosition(thetaValue, phiValue, distance, output) {
    var sinPhi = Math.sin(phiValue);
    return output.set(
      target.x + distance * sinPhi * Math.cos(thetaValue),
      target.y + distance * Math.cos(phiValue),
      target.z + distance * sinPhi * Math.sin(thetaValue)
    );
  }

  function cameraCandidates() {
    var basePhi = indoorCutActive ? Math.min(phi, 0.62) : phi;
    return [
      { theta: theta, phi: basePhi },
      { theta: theta, phi: Math.min(basePhi, indoorCutActive ? 0.52 : 0.72) },
      { theta: theta, phi: Math.min(basePhi, indoorCutActive ? 0.36 : 0.42) },
      { theta: theta + Math.PI / 3, phi: Math.min(basePhi, indoorCutActive ? 0.56 : 0.62) },
      { theta: theta - Math.PI / 3, phi: Math.min(basePhi, indoorCutActive ? 0.56 : 0.62) },
      { theta: theta + Math.PI * 2 / 3, phi: Math.min(basePhi, indoorCutActive ? 0.46 : 0.50) },
      { theta: theta - Math.PI * 2 / 3, phi: Math.min(basePhi, indoorCutActive ? 0.46 : 0.50) },
      { theta: theta + Math.PI, phi: Math.min(basePhi, indoorCutActive ? 0.34 : 0.38) }
    ];
  }

  function analyzeCameraPath(position) {
    var distance = position.distanceTo(target);
    var clearance = Math.max(2, Math.min(8, radius * 0.04));
    if (!meshes.length || distance <= clearance + 0.75) {
      return { clear: true, availableDistance: distance };
    }

    cameraRayDirection.subVectors(target, position).normalize();
    cameraRaycaster.set(position, cameraRayDirection);
    cameraRaycaster.near = 0.75;
    cameraRaycaster.far = distance - clearance;
    var intersections = cameraRaycaster.intersectObjects(meshes, false).filter(function (intersection) {
      // The roof and upper floor are discarded by the indoor slice shader.
      // Ignore those same fragments for camera placement so the virtual
      // camera does not keep jumping sideways to avoid invisible geometry.
      return !pointIsCutAway(intersection.point);
    });
    if (!intersections.length) {
      return { clear: true, availableDistance: distance };
    }

    // If every candidate is blocked, place the camera just beyond the last
    // obstruction on the target side. This keeps walls and roofs behind the
    // camera instead of between the camera and the player marker.
    var lastIntersection = intersections[intersections.length - 1];
    return {
      clear: false,
      availableDistance: Math.max(0, distance - lastIntersection.distance - clearance)
    };
  }

  function resetCameraAvoidance() {
    cameraAvoidanceIndex = 0;
    cameraAvoidanceDistance = null;
    cameraAvoidanceActive = false;
    cameraLineOfSightClear = true;
    cameraLastOcclusionCheck = 0;
    cameraThetaAtOcclusionCheck = null;
    viewButton.classList.remove("avoiding");
  }

  function resolveCameraOcclusion(force) {
    // Keep camera orientation and zoom strictly stable on Pocket DS:
    // indoor roof slicing handles ceilings cleanly without sudden 60°-180°
    // doorway camera jumps, and skipping 8-ray occlusion cuts CPU usage too.
    resetCameraAvoidance();
  }

  function updateCamera(forceOcclusionCheck) {
    camera = mapMode2D ? orthoCamera : perspCamera;
    if (mapMode2D) {
      var topPad = bounds.empty() ? 1000 : Math.max(600, (bounds.max.y - target.y) + 400);
      orthoCamera.position.set(target.x, target.y + topPad, target.z);
      orthoCamera.up.set(0, 0, -1);
      orthoCamera.lookAt(target);
      updateActiveProjection();
      orthoCamera.updateMatrixWorld(true);
      requestRender();
      return;
    }
    cameraActualTheta = theta;
    cameraActualPhi = phi;
    cameraOrbitPosition(cameraActualTheta, cameraActualPhi, radius, cameraResolvedPosition);
    perspCamera.position.copy(cameraResolvedPosition);
    if (followGameView && Number.isFinite(gameCameraHeading)) {
      cameraViewDirection.subVectors(target, perspCamera.position).normalize();
      cameraHeadingForward.set(Math.cos(gameCameraHeading), 0, Math.sin(gameCameraHeading));
      cameraDesiredScreenUp.copy(cameraHeadingForward);
      var cameraForwardProjection = cameraDesiredScreenUp.dot(cameraViewDirection);
      cameraDesiredScreenUp.x -= cameraViewDirection.x * cameraForwardProjection;
      cameraDesiredScreenUp.y -= cameraViewDirection.y * cameraForwardProjection;
      cameraDesiredScreenUp.z -= cameraViewDirection.z * cameraForwardProjection;
      if (cameraDesiredScreenUp.lengthSq() > 0.000001) {
        perspCamera.up.copy(cameraDesiredScreenUp.normalize());
      } else {
        perspCamera.up.set(0, 1, 0);
      }
    } else {
      perspCamera.up.set(0, 1, 0);
    }
    perspCamera.lookAt(target);
    updateActiveProjection();
    perspCamera.updateMatrixWorld(true);
    requestRender();
  }

  function gameCameraScreenAngle() {
    if (!Number.isFinite(gameCameraHeading)) return null;
    var screenOrigin = target.clone().project(camera);
    var screenForward = target.clone().add(
      new THREE.Vector3(Math.cos(gameCameraHeading), 0, Math.sin(gameCameraHeading)).multiplyScalar(10)
    ).project(camera);
    return Math.atan2(screenForward.y - screenOrigin.y, screenForward.x - screenOrigin.x);
  }

  function applyGameCameraHeading(value, snap) {
    gameCameraHeading = value != null && Number.isFinite(Number(value)) ? Number(value) : null;
    if (!followGameView || gameCameraHeading == null) return;
    var desiredTheta = normalizeRadians(gameCameraHeading + Math.PI);
    if (snap || !gameViewInitialized) {
      theta = desiredTheta;
    } else {
      theta = normalizeRadians(theta + shortestAngleDelta(theta, desiredTheta) * 0.52);
    }
    gameViewInitialized = true;
  }

  function setFollowGameView(enabled, persist, snap) {
    followGameView = !!enabled;
    viewButton.classList.toggle("active", followGameView);
    if (persist) {
      localStorage.setItem("ds2-overlay-view-follow", followGameView ? "true" : "false");
    }
    if (!followGameView) {
      gameViewInitialized = false;
      return;
    }
    applyGameCameraHeading(gameCameraHeading, !!snap);
    updateCamera(true);
  }

  function clampZoomRadius(value) {
    return Math.max(12, Math.min(Math.max(120, mapOverviewRadius * 1.35), value));
  }

  function fitCurrentMap() {
    if (bounds.empty()) {
      target.set(0, 0, 0);
      radius = 100;
      mapOverviewRadius = radius;
      mapFraming = null;
    } else if (mapMode2D) {
      bounds.center(target);
      var aspect = Math.max(0.2, Math.max(1, viewport.clientWidth) / Math.max(1, viewport.clientHeight));
      var halfW = Math.max(8, (bounds.max.x - bounds.min.x) * 0.5 / 0.88);
      var halfZ = Math.max(8, (bounds.max.z - bounds.min.z) * 0.5 / 0.88);
      var neededHalfH = Math.max(halfZ, halfW / aspect);
      radius = Math.max(12, neededHalfH / ORTHO_TAN_HALF_FOV);
      mapOverviewRadius = radius;
      mapFraming = null;
    } else {
      bounds.center(target);
      // Fit actual collision vertices, not the map's longest axis or its empty
      // bounding-box corners. Account for horizontal FOV and perspective depth.
      radius = Math.max(10, bounds.size(new THREE.Vector3()).length());
      updateCamera(false);
      perspCamera.updateMatrixWorld(true);
      var axes = perspCamera.matrixWorld.elements;
      var right = new THREE.Vector3(axes[0], axes[1], axes[2]);
      var up = new THREE.Vector3(axes[4], axes[5], axes[6]);
      var back = new THREE.Vector3(axes[8], axes[9], axes[10]);
      var coordinateCount = meshes.reduce(function (count, mesh) {
        return count + mesh.geometry.attributes.position.array.length;
      }, 0);
      var coordinates = new Float32Array(coordinateCount);
      var coordinateIndex = 0;
      var tanVertical = Math.tan(perspCamera.fov * Math.PI / 360);
      var tanHorizontal = tanVertical * perspCamera.aspect;
      var fill = 0.90;
      var horizontalScale = tanHorizontal * fill;
      var verticalScale = tanVertical * fill;
      var maximumDepth = -Infinity;
      var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (var meshIndex = 0; meshIndex < meshes.length; meshIndex++) {
        var positions = meshes[meshIndex].geometry.attributes.position.array;
        for (var vertex = 0; vertex < positions.length; vertex += 3) {
          var x = positions[vertex] - target.x;
          var y = positions[vertex + 1] - target.y;
          var z = positions[vertex + 2] - target.z;
          var screenX = x * right.x + y * right.y + z * right.z;
          var screenY = x * up.x + y * up.y + z * up.z;
          var vertexDepth = x * back.x + y * back.y + z * back.z;
          coordinates[coordinateIndex++] = screenX;
          coordinates[coordinateIndex++] = screenY;
          coordinates[coordinateIndex++] = vertexDepth;
          minX = Math.min(minX, screenX - vertexDepth * horizontalScale);
          maxX = Math.max(maxX, screenX + vertexDepth * horizontalScale);
          minY = Math.min(minY, screenY - vertexDepth * verticalScale);
          maxY = Math.max(maxY, screenY + vertexDepth * verticalScale);
          maximumDepth = Math.max(maximumDepth, vertexDepth);
        }
      }
      var centerX = (minX + maxX) / 2;
      var centerY = (minY + maxY) / 2;
      target.add(right.multiplyScalar(centerX)).add(up.multiplyScalar(centerY));
      // Depth-weighted extrema solve both sides of the perspective frustum,
      // so the tightest dimension fills the view without clipping or empty padding.
      radius = Math.max(10, maximumDepth + 1,
        (maxX - minX) / (2 * horizontalScale),
        (maxY - minY) / (2 * verticalScale));
      mapOverviewRadius = radius;
      var projectedMinX = Infinity, projectedMaxX = -Infinity;
      var projectedMinY = Infinity, projectedMaxY = -Infinity;
      for (var projected = 0; projected < coordinates.length; projected += 3) {
        var depth = radius - coordinates[projected + 2];
        var projectedX = (coordinates[projected] - centerX) / (depth * tanHorizontal);
        var projectedY = (coordinates[projected + 1] - centerY) / (depth * tanVertical);
        projectedMinX = Math.min(projectedMinX, projectedX);
        projectedMaxX = Math.max(projectedMaxX, projectedX);
        projectedMinY = Math.min(projectedMinY, projectedY);
        projectedMaxY = Math.max(projectedMaxY, projectedY);
      }
      mapFraming = {
        minX: projectedMinX, maxX: projectedMaxX,
        minY: projectedMinY, maxY: projectedMaxY,
        widthCoverage: (projectedMaxX - projectedMinX) / 2,
        heightCoverage: (projectedMaxY - projectedMinY) / 2
      };
    }
    updateActiveProjection();
    updateCamera(true);
  }

  function frameCurrentMap() {
    mapViewFramed = true;
    theta = followGameView && Number.isFinite(gameCameraHeading)
      ? normalizeRadians(gameCameraHeading + Math.PI) : -0.75;
    phi = PHI_OBLIQUE;
    fitCurrentMap();
  }

  function resetMapView() {
    setFollowPlayer(false, true, false);
    frameCurrentMap();
  }

  function disposeMeshes() {
    mapViewFramed = false;
    closePinPopovers();
    clearBloodstainMesh();
    clearUserPinMeshes();
    clearCollectibleNavigation(true);
    clearExplorationRoute();
    clearImportantItems();
    if (playerGroup) playerGroup.visible = false;
    playerOnCurrentMap = false;
    mapFraming = null;
    followRadiusInitialized = false;
    gameViewInitialized = false;
    resetIndoorCut();
    resetCameraAvoidance();
    if (creaseLines) {
      scene.remove(creaseLines);
      if (creaseLines.geometry && creaseLines.geometry.dispose) {
        creaseLines.geometry.dispose();
      }
      creaseLines = null;
    }
    for (var i = 0; i < meshes.length; i++) {
      scene.remove(meshes[i]);
      meshes[i].geometry.dispose();
    }
    meshes = [];
    navigationGraph = createNavigationGraph();
    navigationBuilt = false;
    bounds = new THREE.Box3();
  }

  function clearExplorationRoute() {
    routePanel.innerHTML = "";
    routeSegments = [];
    routeMarkerSprites = [];
    routeGuideLine = null;
    routeGuideStatus = null;
    routePointRows = [];
    if (!routeGroup) return;
    scene.remove(routeGroup);
    routeGroup.traverse(function (object) {
      if (object.geometry && object.geometry.dispose) object.geometry.dispose();
      if (object.material) {
        if (object.material.map && !(object.material.map.userData && object.material.map.userData.sharedCached) && object.material.map.dispose) {
          object.material.map.dispose();
        }
        if (object.material.dispose) object.material.dispose();
      }
    });
    routeGroup = null;
  }

  function clearImportantItems() {
    itemPanel.innerHTML = "";
    collectibleRows = [];
    interactiveMarkerSprites = [];
    updateCollectionLayout();
    [itemGroup, keyItemGroup, bonfireGroup, weaponGroup, ringGroup, spellGroup, npcGroup, secretGroup].forEach(function (group) {
      if (!group) return;
      scene.remove(group);
      group.traverse(function (object) {
        if (object.geometry && object.geometry.dispose) object.geometry.dispose();
        if (object.material) {
          if (object.material.map && !(object.material.map.userData && object.material.map.userData.sharedCached) && object.material.map.dispose) {
            object.material.map.dispose();
          }
          if (object.material.dispose) object.material.dispose();
        }
      });
    });
    itemGroup = null;
    keyItemGroup = null;
    bonfireGroup = null;
    weaponGroup = null;
    ringGroup = null;
    spellGroup = null;
    npcGroup = null;
    secretGroup = null;
  }

  function gameToMapPosition(point, lift) {
    return new THREE.Vector3(point[0], point[2] + (lift || 0), point[1]);
  }

  function createNavigationGraph() {
    return {
      nodes: [],
      index: Object.create(null)
    };
  }

  function navigationKey(x, y, z) {
    // Collision triangles from different chunks often meet with small export
    // differences. Half-unit welding joins the same floor without bridging
    // separate storeys or opposite sides of ordinary walls.
    var precision = 2;
    return Math.round(x * precision) + ":" +
      Math.round(y * precision) + ":" +
      Math.round(z * precision);
  }

  function navigationNode(x, y, z) {
    if (!navigationGraph) navigationGraph = createNavigationGraph();
    var key = navigationKey(x, y, z);
    var existing = navigationGraph.index[key];
    if (existing != null) return existing;
    var id = navigationGraph.nodes.length;
    navigationGraph.index[key] = id;
    navigationGraph.nodes.push({
      position: new THREE.Vector3(x, y, z),
      neighbors: [],
      links: Object.create(null)
    });
    return id;
  }

  function connectNavigationNodes(a, b) {
    if (a === b) return;
    var first = navigationGraph.nodes[a];
    var second = navigationGraph.nodes[b];
    if (first.links[b]) return;
    var cost = first.position.distanceTo(second.position);
    if (!isFinite(cost) || cost <= 0) return;
    first.links[b] = true;
    second.links[a] = true;
    first.neighbors.push({ id: b, cost: cost });
    second.neighbors.push({ id: a, cost: cost });
  }

  function addNavigationGeometry(geometry) {
    var attribute = geometry.attributes.position;
    if (!attribute || !attribute.array) return;
    var values = attribute.array;
    for (var i = 0; i + 8 < values.length; i += 9) {
      var ax = values[i];
      var ay = values[i + 1];
      var az = values[i + 2];
      var bx = values[i + 3];
      var by = values[i + 4];
      var bz = values[i + 5];
      var cx = values[i + 6];
      var cy = values[i + 7];
      var cz = values[i + 8];

      var abx = bx - ax;
      var aby = by - ay;
      var abz = bz - az;
      var acx = cx - ax;
      var acy = cy - ay;
      var acz = cz - az;
      var nx = aby * acz - abz * acy;
      var ny = abz * acx - abx * acz;
      var nz = abx * acy - aby * acx;
      var normalLength = Math.sqrt(nx * nx + ny * ny + nz * nz);
      if (!normalLength || Math.abs(ny) / normalLength < 0.42) continue;

      var a = navigationNode(ax, ay, az);
      var b = navigationNode(bx, by, bz);
      var c = navigationNode(cx, cy, cz);
      connectNavigationNodes(a, b);
      connectNavigationNodes(b, c);
      connectNavigationNodes(c, a);
    }
  }

  function stitchNavigationGraph() {
    if (!navigationGraph || navigationGraph.stitched || navigationGraph.nodes.length < 2) return;
    navigationGraph.stitched = true;
    var nodes = navigationGraph.nodes;
    var cellSize = 2;
    var maxHorizontalSquared = 2.2 * 2.2;
    var maxVertical = 2.8;
    var buckets = Object.create(null);

    function cellKey(x, y, z) {
      return Math.floor(x / cellSize) + ":" + Math.floor(y / cellSize) + ":" + Math.floor(z / cellSize);
    }

    for (var i = 0; i < nodes.length; i++) {
      var position = nodes[i].position;
      var key = cellKey(position.x, position.y, position.z);
      if (!buckets[key]) buckets[key] = [];
      buckets[key].push(i);
    }

    for (var nodeId = 0; nodeId < nodes.length; nodeId++) {
      var node = nodes[nodeId];
      var baseX = Math.floor(node.position.x / cellSize);
      var baseY = Math.floor(node.position.y / cellSize);
      var baseZ = Math.floor(node.position.z / cellSize);
      var candidates = [];
      for (var ox = -2; ox <= 2; ox++) {
        for (var oy = -2; oy <= 2; oy++) {
          for (var oz = -2; oz <= 2; oz++) {
            var bucket = buckets[(baseX + ox) + ":" + (baseY + oy) + ":" + (baseZ + oz)];
            if (!bucket) continue;
            for (var b = 0; b < bucket.length; b++) {
              var candidateId = bucket[b];
              if (candidateId <= nodeId || node.links[candidateId]) continue;
              var candidate = nodes[candidateId];
              var dy = Math.abs(candidate.position.y - node.position.y);
              if (dy > maxVertical) continue;
              var dx = candidate.position.x - node.position.x;
              var dz = candidate.position.z - node.position.z;
              var horizontalSquared = dx * dx + dz * dz;
              if (!horizontalSquared || horizontalSquared > maxHorizontalSquared) continue;
              candidates.push({
                id: candidateId,
                distanceSquared: horizontalSquared + dy * dy * 1.8
              });
            }
          }
        }
      }
      candidates.sort(function (a, b) { return a.distanceSquared - b.distanceSquared; });
      for (var c = 0; c < Math.min(4, candidates.length); c++) {
        connectNavigationNodes(nodeId, candidates[c].id);
      }
    }
  }

  function closestNavigationNode(point) {
    if (!navigationGraph || !navigationGraph.nodes.length) return -1;
    var best = -1;
    var bestDistance = Infinity;
    for (var i = 0; i < navigationGraph.nodes.length; i++) {
      var candidate = navigationGraph.nodes[i].position;
      var dx = candidate.x - point.x;
      var dy = candidate.y - point.y;
      var dz = candidate.z - point.z;
      var distance = dx * dx + dz * dz + dy * dy * 2.5;
      if (distance < bestDistance) {
        bestDistance = distance;
        best = i;
      }
    }
    return best;
  }

  function MinHeap() {
    this.items = [];
  }

  MinHeap.prototype.push = function (entry) {
    var items = this.items;
    items.push(entry);
    var index = items.length - 1;
    while (index > 0) {
      var parent = Math.floor((index - 1) / 2);
      if (items[parent].score <= entry.score) break;
      items[index] = items[parent];
      index = parent;
    }
    items[index] = entry;
  };

  MinHeap.prototype.pop = function () {
    var items = this.items;
    if (!items.length) return null;
    var root = items[0];
    var tail = items.pop();
    if (!items.length) return root;
    var index = 0;
    while (true) {
      var left = index * 2 + 1;
      var right = left + 1;
      if (left >= items.length) break;
      var smallest = right < items.length && items[right].score < items[left].score ? right : left;
      if (items[smallest].score >= tail.score) break;
      items[index] = items[smallest];
      index = smallest;
    }
    items[index] = tail;
    return root;
  };

  function pointSegmentDistanceSquared(point, a, b) {
    var ab = b.clone().sub(a);
    var lengthSquared = ab.lengthSq();
    if (!lengthSquared) return point.distanceToSquared(a);
    var amount = Math.max(0, Math.min(1, point.clone().sub(a).dot(ab) / lengthSquared));
    var nearest = a.clone().add(ab.multiplyScalar(amount));
    return point.distanceToSquared(nearest);
  }

  function simplifyNavigationPath(points, tolerance) {
    if (points.length <= 2) return points.slice();
    var toleranceSquared = tolerance * tolerance;
    var keep = new Uint8Array(points.length);
    keep[0] = 1;
    keep[points.length - 1] = 1;
    var stack = [[0, points.length - 1]];
    while (stack.length) {
      var range = stack.pop();
      var bestIndex = -1;
      var bestDistance = toleranceSquared;
      for (var i = range[0] + 1; i < range[1]; i++) {
        var distance = pointSegmentDistanceSquared(points[i], points[range[0]], points[range[1]]);
        if (distance > bestDistance) {
          bestDistance = distance;
          bestIndex = i;
        }
      }
      if (bestIndex >= 0) {
        keep[bestIndex] = 1;
        stack.push([range[0], bestIndex], [bestIndex, range[1]]);
      }
    }
    var result = [];
    for (var j = 0; j < points.length; j++) {
      if (keep[j]) result.push(points[j]);
    }
    return result;
  }

  function navigationPath(start, end) {
    var fallback = [start.clone(), end.clone()];
    fallback.navigationResolved = false;
    if (!navigationGraph || navigationGraph.nodes.length < 2) return fallback;
    var startId = closestNavigationNode(start);
    var endId = closestNavigationNode(end);
    if (startId < 0 || endId < 0) return fallback;

    var count = navigationGraph.nodes.length;
    var scores = new Float64Array(count);
    var previous = new Int32Array(count);
    var closed = new Uint8Array(count);
    for (var i = 0; i < count; i++) {
      scores[i] = Infinity;
      previous[i] = -1;
    }
    scores[startId] = 0;
    var heap = new MinHeap();
    heap.push({ id: startId, score: navigationGraph.nodes[startId].position.distanceTo(end) });
    var reached = false;
    var expanded = 0;

    while (heap.items.length && expanded < 140000) {
      var current = heap.pop();
      if (closed[current.id]) continue;
      if (current.id === endId) {
        reached = true;
        break;
      }
      closed[current.id] = 1;
      expanded += 1;
      var neighbors = navigationGraph.nodes[current.id].neighbors;
      for (var n = 0; n < neighbors.length; n++) {
        var edge = neighbors[n];
        if (closed[edge.id]) continue;
        var nextScore = scores[current.id] + edge.cost;
        if (nextScore >= scores[edge.id]) continue;
        scores[edge.id] = nextScore;
        previous[edge.id] = current.id;
        heap.push({
          id: edge.id,
          score: nextScore + navigationGraph.nodes[edge.id].position.distanceTo(end)
        });
      }
    }

    if (!reached) return fallback;
    var nodeIds = [];
    var cursor = endId;
    while (cursor >= 0) {
      nodeIds.push(cursor);
      if (cursor === startId) break;
      cursor = previous[cursor];
    }
    if (nodeIds[nodeIds.length - 1] !== startId) return fallback;
    nodeIds.reverse();

    var result = [start.clone()];
    var length = 0;
    for (var p = 0; p < nodeIds.length; p++) {
      var nodePosition = navigationGraph.nodes[nodeIds[p]].position.clone();
      length += result[result.length - 1].distanceTo(nodePosition);
      result.push(nodePosition);
    }
    length += result[result.length - 1].distanceTo(end);
    result.push(end.clone());
    var direct = Math.max(1, start.distanceTo(end));
    if (length > direct * 8 + 80) return fallback;
    var simplified = simplifyNavigationPath(result, 0.45);
    simplified.navigationResolved = true;
    return simplified;
  }

  function PolylineCurve3(points) {
    THREE.Curve.call(this);
    this.points = points;
    this.lengths = [0];
    this.totalLength = 0;
    for (var i = 1; i < points.length; i++) {
      this.totalLength += points[i - 1].distanceTo(points[i]);
      this.lengths.push(this.totalLength);
    }
  }

  PolylineCurve3.prototype = Object.create(THREE.Curve.prototype);
  PolylineCurve3.prototype.constructor = PolylineCurve3;
  PolylineCurve3.prototype.getPoint = function (t) {
    if (!this.totalLength) return this.points[0].clone();
    var desired = Math.max(0, Math.min(1, t)) * this.totalLength;
    var low = 0;
    var high = this.lengths.length - 1;
    while (low + 1 < high) {
      var mid = Math.floor((low + high) / 2);
      if (this.lengths[mid] <= desired) low = mid;
      else high = mid;
    }
    var start = this.points[low];
    var end = this.points[Math.min(low + 1, this.points.length - 1)];
    var span = this.lengths[Math.min(low + 1, this.lengths.length - 1)] - this.lengths[low];
    var amount = span ? (desired - this.lengths[low]) / span : 0;
    return start.clone().lerp(end, amount);
  };

  function createRouteTube(points, lift, width) {
    var raised = points.map(function (point) {
      var result = point.clone();
      result.y += lift;
      return result;
    });
    var curve = new PolylineCurve3(raised);
    var segments = Math.max(8, Math.min(900, Math.ceil(curve.totalLength / 1.4)));
    var group = new THREE.Object3D();
    var haloMaterial = new THREE.MeshBasicMaterial({
      color: 0x45d8ff,
      transparent: true,
      opacity: 0.22,
      depthTest: false,
      depthWrite: false
    });
    var coreMaterial = new THREE.MeshBasicMaterial({
      color: 0x45d8ff,
      transparent: true,
      opacity: 0.92,
      depthTest: false,
      depthWrite: false
    });
    var halo = new THREE.Mesh(new THREE.TubeGeometry(curve, segments, width * 1.75, 5, false), haloMaterial);
    var core = new THREE.Mesh(new THREE.TubeGeometry(curve, segments, width, 5, false), coreMaterial);
    halo.renderOrder = 8;
    core.renderOrder = 9;
    group.add(halo);
    group.add(core);
    return { group: group, core: core, halo: halo };
  }

  function collectibleRouteIdentity(mapKey, kind, entry) {
    return collectibleEntryKey(mapKey, kind, entry);
  }

  function collectibleRouteMatches(mapKey, kind, entry) {
    return !!collectibleRouteTarget && collectibleRouteTarget.identity === collectibleRouteIdentity(mapKey, kind, entry);
  }

  function syncCollectibleRouteRows() {
    collectibleRows.forEach(function (record) {
      record.row.classList.toggle("route-target",
        collectibleRouteMatches(record.mapKey, record.kind, record.entry));
    });
    Array.prototype.forEach.call(itemPanel.querySelectorAll(".item-point[data-route-identity]"), function (row) {
      row.classList.toggle("route-target", !!collectibleRouteTarget &&
        row.getAttribute("data-route-identity") === collectibleRouteTarget.identity);
    });
  }

  function setCollectibleRouteStatus(text) {
    var existing = document.getElementById("collectibleRouteStatus");
    if (!collectibleRouteTarget || !text) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      return;
    }
    if (!existing) {
      existing = document.createElement("div");
      existing.id = "collectibleRouteStatus";
      existing.className = "collectible-route-status";
      existing.setAttribute("role", "status");
      itemPanel.insertBefore(existing, itemPanel.firstChild);
    }
    existing.textContent = text;
  }

  function disposeCollectibleRouteGroup() {
    if (!collectibleRouteGroup) return;
    scene.remove(collectibleRouteGroup);
    collectibleRouteGroup.traverse(function (object) {
      if (object.geometry && object.geometry.dispose) object.geometry.dispose();
      if (object.material) {
        if (object.material.map && !(object.material.map.userData && object.material.map.userData.sharedCached) && object.material.map.dispose) {
          object.material.map.dispose();
        }
        if (object.material.dispose) object.material.dispose();
      }
    });
    collectibleRouteGroup = null;
    collectibleRoutePath = [];
    collectibleRouteStart = null;
  }

  function clearCollectibleNavigation(clearTarget) {
    disposeCollectibleRouteGroup();
    if (clearTarget) {
      collectibleRouteTarget = null;
      setCollectibleRouteStatus("");
      syncCollectibleRouteRows();
    }
  }

  function collectibleRouteLength(points) {
    var total = 0;
    for (var index = 1; index < points.length; index++) {
      total += points[index - 1].distanceTo(points[index]);
    }
    return total;
  }

  function collectibleRouteMarkerEntry(targetDefinition) {
    var kind = targetDefinition.kind;
    if (kind === "important") return { marker: targetDefinition.entry.marker || "rare" };
    return {
      marker: kind,
      schoolEn: targetDefinition.entry.schoolEn,
      secretType: targetDefinition.entry.type
    };
  }

  function updateCollectibleNavigation(position, force) {
    if (!collectibleRouteTarget) return;
    var currentEntry = recommendedRoute[currentRouteIndex];
    var currentMapKey = canonicalCollectionKey(currentEntry.routeKey || String(currentEntry.source));
    if (currentMapKey !== collectibleRouteTarget.mapKey) {
      clearCollectibleNavigation(true);
      return;
    }

    var targetPosition = gameToMapPosition(collectibleRouteTarget.entry.p, 0);
    var directDistance = position ? position.distanceTo(targetPosition) : Infinity;
    if (!playerOnCurrentMap || !position) {
      disposeCollectibleRouteGroup();
      setCollectibleRouteStatus(
        tr("collectibleRouteWaiting", "寻路目标：") + collectibleRouteTarget.name +
        tr("collectibleRouteWaitingSuffix", " · 等待当前地图的玩家坐标")
      );
      return;
    }

    if (!force && collectibleRouteStart && position.distanceTo(collectibleRouteStart) < 7 && collectibleRoutePath.length) {
      var nearest = closestPointOnPath(position, collectibleRoutePath);
      var remaining = nearest ? nearest.remaining : directDistance;
      var stableFloor = formatFloorDifference(
        targetPosition.y - position.y,
        Math.hypot(targetPosition.x - position.x, targetPosition.z - position.z)
      );
      setCollectibleRouteStatus(
        (directDistance <= 4 ? tr("collectibleRouteArrived", "已到达目标附近：") : tr("collectibleRouteTarget", "寻路目标：")) +
        collectibleRouteTarget.name + (directDistance <= 4 ? "" :
          trDistance("collectibleRouteRemaining", " · 沿路线约 {distance} m", Math.max(0, Math.round(remaining)))) +
        (stableFloor ? " · " + stableFloor : "")
      );
      return;
    }

    disposeCollectibleRouteGroup();
    var resolvedPath = navigationPath(position, targetPosition);
    var mapSize = bounds.size(new THREE.Vector3());
    var largestDimension = Math.max(mapSize.x, mapSize.y, mapSize.z);
    var lift = Math.max(0.75, Math.min(2.2, largestDimension * 0.0025));
    var routeWidth = Math.max(0.58, Math.min(2.1, largestDimension * 0.0026));
    var markerSize = Math.max(5, Math.min(16, largestDimension * 0.021));
    var tube = createRouteTube(resolvedPath, lift, routeWidth);
    tube.core.material.color.setHex(0xffc857);
    tube.core.material.opacity = 1;
    tube.halo.material.color.setHex(0xff9f43);
    tube.halo.material.opacity = 0.32;

    collectibleRouteGroup = new THREE.Object3D();
    collectibleRouteGroup.add(tube.group);
    var endpoint = makeItemMarker(
      targetPosition.clone().add(new THREE.Vector3(0, lift + markerSize * 0.18, 0)),
      markerSize,
      collectibleRouteMarkerEntry(collectibleRouteTarget)
    );
    endpoint.renderOrder = 13;
    collectibleRouteGroup.add(endpoint);
    scene.add(collectibleRouteGroup);
    collectibleRoutePath = resolvedPath;
    collectibleRouteStart = position.clone();

    var total = collectibleRouteLength(resolvedPath);
    var prefix = directDistance <= 4
      ? tr("collectibleRouteArrived", "已到达目标附近：")
      : tr("collectibleRouteBuilt", "已生成物品路线：");
    var suffix = directDistance <= 4
      ? ""
      : trDistance("collectibleRouteRemaining", " · 沿路线约 {distance} m", Math.max(0, Math.round(total))) +
        (resolvedPath.navigationResolved === false ? tr("collectibleRouteApproximate", " · 网格不连通，末段为直线指引") : "");
    var routeFloor = formatFloorDifference(
      targetPosition.y - position.y,
      Math.hypot(targetPosition.x - position.x, targetPosition.z - position.z)
    );
    if (routeFloor) suffix += " · " + routeFloor;
    setCollectibleRouteStatus(prefix + collectibleRouteTarget.name + suffix);
  }

  function setCollectibleNavigation(mapKey, kind, entry) {
    var identity = collectibleRouteIdentity(mapKey, kind, entry);
    if (collectibleRouteTarget && collectibleRouteTarget.identity === identity) {
      clearCollectibleNavigation(true);
      setStatus(tr("collectibleRouteCancelled", "已取消物品路线"));
      return;
    }
    clearCollectibleNavigation(false);
    collectibleRouteTarget = {
      mapKey: canonicalCollectionKey(mapKey),
      kind: kind,
      entry: entry,
      identity: identity,
      name: localizedCollectibleValue(entry, "name")
    };
    syncCollectibleRouteRows();
    updateCollectibleNavigation(lastPlayerMapPosition, true);
  }

  function closestPointOnPath(point, points) {
    var best = null;
    var distanceFromEnd = 0;
    var suffix = new Float64Array(points.length);
    for (var i = points.length - 2; i >= 0; i--) {
      suffix[i] = suffix[i + 1] + points[i].distanceTo(points[i + 1]);
    }
    for (var j = 0; j < points.length - 1; j++) {
      var a = points[j];
      var b = points[j + 1];
      var ab = b.clone().sub(a);
      var lengthSquared = ab.lengthSq();
      var amount = lengthSquared ? Math.max(0, Math.min(1, point.clone().sub(a).dot(ab) / lengthSquared)) : 0;
      var nearest = a.clone().add(ab.multiplyScalar(amount));
      var distanceSquared = point.distanceToSquared(nearest);
      if (!best || distanceSquared < best.distanceSquared) {
        distanceFromEnd = nearest.distanceTo(b) + suffix[j + 1];
        best = {
          point: nearest,
          distanceSquared: distanceSquared,
          remaining: distanceFromEnd
        };
      }
    }
    return best;
  }

  function configureSharpTexture(canvas, cached) {
    var texture = new THREE.Texture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    texture.needsUpdate = true;
    if (cached) {
      texture.userData = { sharedCached: true };
    }
    return texture;
  }

  function makeNumberMarker(number, position, size) {
    var canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    var ctx = canvas.getContext("2d");

    // Soft grounding shadow
    var shadow = ctx.createRadialGradient(64, 67, 16, 64, 67, 54);
    shadow.addColorStop(0, "rgba(6, 5, 4, 0.72)");
    shadow.addColorStop(0.65, "rgba(6, 5, 4, 0.25)");
    shadow.addColorStop(1, "rgba(6, 5, 4, 0)");
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.arc(64, 67, 54, 0, Math.PI * 2);
    ctx.fill();

    // Dark-iron medallion + fine antique-gold rim
    ctx.beginPath();
    ctx.arc(64, 64, 42, 0, Math.PI * 2);
    ctx.fillStyle = "#1a1510";
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = "rgba(10, 8, 6, 0.96)";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(64, 64, 38, 0, Math.PI * 2);
    ctx.strokeStyle = "#e0bc6a";
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = "#f5e3b4";
    ctx.font = "700 44px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(number), 64, 66);

    var texture = configureSharpTexture(canvas, false);
    var markerMaterial = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthTest: false
    });
    var sprite = new THREE.Sprite(markerMaterial);
    sprite.position.copy(position);
    sprite.scale.set(size, size, 1);
    sprite.userData.floorAware = true;
    sprite.userData.mapHeight = position.y;
    sprite.userData.mapX = position.x;
    sprite.userData.mapZ = position.z;
    sprite.userData.baseSize = size;
    sprite.userData.targetPx = 28;
    routeMarkerSprites.push(sprite);
    return sprite;
  }

  function itemMarkerStyle(entry) {
    if (entry.collectibleCompleted) return { color: "#8c98a3", symbol: "✓", className: "completed" };
    if (entry.sourceKind === "enemy-drop" || entry.sourceKind === "mixed-drop") {
      return { color: "#d6825a", symbol: "D", className: "drop" };
    }
    if (entry.marker === "bonfire") return { color: "#e88435", symbol: "火", className: "bonfire" };
    if (entry.marker === "soul_dot") return { color: "#f6e6b8", symbol: "✦", className: "soul-dot" };
    if (entry.marker === "item") return { color: "#6cb6dc", symbol: "I", className: "item" };
    if (entry.marker === "weapon") return { color: "#cf786e", symbol: "W", className: "weapon" };
    if (entry.marker === "ring") return { color: "#d8b45c", symbol: "R", className: "ring" };
    if (entry.marker === "spell") {
      var spellColors = {
        Sorcery: "#72b4e8",
        Miracle: "#e4cd6c",
        Pyromancy: "#e08458",
        Hex: "#a88ce0"
      };
      return { color: spellColors[entry.schoolEn] || "#be92e0", symbol: "S", className: "spell" };
    }
    if (entry.marker === "npc") return { color: "#62c792", symbol: "N", className: "npc" };
    if (entry.marker === "secret") {
      if (entry.secretType === "pharros") return { color: "#b292ee", symbol: "↔", className: "secret" };
      if (entry.secretType === "breakable") return { color: "#e2984e", symbol: "↔", className: "secret" };
      return { color: "#58d4d2", symbol: "↔", className: "secret" };
    }
    if (entry.marker === "achievement") return { color: "#d47eb8", symbol: "★", className: "achievement" };
    if (entry.marker === "rare") return { color: "#d89a4e", symbol: "◆", className: "rare" };
    if (entry.marker === "dlc") return { color: "#9e88dc", symbol: "D", className: "dlc" };
    return { color: "#6cb6dc", symbol: "!", className: "exact" };
  }

  function markerTargetPxForEntry(entry) {
    if (!entry) return 24;
    if (entry.marker === "bonfire") return 32;
    if (entry.marker === "npc") return 29;
    if (entry.marker === "secret") return 28;
    if (entry.marker === "soul_dot") return 16;
    return 24;
  }

  function markerCacheKeyForEntry(entry, style) {
    var m = entry.marker || "exact";
    var done = entry.collectibleCompleted ? "1" : "0";
    var sub = entry.schoolEn || entry.secretType || entry.sourceKind || "";
    return m + "|" + done + "|" + sub + "|" + style.color;
  }

  function drawDarkIronDiamond(ctx, halfSize, accentColor, isCompleted) {
    ctx.save();
    ctx.translate(64, 64);
    ctx.rotate(Math.PI / 4);

    // Outer charred-ink contour
    ctx.beginPath();
    ctx.rect(-halfSize, -halfSize, halfSize * 2, halfSize * 2);
    ctx.fillStyle = isCompleted ? "#1c1d1f" : "#18130e";
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = "rgba(8, 6, 4, 0.96)";
    ctx.stroke();

    // Subtle metallic bevel gradient inside
    var grad = ctx.createLinearGradient(-halfSize, -halfSize, halfSize, halfSize);
    grad.addColorStop(0, isCompleted ? "rgba(140, 152, 164, 0.22)" : "rgba(255, 232, 184, 0.16)");
    grad.addColorStop(0.55, "rgba(20, 16, 12, 0)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0.34)");
    ctx.fillStyle = grad;
    ctx.fillRect(-halfSize + 3, -halfSize + 3, (halfSize - 3) * 2, (halfSize - 3) * 2);

    // Crisp fine accent rim
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = accentColor;
    ctx.strokeRect(-halfSize + 3.5, -halfSize + 3.5, (halfSize - 3.5) * 2, (halfSize - 3.5) * 2);
    ctx.restore();
  }

  function drawDarkIronCircle(ctx, radiusPx, accentColor, isCompleted) {
    ctx.beginPath();
    ctx.arc(64, 64, radiusPx, 0, Math.PI * 2);
    ctx.fillStyle = isCompleted ? "#1c1d1f" : "#18130e";
    ctx.fill();
    ctx.lineWidth = 6.5;
    ctx.strokeStyle = "rgba(8, 6, 4, 0.96)";
    ctx.stroke();

    var grad = ctx.createLinearGradient(64 - radiusPx, 64 - radiusPx, 64 + radiusPx, 64 + radiusPx);
    grad.addColorStop(0, isCompleted ? "rgba(150, 162, 174, 0.2)" : "rgba(255, 228, 176, 0.16)");
    grad.addColorStop(0.5, "rgba(20, 16, 12, 0)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0.35)");
    ctx.beginPath();
    ctx.arc(64, 64, radiusPx - 2.5, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(64, 64, radiusPx - 3.2, 0, Math.PI * 2);
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 3.2;
    ctx.stroke();
  }

  function getCachedMarkerTexture(entry, style) {
    var cacheKey = markerCacheKeyForEntry(entry, style);
    if (markerTextureCache[cacheKey]) return markerTextureCache[cacheKey];

    var canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    var ctx = canvas.getContext("2d");
    var isCompleted = !!entry.collectibleCompleted;

    // Tier 4: Soul Light Dot (warm ivory/pale-gold diamond glint + fine charred-ink ring)
    if (entry.marker === "soul_dot") {
      var dotGlow = ctx.createRadialGradient(64, 64, 6, 64, 64, 54);
      dotGlow.addColorStop(0, isCompleted ? "rgba(180, 184, 176, 0.45)" : "rgba(255, 240, 196, 0.82)");
      dotGlow.addColorStop(0.45, isCompleted ? "rgba(130, 134, 126, 0.16)" : "rgba(232, 196, 118, 0.32)");
      dotGlow.addColorStop(1, "rgba(232, 196, 118, 0)");
      ctx.fillStyle = dotGlow;
      ctx.beginPath();
      ctx.arc(64, 64, 54, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(64, 64, 24, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(14, 11, 8, 0.88)";
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(64, 34);
      ctx.lineTo(84, 64);
      ctx.lineTo(64, 94);
      ctx.lineTo(44, 64);
      ctx.closePath();
      ctx.fillStyle = isCompleted ? "#9aa0a6" : "#fff7dc";
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = isCompleted ? "#2a2d30" : "#1a140d";
      ctx.stroke();

      var dotTex = configureSharpTexture(canvas, true);
      markerTextureCache[cacheKey] = dotTex;
      return dotTex;
    }

    // Subtle dark grounding shadow for clean contrast on light parchment
    var shadow = ctx.createRadialGradient(64, 66, 18, 64, 66, 56);
    shadow.addColorStop(0, "rgba(8, 6, 4, 0.62)");
    shadow.addColorStop(0.68, "rgba(8, 6, 4, 0.20)");
    shadow.addColorStop(1, "rgba(8, 6, 4, 0)");
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.arc(64, 66, 56, 0, Math.PI * 2);
    ctx.fill();

    if (entry.marker === "bonfire") {
      // Restrained warm amber ember aura
      if (!isCompleted) {
        var ember = ctx.createRadialGradient(64, 64, 22, 64, 64, 59);
        ember.addColorStop(0, "rgba(255, 152, 56, 0.62)");
        ember.addColorStop(0.55, "rgba(232, 106, 30, 0.22)");
        ember.addColorStop(1, "rgba(232, 106, 30, 0)");
        ctx.fillStyle = ember;
        ctx.beginPath();
        ctx.arc(64, 64, 59, 0, Math.PI * 2);
        ctx.fill();
      }
      drawDarkIronCircle(ctx, 43, isCompleted ? "#8c98a3" : "#e8a048", isCompleted);

      // Vector bonfire flame + coiled sword silhouette
      ctx.save();
      var flameGrad = ctx.createLinearGradient(64, 34, 64, 92);
      flameGrad.addColorStop(0, isCompleted ? "#b6c0c8" : "#fff0be");
      flameGrad.addColorStop(0.45, isCompleted ? "#8c98a3" : "#ff9b38");
      flameGrad.addColorStop(1, isCompleted ? "#626c75" : "#d44b1e");
      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.moveTo(64, 34);
      ctx.bezierCurveTo(78, 50, 86, 62, 82, 77);
      ctx.bezierCurveTo(79, 88, 70, 92, 64, 92);
      ctx.bezierCurveTo(58, 92, 49, 88, 46, 77);
      ctx.bezierCurveTo(42, 62, 50, 50, 64, 34);
      ctx.closePath();
      ctx.fill();

      // Inner bright core flame
      ctx.fillStyle = isCompleted ? "#d0d8de" : "#fff5d4";
      ctx.beginPath();
      ctx.moveTo(64, 52);
      ctx.bezierCurveTo(72, 62, 73, 74, 64, 84);
      ctx.bezierCurveTo(55, 74, 56, 62, 64, 52);
      ctx.closePath();
      ctx.fill();

      // Minimal coiled-sword crossguard
      ctx.strokeStyle = isCompleted ? "#485058" : "#3a1e10";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(52, 84);
      ctx.lineTo(76, 84);
      ctx.stroke();
      ctx.restore();
    } else if (entry.marker === "npc") {
      drawDarkIronCircle(ctx, 41, style.color, isCompleted);
      // Crisp hooded bust silhouette
      ctx.fillStyle = "#d4f5e2";
      ctx.beginPath();
      ctx.arc(64, 51, 11.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(44, 85);
      ctx.quadraticCurveTo(46, 66, 64, 66);
      ctx.quadraticCurveTo(82, 66, 84, 85);
      ctx.closePath();
      ctx.fill();
    } else if (entry.marker === "secret") {
      drawDarkIronDiamond(ctx, 32, style.color, isCompleted);
      // Fine archway / double-arrow vector
      ctx.strokeStyle = isCompleted ? "#b6c0c8" : style.color;
      ctx.lineWidth = 4.5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(45, 64);
      ctx.lineTo(83, 64);
      ctx.moveTo(54, 55);
      ctx.lineTo(44, 64);
      ctx.lineTo(54, 73);
      ctx.moveTo(74, 55);
      ctx.lineTo(84, 64);
      ctx.lineTo(74, 73);
      ctx.stroke();
    } else if (entry.marker === "ring") {
      drawDarkIronCircle(ctx, 39, style.color, isCompleted);
      if (isCompleted) {
        ctx.strokeStyle = "#b8c2ca";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(47, 65);
        ctx.lineTo(59, 77);
        ctx.lineTo(82, 51);
        ctx.stroke();
      } else {
        // Golden ring + top gem
        ctx.strokeStyle = "#f2d684";
        ctx.lineWidth = 6.5;
        ctx.beginPath();
        ctx.arc(64, 68, 17, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#fff4d0";
        ctx.beginPath();
        ctx.moveTo(64, 41);
        ctx.lineTo(71, 49);
        ctx.lineTo(64, 55);
        ctx.lineTo(57, 49);
        ctx.closePath();
        ctx.fill();
      }
    } else if (entry.marker === "weapon") {
      drawDarkIronDiamond(ctx, 31, style.color, isCompleted);
      if (isCompleted) {
        ctx.strokeStyle = "#b8c2ca";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(48, 65);
        ctx.lineTo(59, 76);
        ctx.lineTo(81, 52);
        ctx.stroke();
      } else {
        // Fine diagonal sword vector
        ctx.strokeStyle = "#f2dec0";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(49, 79);
        ctx.lineTo(79, 49);
        ctx.stroke();
        ctx.strokeStyle = style.color;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.moveTo(52, 66);
        ctx.lineTo(62, 76);
        ctx.stroke();
      }
    } else if (entry.marker === "spell") {
      drawDarkIronDiamond(ctx, 31, style.color, isCompleted);
      if (isCompleted) {
        ctx.strokeStyle = "#b8c2ca";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(48, 65);
        ctx.lineTo(59, 76);
        ctx.lineTo(81, 52);
        ctx.stroke();
      } else {
        // 4-point arcane star
        ctx.fillStyle = style.color;
        ctx.beginPath();
        ctx.moveTo(64, 42);
        ctx.quadraticCurveTo(66, 62, 86, 64);
        ctx.quadraticCurveTo(66, 66, 64, 86);
        ctx.quadraticCurveTo(62, 66, 42, 64);
        ctx.quadraticCurveTo(62, 62, 64, 42);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#fff7e2";
        ctx.beginPath();
        ctx.arc(64, 64, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Key items, rare, achievement, dlc, enemy-drop
      drawDarkIronDiamond(ctx, 31, style.color, isCompleted);
      if (isCompleted) {
        ctx.strokeStyle = "#b8c2ca";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(48, 65);
        ctx.lineTo(59, 76);
        ctx.lineTo(81, 52);
        ctx.stroke();
      } else {
        ctx.fillStyle = "#f4e5c4";
        ctx.font = "700 36px Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(style.symbol, 64, 66);
      }
    }

    var tex = configureSharpTexture(canvas, true);
    markerTextureCache[cacheKey] = tex;
    return tex;
  }

  function makeItemMarker(position, size, entry) {
    var style = itemMarkerStyle(entry);
    var texture = getCachedMarkerTexture(entry, style);
    var markerMaterial = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthTest: false
    });
    var sprite = new THREE.Sprite(markerMaterial);
    sprite.position.copy(position);
    sprite.userData.floorAware = true;
    sprite.userData.mapHeight = position.y;
    sprite.userData.mapX = position.x;
    sprite.userData.mapZ = position.z;
    sprite.userData.baseSize = size;
    sprite.userData.targetPx = markerTargetPxForEntry(entry);
    sprite.userData.collectibleCompleted = !!entry.collectibleCompleted;
    var initScale = computeMarkerWorldScale(position, sprite.userData.targetPx, !!entry.collectibleCompleted);
    sprite.scale.set(initScale, initScale, 1);
    return sprite;
  }

  function makePlayerMarker(position, size) {
    var marker = new THREE.Object3D();
    marker.position.copy(position);

    // Tier 1 Base: Compact charred-ink shadow + subtle crimson aura + fine antique-gold compass ring
    var baseCanvas = document.createElement("canvas");
    baseCanvas.width = 128;
    baseCanvas.height = 128;
    var ctx = baseCanvas.getContext("2d");

    var drop = ctx.createRadialGradient(64, 66, 14, 64, 66, 52);
    drop.addColorStop(0, "rgba(6, 5, 4, 0.70)");
    drop.addColorStop(0.65, "rgba(6, 5, 4, 0.24)");
    drop.addColorStop(1, "rgba(6, 5, 4, 0)");
    ctx.fillStyle = drop;
    ctx.beginPath();
    ctx.arc(64, 66, 52, 0, Math.PI * 2);
    ctx.fill();

    var aura = ctx.createRadialGradient(64, 64, 10, 64, 64, 48);
    aura.addColorStop(0, "rgba(220, 56, 46, 0.44)");
    aura.addColorStop(0.6, "rgba(220, 56, 46, 0.14)");
    aura.addColorStop(1, "rgba(220, 56, 46, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(64, 64, 48, 0, Math.PI * 2);
    ctx.fill();

    // Fine compass ring
    ctx.beginPath();
    ctx.arc(64, 64, 28, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(10, 8, 6, 0.92)";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(64, 64, 28, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(232, 198, 122, 0.92)";
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Subtle crimson core dot (for when heading is unavailable)
    ctx.beginPath();
    ctx.arc(64, 64, 13, 0, Math.PI * 2);
    ctx.fillStyle = "#cc2e28";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#100c09";
    ctx.stroke();

    var baseTexture = configureSharpTexture(baseCanvas, false);
    var baseSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: baseTexture,
      transparent: true,
      depthTest: false
    }));
    baseSprite.renderOrder = 20;
    marker.add(baseSprite);

    // Tier 1 Directional Rhombus Needle: Sleek elongated crimson-core + antique-gold rimmed pointer
    var arrowCanvas = document.createElement("canvas");
    arrowCanvas.width = 128;
    arrowCanvas.height = 128;
    ctx = arrowCanvas.getContext("2d");

    ctx.beginPath();
    ctx.moveTo(64, 10);   // Sharp elongated tip
    ctx.lineTo(88, 66);   // Right wing
    ctx.lineTo(64, 54);   // Crisp tail notch
    ctx.lineTo(40, 66);   // Left wing
    ctx.closePath();

    // Outer charred-ink contour
    ctx.lineWidth = 8.5;
    ctx.lineJoin = "miter";
    ctx.miterLimit = 6;
    ctx.strokeStyle = "rgba(10, 8, 6, 0.96)";
    ctx.stroke();

    // Rich crimson gradient fill
    var needleGrad = ctx.createLinearGradient(64, 10, 64, 66);
    needleGrad.addColorStop(0, "#ff584a");
    needleGrad.addColorStop(0.55, "#d82c26");
    needleGrad.addColorStop(1, "#9c1b18");
    ctx.fillStyle = needleGrad;
    ctx.fill();

    // Ultra-fine antique-gold bevel rim
    ctx.lineWidth = 2.8;
    ctx.strokeStyle = "#f2d68c";
    ctx.stroke();

    // Fine central ridge glint for razor-sharp heading readability
    ctx.beginPath();
    ctx.moveTo(64, 18);
    ctx.lineTo(64, 50);
    ctx.strokeStyle = "rgba(255, 236, 196, 0.72)";
    ctx.lineWidth = 2;
    ctx.stroke();

    var arrowTexture = configureSharpTexture(arrowCanvas, false);
    var arrowSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: arrowTexture,
      transparent: true,
      depthTest: false
    }));
    arrowSprite.renderOrder = 21;
    marker.add(arrowSprite);
    marker.userData.directionSprite = arrowSprite;
    marker.scale.set(size, size, 1);
    return marker;
  }

  function updatePlayerMarkerScale() {
    if (!playerMarker) return;
    var sz = computeMarkerWorldScale(playerMarker.position, 38, false);
    playerMarker.scale.set(sz, sz, 1);
  }

  function updatePlayerMarkerRotation() {
    if (!playerMarker || !playerDirectionMarker) return;
    playerDirectionMarker.visible = Number.isFinite(playerHeading);
    if (!playerDirectionMarker.visible) return;

    // DS2's Havok transform stores horizontal Y/X as its internal X/Z axes.
    // After converting the game position to Three.js X/Z, zero heading faces
    // game +X and positive rotation turns toward game +Y.
    headingProjectionStart.copy(playerMarker.position).project(camera);
    headingProjectionEnd.copy(playerMarker.position);
    headingProjectionEnd.x += Math.cos(playerHeading) * 10;
    headingProjectionEnd.z += Math.sin(playerHeading) * 10;
    headingProjectionEnd.project(camera);

    var screenX = headingProjectionEnd.x - headingProjectionStart.x;
    var screenY = headingProjectionEnd.y - headingProjectionStart.y;
    if (Math.abs(screenX) + Math.abs(screenY) < 0.000001) return;
    playerDirectionMarker.material.rotation = Math.atan2(screenY, screenX) - Math.PI / 2;
  }

  function ensurePlayerMarker(size) {
    playerMarkerBaseSize = size;
    if (!playerGroup) {
      playerGroup = new THREE.Object3D();
      playerMarker = makePlayerMarker(new THREE.Vector3(), size);
      playerDirectionMarker = playerMarker.userData.directionSprite;
      playerGroup.add(playerMarker);
      scene.add(playerGroup);
    }
    playerMarker.scale.set(size, size, 1);
    return playerMarker;
  }

  function setPlayerStatus(text, stateClass) {
    playerStatus.textContent = text;
    playerStatus.classList.remove("tracking-mismatch", "tracking-error");
    if (stateClass) playerStatus.classList.add(stateClass);
  }

  function isInsideCurrentMap(position, margin) {
    if (bounds.empty()) return false;
    return position.x >= bounds.min.x - margin && position.x <= bounds.max.x + margin &&
      position.y >= bounds.min.y - margin && position.y <= bounds.max.y + margin &&
      position.z >= bounds.min.z - margin && position.z <= bounds.max.z + margin;
  }

  function focusOnPlayer(resetZoom) {
    if (!lastPlayerMapPosition || !playerOnCurrentMap) return;
    mapViewFramed = false;
    target.copy(lastPlayerMapPosition);
    if (resetZoom || !followRadiusInitialized) {
      radius = clampZoomRadius(desiredFollowRadius());
      followRadiusInitialized = true;
      updateActiveProjection();
    }
    updateCamera();
  }

  function setFollowPlayer(enabled, persist, resetZoom) {
    followPlayer = !!enabled;
    followButton.classList.toggle("active", followPlayer);
    if (persist) {
      localStorage.setItem("ds2-pocket-follow-player", followPlayer ? "true" : "false");
    }
    if (followPlayer) focusOnPlayer(!!resetZoom);
    else {
      resetCameraAvoidance();
      updateCamera(true);
    }
  }

  function selectMapForPlayer(message) {
    var desiredIndex = mapIdToRouteIndex[String(Number(message.mapId))];
    if (desiredIndex == null) return false;
    var currentEntry = recommendedRoute[currentRouteIndex];
    var desiredEntry = recommendedRoute[desiredIndex];
    if (currentEntry && currentEntry.source === desiredEntry.source) return false;
    setPlayerStatus(tr("switchingMap", "检测到玩家区域，正在切换地图…"), "");
    loadMap(desiredIndex);
    return true;
  }

  function updatePlayerPosition(message, resetZoom) {
    lastPlayerMessage = message;
    if (selectMapForPlayer(message)) return;
    if (bounds.empty()) return;

    var mapPosition = gameToMapPosition([Number(message.x), Number(message.y), Number(message.z)], 0);
    var mapSize = bounds.size(new THREE.Vector3());
    var largestDimension = Math.max(mapSize.x, mapSize.y, mapSize.z);
    var margin = Math.max(5, largestDimension * 0.015);
    if (!isInsideCurrentMap(mapPosition, margin)) {
      playerOnCurrentMap = false;
      resetIndoorCut();
      if (playerGroup) playerGroup.visible = false;
      if (routeGuideLine) routeGuideLine.visible = false;
      if (routeGuideStatus) routeGuideStatus.textContent = tr("playerWrongMapRoute", "玩家不在当前地图，无法匹配路线");
      setPlayerStatus(tr("playerWrongMap", "玩家不在当前地图 · 请切换区域"), "tracking-mismatch");
      updateRegionBadge(null, "mismatch");
      updateCollectibleDistances(true);
      requestRender();
      return;
    }

    var wasOnCurrentMap = playerOnCurrentMap;
    playerOnCurrentMap = true;
    lastPlayerMapPosition = mapPosition.clone();
    detectNearbyAutoProgress(lastPlayerMapPosition);
    detectIndoorMode(false);
    applyGameCameraHeading(message.cameraHeading, resetZoom || !wasOnCurrentMap);
    var lift = Math.max(1.8, Math.min(5, largestDimension * 0.006));
    var markerSize = indoorCutActive
      ? Math.max(4.5, Math.min(9, largestDimension * 0.014))
      : Math.max(5, Math.min(18, largestDimension * 0.025));
    var marker = ensurePlayerMarker(markerSize);
    marker.position.copy(mapPosition);
    marker.position.y += lift;
    playerHeading = message.heading != null && Number.isFinite(Number(message.heading))
      ? Number(message.heading)
      : null;
    updatePlayerMarkerRotation();
    playerGroup.visible = true;
    var headingText = playerHeading == null
      ? ""
      : " · " + tr("heading", "朝向") + " " +
        (((playerHeading * 180 / Math.PI) % 360 + 360) % 360).toFixed(0) + "°";
    setPlayerStatus(
      tr("liveTracking", "实时定位") + " · X " + Number(message.x).toFixed(1) +
      " · Y " + Number(message.y).toFixed(1) +
      " · Z " + Number(message.z).toFixed(1) + headingText,
      "");
    updateRegionBadge(recommendedRoute[currentRouteIndex] ? recommendedRoute[currentRouteIndex].label : null, "tracking");

    updateRouteGuidance(mapPosition);
    updateCollectibleNavigation(mapPosition, false);
    updateIndoorMarkerVisibility();
    // A newly loaded map may have refreshed the list less than 350 ms ago.
    // A real player sample must always win over that UI-only throttle so the
    // first visible result cannot claim that an item on another storey is near.
    updateCollectibleDistances(true);

    if (!followPlayer && followGameView) updateCamera(false);

    if (followPlayer) {
      if (!wasOnCurrentMap || resetZoom || !followRadiusInitialized) {
        focusOnPlayer(true);
      } else {
        target.lerp(lastPlayerMapPosition, 0.62);
        updateCamera();
      }
    } else {
      requestRender();
    }
  }

  function updateTrackingState(message) {
    if (message.state === "tracking") {
      updateRegionBadge(null, "tracking");
      return;
    }
    if (message.state === "waiting") {
      if (playerGroup) playerGroup.visible = false;
      if (routeGuideLine) routeGuideLine.visible = false;
      if (routeGuideStatus) routeGuideStatus.textContent = tr("waitingForCoordinates", "等待玩家坐标后显示下一目标");
      playerOnCurrentMap = false;
      resetIndoorCut();
      updateCollectibleDistances(true);
      setPlayerStatus(tr("trackingPrefix", "实时定位：") + message.message, "");
      updateRegionBadge(null, "waiting");
      requestRender();
      return;
    }
    if (message.state === "unsupported") {
      if (playerGroup) playerGroup.visible = false;
      if (routeGuideLine) routeGuideLine.visible = false;
      if (routeGuideStatus) routeGuideStatus.textContent = tr("unsupportedRoute", "当前游戏版本暂不支持路线定位");
      playerOnCurrentMap = false;
      resetIndoorCut();
      updateCollectibleDistances(true);
      setPlayerStatus(tr("trackingPrefix", "实时定位：") + message.message, "tracking-error");
      updateRegionBadge(null, "waiting");
      requestRender();
      return;
    }
    if (playerGroup) playerGroup.visible = false;
    if (routeGuideLine) routeGuideLine.visible = false;
    if (routeGuideStatus) routeGuideStatus.textContent = tr("trackingPaused", "实时定位暂停");
    playerOnCurrentMap = false;
    resetIndoorCut();
    updateCollectibleDistances(true);
    setPlayerStatus(tr("trackingPrefix", "实时定位：") + message.message, "");
    updateRegionBadge(null, "waiting");
    requestRender();
  }

  function updateGamepadMode(message) {
    gamepadMode = !!message.enabled;
    document.body.classList.toggle("gamepad-mode", gamepadMode);
    if (gamepadMode) {
      gamepadStatus.textContent = tr("gamepadHelp", "手柄地图模式 · 触摸板切换全屏/小窗 · 左摇杆手动旋转（关闭视角跟随） · L3切换视角跟随 · 右摇杆平移 · L2/LT、R2/RT缩放 · L1/LB、R1/RB切图 · △/Y切换全部标记 · ○/B退出 · 麦克风键切换模式");
    }
  }

  function handleGamepadInput(message) {
    if (!gamepadMode) return;
    var leftX = Number(message.leftX) || 0;
    var leftY = Number(message.leftY) || 0;
    var rightX = Number(message.rightX) || 0;
    var rightY = Number(message.rightY) || 0;
    var leftTrigger = Number(message.leftTrigger) || 0;
    var rightTrigger = Number(message.rightTrigger) || 0;
    var cameraChanged = false;

    if (leftX || leftY) {
      if (followGameView) setFollowGameView(false, true, false);
      theta -= leftX * 0.055;
      phi = Math.max(0.08, Math.min(Math.PI - 0.08, phi - leftY * 0.045));
      cameraChanged = true;
    }

    if (rightX || rightY) {
      if (followPlayer) setFollowPlayer(false, true, false);
      camera.updateMatrix();
      var e = camera.matrix.elements;
      var scale = radius / Math.max(240, viewport.clientHeight);
      target.add(new THREE.Vector3(e[0], e[1], e[2]).multiplyScalar(-rightX * 15 * scale));
      target.add(new THREE.Vector3(e[4], e[5], e[6]).multiplyScalar(rightY * 15 * scale));
      cameraChanged = true;
    }

    var zoom = rightTrigger - leftTrigger;
    if (zoom) {
      radius *= Math.exp(-zoom * 0.075);
      radius = clampZoomRadius(radius);
      cameraChanged = true;
    }

    if (message.toggleFollow) setFollowPlayer(!followPlayer, true, true);
    if (message.toggleRoute) routeButton.click();
    if (message.toggleItems) toggleAllCollectionLayers();
    if (message.toggleView) setFollowGameView(!followGameView, true, true);
    if (message.reset) {
      resetMapView();
      cameraChanged = false;
    }
    if (cameraChanged) {
      mapViewFramed = false;
      updateCamera();
    }
  }

  function setRouteSegmentAppearance(segment, color, opacity, haloOpacity, floorOpacity) {
    var levelOpacity = floorOpacity == null ? 1 : floorOpacity;
    segment.core.material.color.setHex(color);
    segment.core.material.opacity = opacity * levelOpacity;
    segment.halo.material.color.setHex(color);
    segment.halo.material.opacity = haloOpacity * levelOpacity;
  }

  function updateRouteGuidance(position) {
    if (!position || !routeSegments.length || !routeGuideStatus) return;
    var best = null;
    for (var i = 0; i < routeSegments.length; i++) {
      var nearest = closestPointOnPath(position, routeSegments[i].points);
      if (!nearest) continue;
      if (!best || nearest.distanceSquared < best.nearest.distanceSquared) {
        best = { segment: routeSegments[i], nearest: nearest };
      }
    }
    if (!best) return;

    if (best.nearest.remaining < 4) {
      for (var next = 0; next < routeSegments.length; next++) {
        var possible = routeSegments[next];
        if (possible.pathOrder === best.segment.pathOrder &&
          possible.segmentOrder === best.segment.segmentOrder + 1) {
          best = {
            segment: possible,
            nearest: closestPointOnPath(position, possible.points)
          };
          break;
        }
      }
    }

    for (var j = 0; j < routeSegments.length; j++) {
      var segment = routeSegments[j];
      var floorOpacity = routeSegmentFloorOpacity(segment);
      if (segment === best.segment) {
        setRouteSegmentAppearance(segment, 0xffc857, 1, 0.42, floorOpacity);
      } else if (segment.pathOrder === best.segment.pathOrder &&
        segment.segmentOrder < best.segment.segmentOrder) {
        setRouteSegmentAppearance(segment, 0x32747d, 0.34, 0.08, floorOpacity);
      } else if (segment.pathOrder === best.segment.pathOrder) {
        setRouteSegmentAppearance(segment, 0x45d8ff, 0.94, 0.23, floorOpacity);
      } else {
        setRouteSegmentAppearance(segment, 0x2aa876, 0.64, 0.13, floorOpacity);
      }
    }

    for (var rowIndex = 0; rowIndex < routePointRows.length; rowIndex++) {
      routePointRows[rowIndex].classList.toggle("active", rowIndex === best.segment.toIndex);
    }

    var distanceToRoute = Math.sqrt(best.nearest.distanceSquared);
    var targetName = best.segment.toName;
    routeGuideStatus.textContent = tr("nextObjective", "下一目标：") + targetName +
      trDistance("alongRoute", " · 沿路线约 {distance} m", Math.max(0, Math.round(best.nearest.remaining))) +
      (distanceToRoute > 7 ? trDistance("offRoute", " · 偏离路线约 {distance} m", Math.round(distanceToRoute)) : "");

    if (routeGuideLine) {
      routeGuideLine.visible = distanceToRoute > 4;
      if (routeGuideLine.visible) {
        routeGuideLine.geometry.vertices[0].copy(position);
        routeGuideLine.geometry.vertices[0].y += 1.2;
        routeGuideLine.geometry.vertices[1].copy(best.nearest.point);
        routeGuideLine.geometry.vertices[1].y += 1.2;
        routeGuideLine.geometry.verticesNeedUpdate = true;
        routeGuideLine.geometry.computeBoundingSphere();
      }
    }
  }

  function ensureNavigationGraph() {
    if (navigationBuilt || !meshes.length) return;
    navigationBuilt = true;
    for (var i = 0; i < meshes.length; i++) {
      addNavigationGeometry(meshes[i].geometry);
    }
    stitchNavigationGraph();
  }

  function renderExplorationRoute(routeIndex) {
    clearExplorationRoute();
    var routeEntry = recommendedRoute[routeIndex];
    var key = routeEntry.routeKey || String(routeEntry.source);
    var route = explorationRoutes[key];
    routeButton.classList.toggle("active", routeVisible);

    if (!routeVisible) {
      routePanel.style.display = "none";
      return;
    }

    ensureNavigationGraph();

    if (!route) {
      if (routeVisible) {
        var unavailable = document.createElement("div");
        unavailable.className = "route-title";
        unavailable.textContent = tr("noRoute", "此区域暂无可靠路线坐标");
        routePanel.appendChild(unavailable);
      }
      return;
    }

    routeGroup = new THREE.Object3D();
    routeGroup.visible = routeVisible;
    var mapSize = bounds.size(new THREE.Vector3());
    var largestDimension = Math.max(mapSize.x, mapSize.y, mapSize.z);
    var lift = Math.max(0.55, Math.min(1.8, largestDimension * 0.002));
    var routeWidth = Math.max(0.45, Math.min(1.7, largestDimension * 0.0022));
    var markerSize = Math.max(3.2, Math.min(10, largestDimension * 0.015));
    var positions = route.points.map(function (point) {
      return gameToMapPosition(point.p, 0);
    });

    route.paths.forEach(function (path, pathOrder) {
      for (var segmentOrder = 0; segmentOrder < path.length - 1; segmentOrder++) {
        var fromIndex = path[segmentOrder];
        var toIndex = path[segmentOrder + 1];
        var resolvedPath = navigationPath(positions[fromIndex], positions[toIndex]);
        var tube = createRouteTube(resolvedPath, lift, routeWidth);
        routeGroup.add(tube.group);
        routeSegments.push({
          pathOrder: pathOrder,
          segmentOrder: segmentOrder,
          fromIndex: fromIndex,
          toIndex: toIndex,
          toName: route.points[toIndex].name,
          points: resolvedPath,
          core: tube.core,
          halo: tube.halo
        });
      }
    });

    positions.forEach(function (position, index) {
      var markerPosition = position.clone();
      markerPosition.y += lift + routeWidth * 0.8;
      routeGroup.add(makeNumberMarker(index + 1, markerPosition, markerSize));
    });

    var guideGeometry = new THREE.Geometry();
    guideGeometry.vertices.push(new THREE.Vector3(), new THREE.Vector3());
    routeGuideLine = new THREE.Line(guideGeometry, new THREE.LineBasicMaterial({
      color: 0xffc857,
      transparent: true,
      opacity: 0.9,
      depthTest: true
    }));
    routeGuideLine.visible = false;
    routeGroup.add(routeGuideLine);
    scene.add(routeGroup);

    var title = document.createElement("div");
    title.className = "route-title";
    title.textContent = route.title + tr("routeLegend", "（蓝绿路径＝可通行路线；金色＝当前应走路段）");
    routePanel.appendChild(title);
    routeGuideStatus = document.createElement("div");
    routeGuideStatus.className = "route-guide";
    routeGuideStatus.textContent = playerOnCurrentMap
      ? tr("matchingRoute", "正在匹配玩家所在路段…")
      : tr("loadPlayerForObjective", "载入玩家坐标后显示下一目标");
    routePanel.appendChild(routeGuideStatus);
    route.points.forEach(function (point, index) {
      var row = document.createElement("div");
      row.className = "route-point";
      var badge = document.createElement("span");
      badge.className = "route-number";
      badge.textContent = String(index + 1);
      row.appendChild(badge);
      row.appendChild(document.createTextNode(point.name));
      routePanel.appendChild(row);
      routePointRows.push(row);
    });
    routePanel.style.display = routeVisible ? "block" : "none";
    if (lastPlayerMapPosition && playerOnCurrentMap) updateRouteGuidance(lastPlayerMapPosition);
    updateIndoorMarkerVisibility();
  }

  function generatedCollectionForKey(key) {
    if (!window.DS2Collectibles || !window.DS2Collectibles.maps) return null;
    return window.DS2Collectibles.maps[key] || (key === "throne" ? window.DS2Collectibles.maps.castle : null);
  }

  function generatedSecretsForKey(key) {
    if (!window.DS2Secrets || !window.DS2Secrets.maps) return [];
    return window.DS2Secrets.maps[key] || (key === "throne" ? window.DS2Secrets.maps.castle : []) || [];
  }

  function loadCollectibleState(storageKey) {
    try {
      var saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
      return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
    } catch (error) {
      return {};
    }
  }

  function saveCompletedCollectibles() {
    try {
      localStorage.setItem(collectibleStateStorageKey, JSON.stringify(completedCollectibles));
      localStorage.setItem(autoCollectibleStateStorageKey, JSON.stringify(autoCompletedCollectibles));
      localStorage.setItem(manualIncompleteStorageKey, JSON.stringify(manualIncompleteCollectibles));
      localStorage.setItem(acquiredItemIdsStorageKey, JSON.stringify(acquiredItemIds));
    } catch (error) {
      // The overlay still works when storage is unavailable; only persistence is lost.
    }
  }

  function canonicalCollectionKey(key) {
    return key === "throne" ? "castle" : String(key);
  }

  function collectibleEntryKey(mapKey, kind, entry) {
    var identity = entry.lot != null
      ? "lot:" + entry.lot
        : entry.param != null
          ? "param:" + entry.param
          : entry.id != null
            ? "id:" + entry.id
            : "name:" + (entry.nameEn || entry.name || "unknown");
    var position = (entry.p || []).map(function (value) {
      return Math.round(Number(value) * 10) / 10;
    }).join(",");
    return canonicalCollectionKey(mapKey) + "|" + kind + "|" + identity + "|" + position;
  }

  function loadBloodstainState() {
    try {
      var raw = localStorage.getItem("ds2-pocket-bloodstain-v1");
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && Number.isFinite(Number(parsed.mapId)) && Number.isFinite(Number(parsed.x))) {
        return parsed;
      }
    } catch (_) {}
    return null;
  }

  function saveBloodstainState() {
    try {
      if (bloodstainData) {
        localStorage.setItem(bloodstainStorageKey, JSON.stringify(bloodstainData));
      } else {
        localStorage.removeItem(bloodstainStorageKey);
      }
    } catch (_) {}
  }

  function loadNpcProgress() {
    try {
      var parsed = JSON.parse(localStorage.getItem("ds2-pocket-npc-progress-v1") || "{}");
      return {
        visitedMaps: (parsed && parsed.visitedMaps && typeof parsed.visitedMaps === "object") ? parsed.visitedMaps : {},
        metNpcs: (parsed && parsed.metNpcs && typeof parsed.metNpcs === "object") ? parsed.metNpcs : {}
      };
    } catch (_) {
      return { visitedMaps: {}, metNpcs: {} };
    }
  }

  function saveNpcProgress() {
    try {
      localStorage.setItem(npcProgressStorageKey, JSON.stringify(npcProgress));
    } catch (_) {}
  }

  // Filter out NPCs that only relocate/unlock in later areas until met or area visited
  var npcUnlockRules = {
    "0": {
      "米勒的鲁卡提耶": { metNpc: "米勒的鲁卡提耶" }
    },
    "2": {
      "鸟人欧尼菲克斯": { metNpc: "鸟人欧尼菲克斯" },
      "温和的培特": { metNpc: "温和的培特", visitedMap: "11" },
      "流浪的克雷顿": { metNpc: "流浪的克雷顿", visitedMap: "18" },
      "原罪学者安迪尔": { visitedMap: "23" }
    },
    "5": {
      "孤独的葛瓦蓝": { metNpc: "孤独的葛瓦蓝", visitedMap: "11" }
    },
    "6": {
      "原罪学者安迪尔": { visitedMap: "23" }
    },
    "9": {
      "乌格的凡荷特": { visitedMap: "16" }
    },
    "11": {
      "孤独的葛瓦蓝": { metNpc: "孤独的葛瓦蓝" },
      "温和的培特": { metNpc: "温和的培特" },
      "米勒的鲁卡提耶": { metNpc: "米勒的鲁卡提耶" }
    },
    "14": {
      "原罪学者安迪尔": { visitedMap: "23" }
    },
    "15": {
      "乌格的凡荷特": { visitedMap: "18" },
      "行商梅伦提亚": { metNpc: "行商梅伦提亚" },
      "绘图师凯尔": { metNpc: "绘图师凯尔" },
      "林德的利西亚": { metNpc: "林德的利西亚" },
      "晦暗的卡利昂": { metNpc: "晦暗的卡利昂" },
      "卖石头的克洛娜": { metNpc: "卖石头的克洛娜" },
      "架梯子的吉里甘": { metNpc: "架梯子的吉里甘" },
      "梅尔维亚的罗莎贝娜": { visitedMap: "18" }
    },
    "20": {
      "原罪学者安迪尔": { visitedMap: "23" }
    },
    "21": {
      "原罪学者安迪尔": { visitedMap: "23" }
    },
    "23": {
      "原罪学者安迪尔": { visitedMap: "6" }
    },
    "castle": {
      "原罪学者安迪尔": { visitedMap: "23" },
      "乌格的凡荷特": { visitedMap: "18" }
    }
  };

  function isNpcAvailableOnMap(mapKey, entry) {
    if (!entry || !entry.name) return true;
    var mapRules = npcUnlockRules[String(mapKey)];
    if (!mapRules) return true;
    var rule = mapRules[entry.name];
    if (!rule) return true;
    if (rule.metNpc && !npcProgress.metNpcs[rule.metNpc]) return false;
    if (rule.visitedMap && !npcProgress.visitedMaps[rule.visitedMap]) return false;
    return true;
  }

  function filterAvailableNpcs(mapKey, entries) {
    if (!entries || !entries.length) return [];
    return entries.filter(function (entry) {
      return isNpcAvailableOnMap(mapKey, entry);
    });
  }

  function clearBloodstainMesh() {
    if (!bloodstainGroup) return;
    scene.remove(bloodstainGroup);
    bloodstainGroup.traverse(function (obj) {
      if (obj.geometry && obj.geometry.dispose) obj.geometry.dispose();
      if (obj.material) {
        if (obj.material.map && obj.material.map.dispose) obj.material.map.dispose();
        if (obj.material.dispose) obj.material.dispose();
      }
    });
    bloodstainGroup = null;
    bloodstainSprite = null;
  }

  function updateBloodstainMarkerScale() {
    if (!bloodstainSprite) return;
    var sz = computeMarkerWorldScale(bloodstainSprite.position, 35, false);
    bloodstainSprite.scale.set(sz, sz, 1);
  }

  function updateBloodstainBadge() {
    if (!bloodstainBadge || !bloodstainText) return;
    if (!bloodstainData) {
      bloodstainBadge.classList.add("hidden");
      return;
    }
    var soulsNum = Number(bloodstainData.souls) || 0;
    var formatted = soulsNum.toLocaleString ? soulsNum.toLocaleString("en-US") : String(soulsNum);
    var routeIdx = mapIdToRouteIndex[String(Number(bloodstainData.mapId))];
    var mapLabel = (routeIdx != null && recommendedRoute[routeIdx])
      ? cleanRegionName(recommendedRoute[routeIdx].label) : "";
    var curEntry = recommendedRoute[currentRouteIndex];
    var targetEntry = routeIdx != null ? recommendedRoute[routeIdx] : null;
    var sameMap = !!(curEntry && targetEntry && curEntry.source === targetEntry.source);
    bloodstainText.textContent = sameMap || !mapLabel
      ? ("丢魂 " + formatted)
      : ("丢魂 " + formatted + " · " + mapLabel);
    bloodstainBadge.classList.remove("hidden");
  }

  function renderBloodstainMarker() {
    clearBloodstainMesh();
    updateBloodstainBadge();
    if (!bloodstainData || !meshes.length) {
      requestRender();
      return;
    }
    var desiredIdx = mapIdToRouteIndex[String(Number(bloodstainData.mapId))];
    if (desiredIdx == null) return;
    var curEntry = recommendedRoute[currentRouteIndex];
    var desiredEntry = recommendedRoute[desiredIdx];
    if (!curEntry || !desiredEntry || curEntry.source !== desiredEntry.source) {
      requestRender();
      return;
    }

    var mapPos = gameToMapPosition([
      Number(bloodstainData.x),
      Number(bloodstainData.y),
      Number(bloodstainData.z)
    ], 0);

    bloodstainGroup = new THREE.Object3D();

    // Slender luminous soul-green beacon filament
    var beamHeight = 12;
    var beamGeo = new THREE.CylinderGeometry(0.11, 0.34, beamHeight, 8, 1, true);
    var beamMat = new THREE.MeshBasicMaterial({
      color: 0x62f2a0,
      transparent: true,
      opacity: 0.44,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    var beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.set(mapPos.x, mapPos.y + beamHeight * 0.5, mapPos.z);
    beam.renderOrder = 16;
    bloodstainGroup.add(beam);

    // Refined Tier 1 emerald-gold diamond medallion (128x128)
    var canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    var ctx = canvas.getContext("2d");
    var glow = ctx.createRadialGradient(64, 64, 14, 64, 64, 58);
    glow.addColorStop(0, "rgba(104, 245, 166, 0.72)");
    glow.addColorStop(0.55, "rgba(62, 206, 128, 0.26)");
    glow.addColorStop(1, "rgba(62, 206, 128, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(64, 64, 58, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(64, 64);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#12241a";
    ctx.strokeStyle = "rgba(6, 5, 4, 0.96)";
    ctx.lineWidth = 8;
    ctx.fillRect(-31, -31, 62, 62);
    ctx.strokeRect(-31, -31, 62, 62);
    ctx.fillStyle = "#3ec87e";
    ctx.strokeStyle = "#f2df9e";
    ctx.lineWidth = 3.5;
    ctx.fillRect(-26, -26, 52, 52);
    ctx.strokeRect(-26, -26, 52, 52);
    ctx.restore();

    ctx.fillStyle = "#081c11";
    ctx.font = "900 38px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("魂", 64, 66);

    var tex = configureSharpTexture(canvas, false);
    bloodstainSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthTest: false
    }));
    bloodstainSprite.position.set(mapPos.x, mapPos.y + 4.2, mapPos.z);
    bloodstainSprite.renderOrder = 19;
    bloodstainGroup.add(bloodstainSprite);

    scene.add(bloodstainGroup);
    updateBloodstainMarkerScale();
    requestRender();
  }

  function setBloodstain(data) {
    if (!data || !Number.isFinite(Number(data.mapId)) || !Number.isFinite(Number(data.x))) {
      bloodstainData = null;
    } else {
      bloodstainData = {
        mapId: Number(data.mapId),
        x: Number(data.x),
        y: Number(data.y),
        z: Number(data.z),
        souls: Number(data.souls) || 0
      };
    }
    saveBloodstainState();
    renderBloodstainMarker();
  }

  function focusOnBloodstain() {
    if (!bloodstainData || !bloodstainSprite) return;
    setFollowPlayer(false, false, false);
    animateCameraTo({
      target: bloodstainSprite.position.clone(),
      radius: clampZoomRadius(Math.min(radius, 65)),
      duration: 260
    });
  }

  /* ==================== Custom Dark-Gold Memo Pins ==================== */

  function sanitizePinList(rawList) {
    if (!Array.isArray(rawList)) return [];
    var out = [];
    var seen = Object.create(null);
    for (var i = 0; i < rawList.length; i++) {
      var item = rawList[i];
      if (!item || typeof item !== "object") continue;
      var id = String(item.id || "").trim();
      var mapId = Number(item.mapId);
      var type = pinTypeMeta[item.type] ? item.type : "memo";
      var x = Number(item.x);
      var y = Number(item.y);
      var z = Number(item.z);
      if (!id || seen[id] || !Number.isFinite(mapId) || !Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
        continue;
      }
      seen[id] = true;
      out.push({
        id: id,
        mapId: mapId,
        type: type,
        x: Math.round(x * 100) / 100,
        y: Math.round(y * 100) / 100,
        z: Math.round(z * 100) / 100,
        createdAt: Number(item.createdAt) || Date.now()
      });
    }
    return out;
  }

  function loadUserPins() {
    var nativeList = [];
    var localList = [];
    var nativeAvailable = false;
    try {
      if (window.ds2NativePins && typeof window.ds2NativePins.loadPinsJson === "function") {
        nativeAvailable = true;
        var nativeRaw = window.ds2NativePins.loadPinsJson();
        if (nativeRaw) nativeList = sanitizePinList(JSON.parse(nativeRaw));
      }
    } catch (_) {}
    try {
      var localRaw = localStorage.getItem(userPinsStorageKey);
      if (localRaw) localList = sanitizePinList(JSON.parse(localRaw));
    } catch (_) {}

    var mergedMap = Object.create(null);
    var merged = [];
    nativeList.concat(localList).forEach(function (pin) {
      if (!mergedMap[pin.id]) {
        mergedMap[pin.id] = true;
        merged.push(pin);
      }
    });
    userPins = merged;
    if (merged.length !== nativeList.length || merged.length !== localList.length) {
      if (nativeAvailable || merged.length > 0) {
        saveUserPins();
      }
    }
  }

  function saveUserPins() {
    var serialized = JSON.stringify(userPins);
    try {
      localStorage.setItem(userPinsStorageKey, serialized);
    } catch (_) {}
    try {
      if (window.ds2NativePins && typeof window.ds2NativePins.savePinsJson === "function") {
        window.ds2NativePins.savePinsJson(serialized);
      }
    } catch (_) {}
  }

  function currentActiveMapId() {
    var curEntry = recommendedRoute[currentRouteIndex];
    if (lastPlayerMessage && Number.isFinite(Number(lastPlayerMessage.mapId))) {
      var playerRouteIdx = mapIdToRouteIndex[String(Number(lastPlayerMessage.mapId))];
      var playerEntry = playerRouteIdx != null ? recommendedRoute[playerRouteIdx] : null;
      if (curEntry && playerEntry && curEntry.source === playerEntry.source) {
        return Number(lastPlayerMessage.mapId);
      }
    }
    if (curEntry && routeSourceToDefaultMapId[curEntry.source] != null) {
      return routeSourceToDefaultMapId[curEntry.source];
    }
    return curEntry ? (100000 + curEntry.source) : 0;
  }

  function pinMatchesCurrentMap(pin) {
    if (!pin) return false;
    var curEntry = recommendedRoute[currentRouteIndex];
    if (!curEntry) return false;
    var pinRouteIdx = mapIdToRouteIndex[String(Number(pin.mapId))];
    if (pinRouteIdx != null && recommendedRoute[pinRouteIdx]) {
      return recommendedRoute[pinRouteIdx].source === curEntry.source;
    }
    return Number(pin.mapId) === currentActiveMapId();
  }

  function getCurrentMapPins() {
    return userPins.filter(pinMatchesCurrentMap);
  }

  function resetClearPinsConfirm() {
    if (clearPinsConfirmTimer != null) {
      clearTimeout(clearPinsConfirmTimer);
      clearPinsConfirmTimer = null;
    }
    if (clearMapPinsButton) {
      clearMapPinsButton.classList.remove("confirm");
      clearMapPinsButton.textContent = "清空本图";
    }
  }

  function updatePinsUiCounts() {
    var count = getCurrentMapPins().length;
    if (pinsButton) {
      pinsButton.textContent = "我的图钉 (" + count + ")";
      pinsButton.classList.toggle("active", pinsVisible);
    }
  }

  function clearUserPinMeshes() {
    userPinSprites = [];
    if (!userPinGroup) return;
    scene.remove(userPinGroup);
    userPinGroup.traverse(function (obj) {
      if (obj.geometry && obj.geometry.dispose) obj.geometry.dispose();
      if (obj.material) {
        if (obj.material.map && !(obj.material.map.userData && obj.material.map.userData.sharedCached) && obj.material.map.dispose) {
          obj.material.map.dispose();
        }
        if (obj.material.dispose) obj.material.dispose();
      }
    });
    userPinGroup = null;
  }

  function getCachedUserPinTexture(pinType) {
    var key = pinTypeMeta[pinType] ? pinType : "memo";
    if (userPinTextureCache[key]) return userPinTextureCache[key];

    var meta = pinTypeMeta[key];
    var canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    var ctx = canvas.getContext("2d");

    // Subtle grounding shadow
    var bgHalo = ctx.createRadialGradient(64, 58, 12, 64, 58, 52);
    bgHalo.addColorStop(0, "rgba(6, 5, 4, 0.68)");
    bgHalo.addColorStop(0.65, "rgba(6, 5, 4, 0.24)");
    bgHalo.addColorStop(1, "rgba(6, 5, 4, 0)");
    ctx.fillStyle = bgHalo;
    ctx.beginPath();
    ctx.arc(64, 58, 52, 0, Math.PI * 2);
    ctx.fill();

    // Slender antique-gold pin needle pointing down to exact terrain spot
    ctx.beginPath();
    ctx.moveTo(59, 86);
    ctx.lineTo(69, 86);
    ctx.lineTo(64, 118);
    ctx.closePath();
    ctx.fillStyle = "#e0bc68";
    ctx.fill();
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = "rgba(8, 7, 5, 0.96)";
    ctx.stroke();

    // Sleek dark-iron + antique-gold diamond micro-badge
    ctx.save();
    ctx.translate(64, 56);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#18130e";
    ctx.strokeStyle = "rgba(8, 7, 5, 0.98)";
    ctx.lineWidth = 7.5;
    ctx.fillRect(-29, -29, 58, 58);
    ctx.strokeRect(-29, -29, 58, 58);

    // Subtle colored metallic sheen
    var sheen = ctx.createLinearGradient(-26, -26, 26, 26);
    sheen.addColorStop(0, "rgba(255, 236, 190, 0.16)");
    sheen.addColorStop(1, "rgba(0, 0, 0, 0.30)");
    ctx.fillStyle = sheen;
    ctx.fillRect(-26, -26, 52, 52);

    // Fine category-accented gold rim
    ctx.strokeStyle = meta.color;
    ctx.lineWidth = 3.8;
    ctx.strokeRect(-25.5, -25.5, 51, 51);
    ctx.restore();

    ctx.fillStyle = meta.color;
    ctx.font = "900 32px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(meta.symbol, 64, 57);

    var tex = configureSharpTexture(canvas, true);
    userPinTextureCache[key] = tex;
    return tex;
  }

  function makeUserPinSprite(pin) {
    var tex = getCachedUserPinTexture(pin.type);
    var sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthTest: false
    }));
    var mapPos = gameToMapPosition([pin.x, pin.y, pin.z], 1.8);
    sprite.position.copy(mapPos);
    sprite.renderOrder = 18;
    sprite.userData.floorAware = true;
    sprite.userData.isUserPin = true;
    sprite.userData.targetPx = 32;
    sprite.userData.pinId = pin.id;
    sprite.userData.pinData = pin;
    sprite.userData.mapHeight = mapPos.y;
    sprite.userData.mapX = mapPos.x;
    sprite.userData.mapZ = mapPos.z;
    return sprite;
  }

  function updateUserPinMarkerScales() {
    if (!userPinSprites.length) return;
    for (var i = 0; i < userPinSprites.length; i++) {
      var sp = userPinSprites[i];
      var sz = computeMarkerWorldScale(sp.position, sp.userData.targetPx || 32, false);
      sp.scale.set(sz, sz, 1);
    }
  }

  function renderUserPins() {
    clearUserPinMeshes();
    updatePinsUiCounts();
    if (!meshes.length) {
      requestRender();
      return;
    }
    var currentPins = getCurrentMapPins();
    if (!currentPins.length) {
      requestRender();
      return;
    }
    userPinGroup = new THREE.Object3D();
    userPinGroup.visible = pinsVisible;
    for (var i = 0; i < currentPins.length; i++) {
      var sprite = makeUserPinSprite(currentPins[i]);
      userPinGroup.add(sprite);
      userPinSprites.push(sprite);
    }
    scene.add(userPinGroup);
    updateUserPinMarkerScales();
    updateIndoorMarkerVisibility();
    requestRender();
  }

  function positionFloatingPopover(el, anchorX, anchorY) {
    if (!el) return;
    el.classList.remove("hidden");
    var vw = Math.max(1, viewport.clientWidth || window.innerWidth);
    var vh = Math.max(1, viewport.clientHeight || window.innerHeight);
    var rect = el.getBoundingClientRect();
    var w = rect.width || 220;
    var h = rect.height || 66;
    var left = anchorX - w * 0.5;
    var top = anchorY - h - 18;
    if (top < 54) {
      top = anchorY + 22;
    }
    // Keep clear of native top-right Fullscreen/Restore button (~108x48)
    if (top < 54 && left + w > vw - 112) {
      left = vw - 112 - w;
    }
    left = Math.max(10, Math.min(vw - w - 10, left));
    top = Math.max(10, Math.min(vh - h - 64, top));
    el.style.left = Math.round(left) + "px";
    el.style.top = Math.round(top) + "px";
  }

  function closePinPopovers() {
    var wasOpen = false;
    if (pinCreateMenu && !pinCreateMenu.classList.contains("hidden")) {
      pinCreateMenu.classList.add("hidden");
      wasOpen = true;
    }
    if (pinInfoCard && !pinInfoCard.classList.contains("hidden")) {
      pinInfoCard.classList.add("hidden");
      wasOpen = true;
    }
    if (markerInfoCard && !markerInfoCard.classList.contains("hidden")) {
      markerInfoCard.classList.add("hidden");
      wasOpen = true;
    }
    pendingPinDraft = null;
    activeInfoPinId = null;
    activeInfoMarker = null;
    if (wasOpen) requestRender();
    return wasOpen;
  }

  function pickPinCoordinateAtScreen(clientX, clientY) {
    var rect = renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;

    // 1. Snap to exact player position if long-pressing near player red dot
    if (playerOnCurrentMap && lastPlayerMapPosition && playerMarker && playerGroup && playerGroup.visible) {
      var proj = playerMarker.position.clone().project(camera);
      if (proj.z >= -1 && proj.z <= 1) {
        var px = rect.left + (proj.x * 0.5 + 0.5) * rect.width;
        var py = rect.top + (-proj.y * 0.5 + 0.5) * rect.height;
        if (Math.hypot(clientX - px, clientY - py) <= 36) {
          return {
            x: lastPlayerMapPosition.x,
            y: lastPlayerMapPosition.z,
            z: lastPlayerMapPosition.y
          };
        }
      }
    }

    // 2. Raycast against terrain meshes (skipping roof triangles hidden by indoorCut)
    if (meshes.length) {
      pinPointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pinPointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      pinRaycaster.setFromCamera(pinPointerNdc, camera);
      var hits = pinRaycaster.intersectObjects(meshes, false);
      for (var i = 0; i < hits.length; i++) {
        if (!pointIsCutAway(hits[i].point)) {
          var pt = hits[i].point;
          // Reverse gameToMapPosition([gx, gy, gz]) => (gx, gz, gy)
          return { x: pt.x, y: pt.z, z: pt.y };
        }
      }
    }

    // 3. Fallback to player exact position when long-pressing empty void
    if (playerOnCurrentMap && lastPlayerMapPosition) {
      return {
        x: lastPlayerMapPosition.x,
        y: lastPlayerMapPosition.z,
        z: lastPlayerMapPosition.y
      };
    }
    return null;
  }

  function hitTestAllMarkersAtScreen(clientX, clientY) {
    var rect = renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    var best = null;
    var bestScore = Infinity;
    var i, sp, proj, sx, sy, d, score;

    // 1. User pins (26px finger-friendly hit radius, slight priority tie-breaker)
    if (pinsVisible && userPinGroup && userPinGroup.visible && userPinSprites.length) {
      for (i = 0; i < userPinSprites.length; i++) {
        sp = userPinSprites[i];
        proj = sp.position.clone().project(camera);
        if (proj.z < -1 || proj.z > 1) continue;
        sx = rect.left + (proj.x * 0.5 + 0.5) * rect.width;
        sy = rect.top + (-proj.y * 0.5 + 0.5) * rect.height;
        d = Math.hypot(clientX - sx, clientY - sy);
        if (d <= 26) {
          score = d - 2;
          if (score < bestScore) {
            bestScore = score;
            best = { hitType: "pin", pin: sp.userData.pinData, sprite: sp, screenX: sx, screenY: sy };
          }
        }
      }
    }

    // 2. All visible map markers (decoupled 24px screen-space hit radius)
    for (i = 0; i < interactiveMarkerSprites.length; i++) {
      sp = interactiveMarkerSprites[i];
      if (!sp || !sp.userData || !sp.userData.markerMeta) continue;
      if (sp.parent && !sp.parent.visible) continue;
      if (sp.material && sp.material.opacity < 0.16) continue;
      proj = sp.position.clone().project(camera);
      if (proj.z < -1 || proj.z > 1) continue;
      sx = rect.left + (proj.x * 0.5 + 0.5) * rect.width;
      sy = rect.top + (-proj.y * 0.5 + 0.5) * rect.height;
      d = Math.hypot(clientX - sx, clientY - sy);
      if (d <= 24) {
        // Slightly prefer same-floor non-faded markers if overlapping
        score = d + (sp.material && sp.material.opacity < 0.5 ? 3 : 0);
        if (score < bestScore) {
          bestScore = score;
          best = {
            hitType: "marker",
            meta: sp.userData.markerMeta,
            sprite: sp,
            screenX: sx,
            screenY: sy
          };
        }
      }
    }

    return best;
  }

  function markerCategoryLabel(kind, entry) {
    if (kind === "bonfire") return entry && entry.primal ? "始源篝火" : "篝火";
    if (kind === "npc") return "NPC";
    if (kind === "secret") {
      if (entry && entry.type === "pharros") return "法洛斯机关";
      if (entry && entry.type === "breakable") return "可破坏暗道";
      return "隐藏门";
    }
    if (kind === "weapon") return "武器/盾牌";
    if (kind === "ring") return "戒指";
    if (kind === "spell") return (entry && entry.school) ? entry.school : "法术";
    if (kind === "item") return "关键道具";
    if (kind === "important") return (entry && entry.type) ? entry.type : "重要收集";
    return "标记";
  }

  function markerDoneActionLabels(kind) {
    if (kind === "bonfire") return ["标记已点燃", "取消已点燃"];
    if (kind === "secret") return ["标记已发现", "取消已发现"];
    return ["标记已拾取", "取消已拾取"];
  }

  function showMarkerInfoCard(hit) {
    if (!hit || !hit.meta || !markerInfoCard || !markerInfoTitle) return;
    closePinPopovers();
    var meta = hit.meta;
    var entry = meta.entry;
    var kind = meta.kind;
    var mapKey = meta.mapKey;
    var completed = collectibleCompleted(mapKey, kind, entry);
    var autoDone = collectibleAutoCompleted(mapKey, kind, entry);

    activeInfoMarker = {
      mapKey: mapKey,
      kind: kind,
      entry: entry,
      position: hit.sprite ? hit.sprite.position.clone() : gameToMapPosition(entry.p, 1.8)
    };

    if (markerInfoBadge) {
      markerInfoBadge.textContent = markerCategoryLabel(kind, entry);
      markerInfoBadge.className = "marker-card-badge " + (completed ? "completed" : kind);
    }
    markerInfoTitle.textContent = localizedCollectibleValue(entry, "name") || entry.name || "未命名标记";

    var metaParts = [];
    if (kind === "secret") {
      var act = localizedCollectibleValue(entry, "action");
      if (act) metaParts.push(act);
    } else if (kind === "npc") {
      var role = localizedCollectibleValue(entry, "role");
      if (role) metaParts.push(role);
    } else if (kind === "important") {
      if (entry.precision === "area") metaParts.push("区域来源提示");
      else metaParts.push("精确拾取点");
    } else {
      var src = localizedCollectibleValue(entry, "source");
      if (src) metaParts.push(src);
    }
    if (completed) {
      metaParts.push(completedStatusText(kind) + (autoDone ? " · 自动识别" : ""));
    }
    if (markerInfoMeta) {
      markerInfoMeta.textContent = metaParts.join(" · ");
    }

    var hintText = localizedCollectibleValue(entry, "hint") || entry.note || "";
    if (markerInfoHint) {
      if (hintText) {
        markerInfoHint.textContent = hintText;
        markerInfoHint.classList.remove("hidden");
      } else {
        markerInfoHint.textContent = "";
        markerInfoHint.classList.add("hidden");
      }
    }

    if (markerToggleDoneBtn) {
      if (kind === "npc") {
        markerToggleDoneBtn.classList.add("hidden");
      } else {
        var labels = markerDoneActionLabels(kind);
        markerToggleDoneBtn.textContent = completed ? labels[1] : labels[0];
        markerToggleDoneBtn.classList.remove("hidden");
        markerToggleDoneBtn.classList.toggle("done", completed);
        markerToggleDoneBtn.classList.toggle("primary", !completed);
      }
    }

    positionFloatingPopover(markerInfoCard, hit.screenX, hit.screenY);
    requestRender();
  }

  function showPinCreateMenuAt(clientX, clientY) {
    closePinPopovers();
    var coord = pickPinCoordinateAtScreen(clientX, clientY);
    if (!coord) return;
    pendingPinDraft = {
      mapId: currentActiveMapId(),
      x: coord.x,
      y: coord.y,
      z: coord.z
    };
    positionFloatingPopover(pinCreateMenu, clientX, clientY);
    requestRender();
  }

  function createUserPin(type) {
    if (!pendingPinDraft) return;
    var pin = {
      id: "pin_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      mapId: pendingPinDraft.mapId,
      type: pinTypeMeta[type] ? type : "memo",
      x: Math.round(pendingPinDraft.x * 100) / 100,
      y: Math.round(pendingPinDraft.y * 100) / 100,
      z: Math.round(pendingPinDraft.z * 100) / 100,
      createdAt: Date.now()
    };
    userPins.push(pin);
    if (!pinsVisible) {
      pinsVisible = true;
      localStorage.setItem("ds2-pocket-pins-visible", "true");
    }
    saveUserPins();
    closePinPopovers();
    renderUserPins();
  }

  function showPinInfoCard(hit) {
    if (!hit || !hit.pin || !pinInfoCard || !pinInfoTitle) return;
    closePinPopovers();
    activeInfoPinId = hit.pin.id;
    var meta = pinTypeMeta[hit.pin.type] || pinTypeMeta.memo;
    var curEntry = recommendedRoute[currentRouteIndex];
    var regionLabel = curEntry ? cleanRegionName(curEntry.label) : "当前区域";
    pinInfoTitle.textContent = meta.label + " · " + regionLabel;
    positionFloatingPopover(pinInfoCard, hit.screenX, hit.screenY);
    requestRender();
  }

  function deleteUserPinById(pinId) {
    if (!pinId) return;
    var next = userPins.filter(function (p) { return p.id !== pinId; });
    if (next.length !== userPins.length) {
      userPins = next;
      saveUserPins();
    }
    closePinPopovers();
    renderUserPins();
  }

  function clearCurrentMapPins() {
    var next = userPins.filter(function (p) { return !pinMatchesCurrentMap(p); });
    if (next.length !== userPins.length) {
      userPins = next;
      saveUserPins();
    }
    closePinPopovers();
    resetClearPinsConfirm();
    renderUserPins();
  }

  function buildCreaseEdges(meshList) {
    if (creaseLines) {
      scene.remove(creaseLines);
      if (creaseLines.geometry && creaseLines.geometry.dispose) {
        creaseLines.geometry.dispose();
      }
      creaseLines = null;
    }
    if (!meshList || !meshList.length) return;

    var cosThreshold = Math.cos(28 * Math.PI / 180); // ~0.8829
    var edgeMap = Object.create(null);
    var segCoords = [];

    function vKey(x, y, z) {
      return Math.round(x * 20) + "," + Math.round(y * 20) + "," + Math.round(z * 20);
    }

    function pushEdge(ax, ay, az, ka, bx, by, bz, kb, nx, ny, nz) {
      if (ka === kb) return;
      var key = ka < kb ? (ka + "|" + kb) : (kb + "|" + ka);
      var rec = edgeMap[key];
      if (!rec) {
        edgeMap[key] = {
          ax: ax, ay: ay, az: az,
          bx: bx, by: by, bz: bz,
          nx: nx, ny: ny, nz: nz,
          count: 1,
          sharp: false
        };
      } else {
        rec.count += 1;
        if (!rec.sharp) {
          var dot = rec.nx * nx + rec.ny * ny + rec.nz * nz;
          if (Math.abs(dot) < cosThreshold || rec.count > 2) {
            rec.sharp = true;
          }
        }
      }
    }

    for (var m = 0; m < meshList.length; m++) {
      var posAttr = meshList[m].geometry && meshList[m].geometry.attributes && meshList[m].geometry.attributes.position;
      if (!posAttr || !posAttr.array) continue;
      var arr = posAttr.array;
      for (var i = 0; i + 8 < arr.length; i += 9) {
        var ax = arr[i],     ay = arr[i + 1], az = arr[i + 2];
        var bx = arr[i + 3], by = arr[i + 4], bz = arr[i + 5];
        var cx = arr[i + 6], cy = arr[i + 7], cz = arr[i + 8];
        var abx = bx - ax, aby = by - ay, abz = bz - az;
        var acx = cx - ax, acy = cy - ay, acz = cz - az;
        var nx = aby * acz - abz * acy;
        var ny = abz * acx - abx * acz;
        var nz = abx * acy - aby * acx;
        var nLen = Math.sqrt(nx * nx + ny * ny + nz * nz);
        if (nLen < 1e-6) continue;
        nx /= nLen; ny /= nLen; nz /= nLen;

        var ka = vKey(ax, ay, az);
        var kb = vKey(bx, by, bz);
        var kc = vKey(cx, cy, cz);
        pushEdge(ax, ay, az, ka, bx, by, bz, kb, nx, ny, nz);
        pushEdge(bx, by, bz, kb, cx, cy, cz, kc, nx, ny, nz);
        pushEdge(cx, cy, cz, kc, ax, ay, az, ka, nx, ny, nz);
      }
    }

    var keys = Object.keys(edgeMap);
    for (var k = 0; k < keys.length; k++) {
      var e = edgeMap[keys[k]];
      if (e.sharp || e.count === 1) {
        segCoords.push(e.ax, e.ay, e.az, e.bx, e.by, e.bz);
      }
    }
    if (!segCoords.length) return;

    var lineGeo = new THREE.BufferGeometry();
    lineGeo.addAttribute("position", new THREE.BufferAttribute(new Float32Array(segCoords), 3));
    creaseLines = new THREE.LineSegments(lineGeo, creaseMaterial);
    creaseLines.renderOrder = 2;
    scene.add(creaseLines);
  }

  function collectibleCompleted(mapKey, kind, entry) {
    if (kind === "npc") return false;
    return completedCollectibles[collectibleEntryKey(mapKey, kind, entry)] === true;
  }

  function collectibleAutoCompleted(mapKey, kind, entry) {
    return autoCompletedCollectibles[collectibleEntryKey(mapKey, kind, entry)] === true;
  }

  function completedStatusText(kind) {
    var keys = {
      bonfire: ["bonfireCompleted", "已点燃"],
      item: ["itemCompleted", "已获得"],
      weapon: ["itemCompleted", "已获得"],
      ring: ["itemCompleted", "已获得"],
      spell: ["spellCompleted", "已获得"],
      npc: ["npcCompleted", "已见过"],
      secret: ["secretCompleted", "已发现"]
    };
    var value = keys[kind] || keys.weapon;
    return tr(value[0], value[1]);
  }

  function toggleCollectibleCompleted(mapKey, kind, entry) {
    var stateKey = collectibleEntryKey(mapKey, kind, entry);
    if (completedCollectibles[stateKey]) {
      delete completedCollectibles[stateKey];
      delete autoCompletedCollectibles[stateKey];
      manualIncompleteCollectibles[stateKey] = true;
    } else {
      completedCollectibles[stateKey] = true;
      delete autoCompletedCollectibles[stateKey];
      delete manualIncompleteCollectibles[stateKey];
    }
    saveCompletedCollectibles();
    var previousScroll = itemPanel.scrollTop;
    renderImportantItems(currentRouteIndex);
    itemPanel.scrollTop = previousScroll;
  }

  function markCollectibleAutomatically(mapKey, kind, entry) {
    var stateKey = collectibleEntryKey(mapKey, kind, entry);
    if (manualIncompleteCollectibles[stateKey] || completedCollectibles[stateKey]) return false;
    completedCollectibles[stateKey] = true;
    autoCompletedCollectibles[stateKey] = true;
    return true;
  }

  function restoreObservedItemHistory() {
    // Upgrade the old profile without turning manual ticks, NPC proximity,
    // shared stacks or ambiguous item-ID aliases into ownership evidence.
    var maps = window.DS2Collectibles && window.DS2Collectibles.maps;
    if (!maps) return;
    var changed = false;
    Object.keys(maps).forEach(function (mapKey) {
      ["item", "weapon", "ring", "spell"].forEach(function (kind) {
        var category = {item:"items", weapon:"weapons", ring:"rings", spell:"spells"}[kind];
        (maps[mapKey][category] || []).forEach(function (entry) {
          if (entry.autoTrack === false || !entry.itemIds || entry.itemIds.length !== 1) return;
          var key = collectibleEntryKey(mapKey, kind, entry);
          if (completedCollectibles[key] === true && autoCompletedCollectibles[key] === true) {
            if (acquiredItemIds[String(entry.itemIds[0])] !== true) changed = true;
            acquiredItemIds[String(entry.itemIds[0])] = true;
          }
        });
      });
    });
    if (changed) saveCompletedCollectibles();
  }

  function updateAutoProgress(message, observedOnly) {
    var firstUpdate = !autoProgressAvailable;
    var previousItemCount = autoProgressItemCount;
    var previousBonfireCount = autoProgressBonfireCount;
    if (!observedOnly) autoProgressAvailable = true;
    var itemIds = Object.create(null);
    var bonfireIds = Object.create(null);
    (message.itemIds || []).forEach(function (value) {
      var id = Number(value);
      if (Number.isInteger(id) && id >= 1000000 && id <= 80000000) itemIds[String(id)] = true;
    });
    (message.bonfireIds || []).forEach(function (value) { bonfireIds[String(Number(value))] = true; });
    autoProgressItemCount = Object.keys(itemIds).length;
    autoProgressBonfireCount = Object.keys(bonfireIds).length;

    var historyChanged = false;
    Object.keys(itemIds).forEach(function (id) {
      if (acquiredItemIds[id] !== true) historyChanged = true;
      acquiredItemIds[id] = true;
    });
    var changed = false;
    if (window.DS2Collectibles && window.DS2Collectibles.maps) {
      Object.keys(window.DS2Collectibles.maps).forEach(function (mapKey) {
        var collection = window.DS2Collectibles.maps[mapKey];
        ["item", "weapon", "ring", "spell"].forEach(function (kind) {
          var entries = kind === "item"
            ? collection.items
            : kind === "weapon"
              ? collection.weapons
              : kind === "ring"
                ? collection.rings
                : collection.spells;
          (entries || []).forEach(function (entry) {
            if (entry.autoTrack === false) return;
            var owned = (entry.itemIds || []).some(function (itemId) {
              return acquiredItemIds[String(Number(itemId))] === true;
            });
            if (owned) changed = markCollectibleAutomatically(mapKey, kind, entry) || changed;
          });
        });
        (collection.bonfires || []).forEach(function (entry) {
          if (Number(entry.param) > 0 && bonfireIds[String(Number(entry.param))]) {
            changed = markCollectibleAutomatically(mapKey, "bonfire", entry) || changed;
          }
        });
      });
    }

    Object.keys(importantItems).forEach(function (mapKey) {
      importantItems[mapKey].items.forEach(function (entry) {
        if (!entry.itemIdGroups || !entry.itemIdGroups.length) return;
        var owned = entry.itemIdGroups.every(function (group) {
          return group.some(function (id) { return acquiredItemIds[String(id)] === true; });
        });
        if (owned) changed = markCollectibleAutomatically(mapKey, "important", entry) || changed;
      });
    });

    if (changed || historyChanged) saveCompletedCollectibles();
    if ((changed || firstUpdate || previousItemCount !== autoProgressItemCount ||
        previousBonfireCount !== autoProgressBonfireCount) && meshes.length) renderImportantItems(currentRouteIndex);
  }

  function detectNearbyAutoProgress(position) {
    if (!position || !window.DS2Collectibles) return;
    var routeEntry = recommendedRoute[currentRouteIndex];
    var mapKey = canonicalCollectionKey(routeEntry.routeKey || String(routeEntry.source));
    var collection = generatedCollectionForKey(mapKey);
    if (!collection) return;
    var changed = false;
    var npcProgressChanged = false;
    if (!npcProgress.visitedMaps[mapKey]) {
      npcProgress.visitedMaps[mapKey] = true;
      npcProgressChanged = true;
    }
    (collection.npcs || []).forEach(function (entry) {
      if (!isNpcAvailableOnMap(mapKey, entry)) return;
      if (position.distanceTo(gameToMapPosition(entry.p, 0)) <= 14) {
        if (entry.name && !npcProgress.metNpcs[entry.name]) {
          npcProgress.metNpcs[entry.name] = true;
          npcProgressChanged = true;
        }
      }
    });
    (collection.bonfires || []).forEach(function (entry) {
      if (entry.primal && position.distanceTo(gameToMapPosition(entry.p, 0)) <= 6) {
        changed = markCollectibleAutomatically(mapKey, "bonfire", entry) || changed;
      }
    });
    if (npcProgressChanged) {
      saveNpcProgress();
      renderImportantItems(currentRouteIndex);
    }
    if (!changed) return;
    saveCompletedCollectibles();
    renderImportantItems(currentRouteIndex);
  }

  function renderImportantItems(routeIndex) {
    clearImportantItems();
    var routeEntry = recommendedRoute[routeIndex];
    var key = routeEntry.routeKey || String(routeEntry.source);
    var definition = importantItems[key];
    var collectionKey = canonicalCollectionKey(key);
    var generated = generatedCollectionForKey(key);
    var secrets = generatedSecretsForKey(key);
    if (collectibleRouteTarget && collectibleRouteTarget.mapKey === collectionKey &&
      collectibleCompleted(collectionKey, collectibleRouteTarget.kind, collectibleRouteTarget.entry)) {
      clearCollectibleNavigation(true);
    }
    itemButton.classList.toggle("active", itemVisible);
    bonfireButton.classList.toggle("active", bonfireVisible);
    weaponButton.classList.toggle("active", weaponVisible);
    ringButton.classList.toggle("active", ringVisible);
    spellButton.classList.toggle("active", spellVisible);
    npcButton.classList.toggle("active", npcVisible);
    secretButton.classList.toggle("active", secretVisible);

    var mapSize = bounds.size(new THREE.Vector3());
    var largestDimension = Math.max(mapSize.x, mapSize.y, mapSize.z);
    var lift = Math.max(1.4, Math.min(5, largestDimension * 0.006));
    var markerSize = Math.max(4.5, Math.min(17, largestDimension * 0.027));

    if (definition) {
      itemGroup = new THREE.Object3D();
      itemGroup.visible = itemVisible;
      definition.items.filter(function (entry) { return !!entry.p; }).forEach(function (entry) {
        var markerEntry = Object.assign({}, entry, {
          collectibleCompleted: collectibleCompleted(collectionKey, "important", entry)
        });
        var sprite = makeItemMarker(gameToMapPosition(entry.p, lift), markerSize, markerEntry);
        sprite.userData.collectibleCompleted = markerEntry.collectibleCompleted;
        sprite.userData.markerMeta = { mapKey: collectionKey, kind: "important", entry: entry };
        interactiveMarkerSprites.push(sprite);
        itemGroup.add(sprite);
      });
      scene.add(itemGroup);
    }

    function makeGeneratedGroup(entries, visible, marker) {
      var group = new THREE.Object3D();
      group.visible = visible;
      (entries || []).forEach(function (entry) {
        var completed = collectibleCompleted(collectionKey, marker, entry);
        var markerEntry = {
          marker: marker,
          collectibleCompleted: completed,
          school: entry.school,
          schoolEn: entry.schoolEn
        };
        var scaleFactor = marker === "bonfire" ? 0.92 : 0.76;
        var sprite = makeItemMarker(gameToMapPosition(entry.p, lift), markerSize * scaleFactor, markerEntry);
        sprite.userData.collectibleCompleted = completed;
        sprite.userData.collectibleKey = collectibleEntryKey(collectionKey, marker, entry);
        sprite.userData.markerMeta = { mapKey: collectionKey, kind: marker, entry: entry };
        interactiveMarkerSprites.push(sprite);
        group.add(sprite);
      });
      scene.add(group);
      return group;
    }

    function makeSecretGroup(entries, visible) {
      var group = new THREE.Object3D();
      group.visible = visible;
      (entries || []).forEach(function (entry) {
        var completed = collectibleCompleted(collectionKey, "secret", entry);
        var style = itemMarkerStyle({ marker: "secret", secretType: entry.type, collectibleCompleted: completed });
        var center = gameToMapPosition(entry.p, lift * 0.55);
        var sprite = makeItemMarker(center.clone().add(new THREE.Vector3(0, lift * 0.55, 0)), markerSize * 0.74, {
          marker: "secret",
          secretType: entry.type,
          collectibleCompleted: completed
        });
        sprite.userData.collectibleCompleted = completed;
        sprite.userData.collectibleKey = collectibleEntryKey(collectionKey, "secret", entry);
        sprite.userData.markerMeta = { mapKey: collectionKey, kind: "secret", entry: entry };
        interactiveMarkerSprites.push(sprite);
        group.add(sprite);

        var yaw = Number(entry.yaw || 0) * Math.PI / 180;
        var direction = new THREE.Vector3(Math.cos(yaw), 0, Math.sin(yaw));
        var side = new THREE.Vector3(-direction.z, 0, direction.x);
        var lineLength = Math.max(4.5, Math.min(11, markerSize * 1.35));
        var wingLength = lineLength * 0.22;
        var start = center.clone().add(direction.clone().multiplyScalar(-lineLength * 0.5));
        var end = center.clone().add(direction.clone().multiplyScalar(lineLength * 0.5));
        var geometry = new THREE.Geometry();
        geometry.vertices.push(start, end);
        geometry.vertices.push(end, end.clone().add(direction.clone().multiplyScalar(-wingLength)).add(side.clone().multiplyScalar(wingLength * 0.55)));
        geometry.vertices.push(end, end.clone().add(direction.clone().multiplyScalar(-wingLength)).add(side.clone().multiplyScalar(-wingLength * 0.55)));
        geometry.vertices.push(start, start.clone().add(direction.clone().multiplyScalar(wingLength)).add(side.clone().multiplyScalar(wingLength * 0.55)));
        geometry.vertices.push(start, start.clone().add(direction.clone().multiplyScalar(wingLength)).add(side.clone().multiplyScalar(-wingLength * 0.55)));
        var line = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({
          color: style.color,
          transparent: true,
          opacity: completed ? 0.35 : 0.78,
          depthTest: false,
          depthWrite: false
        }));
        line.renderOrder = 12;
        line.userData.floorAware = true;
        line.userData.mapHeight = center.y;
        line.userData.collectibleCompleted = completed;
        line.userData.collectibleKey = collectibleEntryKey(collectionKey, "secret", entry);
        group.add(line);
      });
      scene.add(group);
      return group;
    }

    keyItemGroup = makeGeneratedGroup(generated && generated.items, itemVisible, "item");
    bonfireGroup = makeGeneratedGroup(generated && generated.bonfires, bonfireVisible, "bonfire");
    weaponGroup = makeGeneratedGroup(generated && generated.weapons, weaponVisible, "weapon");
    ringGroup = makeGeneratedGroup(generated && generated.rings, ringVisible, "ring");
    spellGroup = makeGeneratedGroup(generated && generated.spells, spellVisible, "spell");
    npcGroup = makeGeneratedGroup(filterAvailableNpcs(collectionKey, generated && generated.npcs), npcVisible, "npc");
    secretGroup = makeSecretGroup(secrets, secretVisible);
    renderCollectionPanel(definition, generated, secrets, collectionKey);
    syncCollectibleRouteRows();
    if (collectibleRouteTarget) updateCollectibleNavigation(lastPlayerMapPosition, false);
    updateIndoorMarkerVisibility();
    updateAllMarkerScales();
  }

  function localizedCollectibleValue(entry, property) {
    var englishProperty = property + "En";
    return english && entry[englishProperty] ? entry[englishProperty] : entry[property];
  }

  function formatFloorDifference(heightDifference, horizontalDistance) {
    if (!Number.isFinite(heightDifference) || Math.abs(heightDifference) <= 5 ||
        (Number.isFinite(horizontalDistance) && horizontalDistance > 35)) return "";
    var height = Math.round(Math.abs(heightDifference));
    return heightDifference > 0
      ? tr("floorAbove", "↑ 上层 {height} 米").replace("{height}", String(height))
      : tr("floorBelow", "↓ 下层 {height} 米").replace("{height}", String(height));
  }

  function formatCollectibleDistance(distance, heightDifference, horizontalDistance) {
    if (!Number.isFinite(distance)) return "";
    var base = distance >= 1000
      ? (distance / 1000).toFixed(1) + " km"
      : Math.round(distance) + " " + tr("distanceUnit", "米");
    var floor = formatFloorDifference(heightDifference, horizontalDistance);
    return floor ? base + " · " + floor : base;
  }

  function updateCollectibleDistances(force) {
    var now = Date.now();
    if (!force && now - lastCollectibleDistanceUpdate < 350) return;
    lastCollectibleDistanceUpdate = now;
    collectibleRows.forEach(function (record) {
      var distance = null;
      var heightDifference = null;
      var horizontalDistance = null;
      if (playerOnCurrentMap && lastPlayerMapPosition && record.entry.p) {
        var targetPosition = gameToMapPosition(record.entry.p, 0);
        distance = lastPlayerMapPosition.distanceTo(targetPosition);
        heightDifference = targetPosition.y - lastPlayerMapPosition.y;
        horizontalDistance = Math.hypot(
          targetPosition.x - lastPlayerMapPosition.x,
          targetPosition.z - lastPlayerMapPosition.z
        );
      }
      record.distance.textContent = formatCollectibleDistance(distance, heightDifference, horizontalDistance);
      var otherFloor = Number.isFinite(heightDifference) && Math.abs(heightDifference) > 5 &&
        Number.isFinite(horizontalDistance) && horizontalDistance <= 35;
      record.row.classList.toggle("other-floor", otherFloor);
      record.row.classList.toggle("higher-floor", otherFloor && heightDifference > 0);
      record.row.classList.toggle("lower-floor", otherFloor && heightDifference < 0);
      record.row.classList.toggle("nearby", Number.isFinite(distance) && distance <= 25 && !otherFloor);
    });
  }

  function appendCollectibleSection(kind, entries, mapKey) {
    if (!entries || !entries.length) return false;
    var section = document.createElement("div");
    section.className = "collectible-section";
    var title = document.createElement("div");
    title.className = "collectible-section-title " + kind;
    var titleKeys = { item: "keyItemSection", bonfire: "bonfireSection", weapon: "weaponSection", ring: "ringSection", spell: "spellSection", npc: "npcSection", secret: "secretSection" };
    var titleFallbacks = { item: "关键道具", bonfire: "篝火", weapon: "武器与盾牌", ring: "戒指", spell: "法术、奇迹、咒术与暗术", npc: "NPC", secret: "隐藏入口" };
    var titleKey = titleKeys[kind] || "npcSection";
    var titleFallback = titleFallbacks[kind] || "NPC";
    var completedCount = entries.filter(function (entry) {
      return collectibleCompleted(mapKey, kind, entry);
    }).length;
    title.textContent = tr(titleKey, titleFallback) + " · " + completedCount + "/" + entries.length;
    section.appendChild(title);

    entries.forEach(function (entry) {
      var row = document.createElement("div");
      row.className = "collectible-row";
      row.tabIndex = 0;
      row.setAttribute("role", "button");
      var completed = collectibleCompleted(mapKey, kind, entry);
      var automaticallyCompleted = collectibleAutoCompleted(mapKey, kind, entry);
      row.classList.toggle("completed", completed);
      row.classList.toggle("auto-completed", automaticallyCompleted);
      row.classList.toggle("drop-source", entry.sourceKind === "enemy-drop" || entry.sourceKind === "mixed-drop");
      row.classList.toggle("route-target", collectibleRouteMatches(mapKey, kind, entry));
      row.setAttribute("aria-pressed", completed ? "true" : "false");
      row.title = completed
        ? (automaticallyCompleted ? tr("unmarkAutoCompleted", "已自动识别；点击取消并停止自动重标") : tr("unmarkCompleted", "点击取消完成标记"))
        : tr("routeIncompleteCollectible", "点击生成路线；Shift+点击手动标记为已获得/已发现");
      var symbol = document.createElement("span");
      var rowStyle = itemMarkerStyle(Object.assign({}, entry, { marker: kind, collectibleCompleted: completed }));
      symbol.className = "collectible-symbol " + (entry.sourceKind ? rowStyle.className : kind);
      symbol.textContent = completed ? "✓" : entry.sourceKind ? rowStyle.symbol : kind === "item" ? "I" : kind === "weapon" ? "W" : kind === "spell" ? "S" : kind === "secret" ? "↔" : kind === "ring" || kind === "bonfire" ? "" : "N";
      if (entry.sourceKind && !completed) symbol.style.background = rowStyle.color;
      if (kind === "spell" && !completed) {
        symbol.style.background = itemMarkerStyle({ marker: "spell", schoolEn: entry.schoolEn }).color;
      }
      if (kind === "secret" && !completed) {
        symbol.style.background = itemMarkerStyle({ marker: "secret", secretType: entry.type }).color;
      }
      row.appendChild(symbol);
      var name = document.createElement("span");
      name.className = "collectible-name";
      name.textContent = localizedCollectibleValue(entry, "name");
      row.appendChild(name);
      var distance = document.createElement("span");
      distance.className = "collectible-distance";
      row.appendChild(distance);
      var meta = document.createElement("span");
      meta.className = "collectible-meta";
      var metaText = kind === "secret"
        ? localizedCollectibleValue(entry, "action")
        : kind === "npc"
        ? localizedCollectibleValue(entry, "role")
        : kind === "spell"
          ? localizedCollectibleValue(entry, "school") + " · " + localizedCollectibleValue(entry, "source")
          : localizedCollectibleValue(entry, "source");
      meta.textContent = metaText + (completed ? " · " + completedStatusText(kind) : "") +
        (automaticallyCompleted ? " · " + tr("autoDetected", "自动识别") : "");
      row.appendChild(meta);
      var hintText = localizedCollectibleValue(entry, "hint");
      if (hintText) {
        var locationHint = document.createElement("span");
        locationHint.className = "collectible-hint";
        locationHint.textContent = hintText;
        row.appendChild(locationHint);
      }
      row.addEventListener("click", function (event) {
        if (completed || event.shiftKey) toggleCollectibleCompleted(mapKey, kind, entry);
        else setCollectibleNavigation(mapKey, kind, entry);
      });
      row.addEventListener("keydown", function (event) {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        if (completed || event.shiftKey || event.key === " ") toggleCollectibleCompleted(mapKey, kind, entry);
        else setCollectibleNavigation(mapKey, kind, entry);
      });
      section.appendChild(row);
      collectibleRows.push({ row: row, distance: distance, entry: entry, mapKey: mapKey, kind: kind });
    });
    itemPanel.appendChild(section);
    return true;
  }

  function renderCollectionPanel(definition, generated, secrets, mapKey) {
    itemPanel.innerHTML = "";
    collectibleRows = [];
    var hasContent = false;

    if (itemVisible && definition) {
      hasContent = true;
      var title = document.createElement("div");
      title.className = "item-title";
      title.textContent = definition.title;
      itemPanel.appendChild(title);
      var legend = document.createElement("div");
      legend.className = "item-legend";
      legend.textContent = tr("itemLegend", "蓝＝精确拾取 · 粉＝奖杯/法术 · 橙＝稀有/支线 · D＝敌人掉落区域 · 紫＝DLC；“区域”标记不是精确拾取点");
      itemPanel.appendChild(legend);
      definition.items.forEach(function (entry) {
        var style = itemMarkerStyle(entry);
        var row = document.createElement("div");
        row.className = "item-point";
        row.classList.toggle("drop-source", entry.sourceKind === "enemy-drop" || entry.sourceKind === "mixed-drop");
        var completed = collectibleCompleted(mapKey, "important", entry);
        var automaticallyCompleted = collectibleAutoCompleted(mapKey, "important", entry);
        row.classList.toggle("completed", completed);
        row.setAttribute("aria-pressed", completed ? "true" : "false");
        row.setAttribute("data-important-id", entry.id);
        row.tabIndex = 0;
        row.setAttribute("role", "button");
        row.title = completed
          ? tr("unmarkCompleted", "点击取消完成标记")
          : entry.itemIdGroups
            ? tr("routeIncompleteCollectible", "点击生成路线；Shift+点击手动标记为已获得/已发现")
            : tr("sourceReminder", "来源/支线提示，不代表尚未获得；Shift+点击可手动标记完成");
        row.addEventListener("click", function (event) {
          if (completed || event.shiftKey) toggleCollectibleCompleted(mapKey, "important", entry);
          else if (entry.p) setCollectibleNavigation(mapKey, "important", entry);
        });
        row.addEventListener("keydown", function (event) {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          if (completed || event.shiftKey || event.key === " ") toggleCollectibleCompleted(mapKey, "important", entry);
          else if (entry.p) setCollectibleNavigation(mapKey, "important", entry);
        });
        if (entry.p) {
          row.setAttribute("data-route-identity", collectibleRouteIdentity(mapKey, "important", entry));
          row.classList.toggle("route-target", collectibleRouteMatches(mapKey, "important", entry));
        }
        var symbol = document.createElement("span");
        symbol.className = "item-symbol " + style.className;
        symbol.textContent = completed ? "✓" : style.symbol;
        row.appendChild(symbol);
        row.appendChild(document.createTextNode(entry.name + " · " + entry.type + (entry.precision === "area" ? " · " + tr("area", "区域") : "")));
        var state = document.createElement("span");
        state.className = "item-note";
        var stateParts = [];
        if (entry.sourceKind === "enemy-drop") stateParts.push(tr("enemyDropSource", "敌人掉落 · 区域来源（非固定拾取点）"));
        if (entry.sourceKind === "mixed-drop") stateParts.push(tr("mixedDropSource", "Boss魂兑换／敌人掉落 · 区域来源（非固定拾取点）"));
        if (completed) {
          stateParts.push(completedStatusText("important") + (automaticallyCompleted ? " · " + tr("autoDetected", "自动识别") : ""));
        } else if (!entry.itemIdGroups && !entry.sourceKind) {
          stateParts.push(tr("sourceReminderLabel", "来源/支线提示（非未获得状态）"));
        }
        state.textContent = stateParts.join(" · ");
        row.appendChild(state);
        if (entry.note) {
          var note = document.createElement("span");
          note.className = "item-note";
          note.textContent = entry.note;
          row.appendChild(note);
        }
        itemPanel.appendChild(row);
      });
    }

    if ((itemVisible || bonfireVisible || weaponVisible || ringVisible || spellVisible || npcVisible || secretVisible) && (generated || (secrets && secrets.length))) {
      var generatedLegend = document.createElement("div");
      generatedLegend.className = "item-legend collectible-section";
      generatedLegend.textContent = tr("collectibleLegend", "I＝关键道具 · B＝篝火 · W＝武器/盾牌 · 金环＝戒指 · S＝法术 · N＝NPC · D＝敌人掉落区域 · ↔＝隐藏入口；青＝交互 · 紫＝法洛斯 · 橙＝可破坏");
      itemPanel.appendChild(generatedLegend);
      var autoStatus = document.createElement("div");
      autoStatus.className = "auto-progress-status";
      autoStatus.textContent = autoProgressAvailable
        ? tr("autoProgressActive", "自动识别已开启") + " · " + autoProgressItemCount + " " + tr("inventoryIds", "项背包ID") +
          " · " + autoProgressBonfireCount + " " + tr("litBonfires", "处已点燃篝火")
        : tr("autoProgressWaiting", "自动识别：等待游戏数据");
      itemPanel.appendChild(autoStatus);
      var autoLimits = document.createElement("div");
      autoLimits.className = "auto-progress-status";
      autoLimits.textContent = tr("autoProgressLimits", "未打勾不等于没拿过：首次扫描前已使用、出售或存入储物箱的道具可能漏判；Shift+点击可纠正。");
      itemPanel.appendChild(autoLimits);
      hasContent = appendCollectibleSection("item", itemVisible && generated ? generated.items : [], mapKey) || hasContent;
      hasContent = appendCollectibleSection("bonfire", bonfireVisible && generated ? generated.bonfires : [], mapKey) || hasContent;
      hasContent = appendCollectibleSection("weapon", weaponVisible && generated ? generated.weapons : [], mapKey) || hasContent;
      hasContent = appendCollectibleSection("ring", ringVisible && generated ? generated.rings : [], mapKey) || hasContent;
      hasContent = appendCollectibleSection("spell", spellVisible && generated ? generated.spells : [], mapKey) || hasContent;
      hasContent = appendCollectibleSection("npc", npcVisible && generated ? filterAvailableNpcs(mapKey, generated.npcs) : [], mapKey) || hasContent;
      hasContent = appendCollectibleSection("secret", secretVisible ? secrets : [], mapKey) || hasContent;
    }

    var anyLayerVisible = itemVisible || bonfireVisible || weaponVisible || ringVisible || spellVisible || npcVisible || secretVisible;
    if (anyLayerVisible && !hasContent) {
      var unavailable = document.createElement("div");
      unavailable.className = "item-title";
      unavailable.textContent = tr("noCollectibles", "此地图在已开启分类中暂无标记");
      itemPanel.appendChild(unavailable);
    }
    itemPanel.style.display = anyLayerVisible ? "block" : "none";
    updateCollectionLayout();
    updateCollectibleDistances(true);
  }

  function navigationDiagnostics() {
    if (!navigationGraph || !navigationGraph.nodes.length) return null;
    var component = new Int32Array(navigationGraph.nodes.length);
    for (var i = 0; i < component.length; i++) component[i] = -1;
    var sizes = [];
    for (var start = 0; start < component.length; start++) {
      if (component[start] >= 0) continue;
      var componentId = sizes.length;
      var size = 0;
      var stack = [start];
      component[start] = componentId;
      while (stack.length) {
        var current = stack.pop();
        size += 1;
        var neighbors = navigationGraph.nodes[current].neighbors;
        for (var n = 0; n < neighbors.length; n++) {
          var neighborId = neighbors[n].id;
          if (component[neighborId] >= 0) continue;
          component[neighborId] = componentId;
          stack.push(neighborId);
        }
      }
      sizes.push(size);
    }

    var routeEntry = recommendedRoute[currentRouteIndex];
    var key = routeEntry.routeKey || String(routeEntry.source);
    var route = explorationRoutes[key];
    var landmarks = route ? route.points.map(function (point) {
      var position = gameToMapPosition(point.p, 0);
      var nodeId = closestNavigationNode(position);
      return {
        name: point.name,
        node: nodeId,
        component: nodeId >= 0 ? component[nodeId] : -1,
        componentSize: nodeId >= 0 ? sizes[component[nodeId]] : 0,
        snapDistance: nodeId >= 0 ? navigationGraph.nodes[nodeId].position.distanceTo(position) : null
      };
    }) : [];
    var sortedSizes = sizes.slice().sort(function (a, b) { return b - a; });
    return {
      components: sizes.length,
      largestComponents: sortedSizes.slice(0, 12),
      landmarks: landmarks
    };
  }

  function parseGeometry(arrayBuffer, using) {
    var data = new Uint8Array(arrayBuffer);
    var numModels = new Uint32Array(data.buffer.slice(0, 4))[0];
    var chunks = using.chunks || Array.apply(null, { length: numModels }).map(Number.call, Number);
    var triangleBounds = using.tris || chunks.map(function () { return null; });
    var geometries = [];

    for (var chunkIndex = 0; chunkIndex < chunks.length; chunkIndex++) {
      var i = chunks[chunkIndex];
      var range = triangleBounds[chunkIndex] || [null, null];
      var modelData = new Uint32Array(data.buffer.slice(16 * (i + 1), 16 * (i + 1) + 16));
      var trisOffset = modelData[0];
      var numTris = modelData[1] / 3;
      var vertsOffset = modelData[2];
      var numVerts = modelData[3];
      var verts = new Float32Array(data.buffer.slice(vertsOffset, vertsOffset + numVerts * 12));
      var tris = new Uint16Array(data.buffer.slice(trisOffset, trisOffset + numTris * 6));
      var start = range[0] == null ? 0 : range[0];
      var end = range[1] == null ? numTris : range[1];
      var positions = new Float32Array((end - start) * 9);

      for (var j = start; j < end; j++) {
        for (var k = 0; k < 9; k++) {
          positions[9 * (j - start) + k] = verts[3 * tris[3 * j + Math.floor(k / 3)] + k % 3];
        }
      }

      var vertexNumber = new Float32Array(positions.length / 3);
      for (var vertex = 0; vertex < vertexNumber.length; vertex++) {
        vertexNumber[vertex] = vertex % 3;
      }

      var geometry = new THREE.BufferGeometry();
      geometry.addAttribute("position", new THREE.BufferAttribute(positions, 3));
      geometry.addAttribute("vertexNumber", new THREE.BufferAttribute(vertexNumber, 1));
      geometry.computeVertexNormals();
      geometry.computeBoundingBox();
      geometries.push(geometry);
    }

    return geometries;
  }

  function loadUsing(using, token) {
    return fetch(encodeURI(using.filename))
      .then(function (response) {
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }
        return response.arrayBuffer();
      })
      .then(function (arrayBuffer) {
        if (token !== loadToken) return;
        var geometries = parseGeometry(arrayBuffer, using);
        for (var i = 0; i < geometries.length; i++) {
          var mesh = new THREE.Mesh(geometries[i], material);
          meshes.push(mesh);
          scene.add(mesh);
          bounds.union(geometries[i].boundingBox);
        }
      });
  }

  function loadMap(index) {
    index = Math.max(0, Math.min(recommendedRoute.length - 1, Number(index) || 0));
    loadToken += 1;
    var token = loadToken;
    var routeEntry = recommendedRoute[index];
    currentRouteIndex = index;
    var info = Config.ds2[routeEntry.source];
    mapSelect.value = String(index);
    localStorage.setItem("ds2-overlay-route-map-v3", String(index));
    disposeMeshes();
    var cleanLabel = cleanRegionName(routeEntry.label);
    updateRegionBadge(cleanLabel, playerOnCurrentMap ? "tracking" : "waiting");
    setStatus(tr("loading", "正在加载：") + routeEntry.label);
    notifyAndroid("onMapLoading", cleanLabel);

    Promise.all(info.using.map(function (using) { return loadUsing(using, token); }))
      .then(function () {
        if (token !== loadToken) return;
        buildCreaseEdges(meshes);
        frameCurrentMap();
        renderExplorationRoute(index);
        renderImportantItems(index);
        renderBloodstainMarker();
        renderUserPins();
        if (lastPlayerMessage) updatePlayerPosition(lastPlayerMessage, true);
        setStatus(routeEntry.label + tr("loaded", " · 已载入"));
        notifyAndroid("onMapLoaded", cleanLabel);
        requestRender();
        var routeKey = routeEntry.routeKey || String(routeEntry.source);
        var routeDefinition = explorationRoutes[routeKey];
        var itemDefinition = importantItems[routeKey];
        var collectibleDefinition = generatedCollectionForKey(routeKey);
        var secretDefinition = generatedSecretsForKey(routeKey);
        postHost("map-loaded", {
          map: routeEntry.label,
          meshCount: meshes.length,
          routePointCount: routeDefinition ? routeDefinition.points.length : 0,
          itemCount: itemDefinition ? itemDefinition.items.length : 0,
          keyItemCount: collectibleDefinition && collectibleDefinition.items ? collectibleDefinition.items.length : 0,
          bonfireCount: collectibleDefinition ? collectibleDefinition.bonfires.length : 0,
          weaponCount: collectibleDefinition ? collectibleDefinition.weapons.length : 0,
          ringCount: collectibleDefinition ? collectibleDefinition.rings.length : 0,
          spellCount: collectibleDefinition ? collectibleDefinition.spells.length : 0,
          npcCount: collectibleDefinition ? collectibleDefinition.npcs.length : 0,
          secretCount: secretDefinition.length
        });
      })
      .catch(function (error) {
        if (token !== loadToken) return;
        setStatus(tr("mapLoadFailed", "地图加载失败：") + error.message);
        notifyAndroid("onMapError", error.message || "unknown");
        postHost("map-error", { message: error.message });
      });
  }

  function populateMapList() {
    for (var i = 0; i < recommendedRoute.length; i++) {
      var option = document.createElement("option");
      option.value = String(i);
      option.textContent = recommendedRoute[i].label + " / " + Config.ds2[recommendedRoute[i].source].name;
      mapSelect.appendChild(option);
    }
  }

  function setMarkerDrawerOpen(open) {
    if (!markerDrawer || !markerDrawerButton) return;
    markerDrawer.classList.toggle("hidden", !open);
    markerDrawerButton.classList.toggle("active", !!open);
    if (!open) resetClearPinsConfirm();
    else updatePinsUiCounts();
  }

  function updateViewPresetUi() {
    if (!viewPresetButton) return;
    viewPresetButton.textContent = mapMode2D ? "平面" : "3D";
    viewPresetButton.classList.toggle("active", mapMode2D);
  }

  function setViewPreset(is2D, animate) {
    mapMode2D = !!is2D;
    localStorage.setItem("ds2-pocket-map-mode", mapMode2D ? "2d" : "3d");
    camera = mapMode2D ? orthoCamera : perspCamera;
    material.uniforms.is2D.value = mapMode2D ? 1 : 0;
    if (creaseMaterial) creaseMaterial.uniforms.is2D.value = mapMode2D ? 1 : 0;
    updateViewPresetUi();
    cameraAnim = null;
    if (mapMode2D) {
      detectIndoorMode(true);
      updateCamera(false);
    } else {
      phi = PHI_OBLIQUE;
      detectIndoorMode(true);
      if (animate) {
        phi = 0.55;
        updateCamera(false);
        animateCameraTo({ phi: PHI_OBLIQUE, duration: 240 });
      } else {
        updateCamera(false);
      }
    }
  }

  function centerOnPlayerSmooth() {
    setMarkerDrawerOpen(false);
    followPlayer = true;
    followButton.classList.toggle("active", true);
    localStorage.setItem("ds2-pocket-follow-player", "true");
    if (playerOnCurrentMap && lastPlayerMapPosition) {
      mapViewFramed = false;
      followRadiusInitialized = true;
      animateCameraTo({
        target: lastPlayerMapPosition,
        radius: clampZoomRadius(desiredFollowRadius()),
        phi: mapMode2D ? null : PHI_OBLIQUE,
        duration: 260
      });
    } else if (meshes.length) {
      phi = PHI_OBLIQUE;
      frameCurrentMap();
    }
  }

  // Mobile touch gestures: 1-finger orbit, 2-finger pinch zoom + pan, double-tap center, 450ms long-press pin
  var touchMode = 0; // 0: none, 1: single-finger rotate, 2: two-finger pinch/pan
  var touchLastX = 0;
  var touchLastY = 0;
  var touchStartX = 0;
  var touchStartY = 0;
  var touchStartTime = 0;
  var touchMoved = false;
  var pinchLastDist = 0;
  var pinchLastMidX = 0;
  var pinchLastMidY = 0;
  var lastTapTime = 0;
  var lastTapX = 0;
  var lastTapY = 0;
  var longPressTimer = null;
  var longPressRingTimer = null;
  var longPressTriggered = false;
  var popoverDismissedOnTouchStart = false;

  function hideLongPressRing() {
    if (!longPressRing) return;
    longPressRing.classList.remove("active");
    longPressRing.style.left = "-200px";
    longPressRing.style.top = "-200px";
  }

  function showLongPressRing(clientX, clientY) {
    if (!longPressRing) return;
    longPressRing.style.left = Math.round(clientX) + "px";
    longPressRing.style.top = Math.round(clientY) + "px";
    longPressRing.classList.remove("active");
    void longPressRing.offsetWidth;
    longPressRing.classList.add("active");
  }

  function cancelLongPress() {
    if (longPressRingTimer != null) {
      clearTimeout(longPressRingTimer);
      longPressRingTimer = null;
    }
    if (longPressTimer != null) {
      clearTimeout(longPressTimer);
      longPressTimer = null;
    }
    hideLongPressRing();
  }

  function touchDistance(t1, t2) {
    return Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
  }

  renderer.domElement.addEventListener("touchstart", function (event) {
    event.preventDefault();
    setMarkerDrawerOpen(false);
    popoverDismissedOnTouchStart = closePinPopovers();
    cameraAnim = null;
    cancelLongPress();
    longPressTriggered = false;
    if (event.touches.length === 1) {
      var t = event.touches[0];
      touchMode = 1;
      touchStartX = touchLastX = t.clientX;
      touchStartY = touchLastY = t.clientY;
      touchStartTime = Date.now();
      touchMoved = false;
      var pressX = t.clientX;
      var pressY = t.clientY;
      longPressRingTimer = setTimeout(function () {
        longPressRingTimer = null;
        if (touchMode === 1 && !touchMoved) {
          showLongPressRing(pressX, pressY);
        }
      }, 140);
      longPressTimer = setTimeout(function () {
        longPressTimer = null;
        hideLongPressRing();
        if (touchMode === 1 && !touchMoved) {
          longPressTriggered = true;
          lastTapTime = 0;
          showPinCreateMenuAt(pressX, pressY);
        }
      }, 450);
    } else if (event.touches.length >= 2) {
      var a = event.touches[0];
      var b = event.touches[1];
      touchMode = 2;
      touchMoved = true;
      pinchLastDist = touchDistance(a, b);
      pinchLastMidX = (a.clientX + b.clientX) * 0.5;
      pinchLastMidY = (a.clientY + b.clientY) * 0.5;
    }
  }, { passive: false });

  renderer.domElement.addEventListener("touchmove", function (event) {
    event.preventDefault();
    if (longPressTriggered) return;
    if (touchMode === 1 && event.touches.length === 1) {
      var t = event.touches[0];
      var dx = t.clientX - touchLastX;
      var dy = t.clientY - touchLastY;
      touchLastX = t.clientX;
      touchLastY = t.clientY;
      if (!touchMoved && Math.hypot(t.clientX - touchStartX, t.clientY - touchStartY) >= 10) {
        touchMoved = true;
        cancelLongPress();
      }
      if (touchMoved && (dx || dy)) {
        mapViewFramed = false;
        if (mapMode2D) {
          if (followPlayer) setFollowPlayer(false, false, false);
          var worldPerPx = (2 * radius * ORTHO_TAN_HALF_FOV) / Math.max(1, viewport.clientHeight);
          target.x -= dx * worldPerPx;
          target.z -= dy * worldPerPx;
        } else {
          if (followGameView) setFollowGameView(false, false, false);
          theta += dx * 0.0068;
          phi = Math.max(0.12, Math.min(1.48, phi - dy * 0.0055));
        }
        updateCamera(false);
      }
    } else if (event.touches.length >= 2) {
      cancelLongPress();
      var a = event.touches[0];
      var b = event.touches[1];
      var dist = touchDistance(a, b);
      var midX = (a.clientX + b.clientX) * 0.5;
      var midY = (a.clientY + b.clientY) * 0.5;
      if (touchMode !== 2) {
        touchMode = 2;
        touchMoved = true;
        pinchLastDist = dist;
        pinchLastMidX = midX;
        pinchLastMidY = midY;
        return;
      }
      var changed = false;
      if (pinchLastDist > 12 && dist > 12) {
        var ratio = pinchLastDist / dist;
        if (Math.abs(ratio - 1) > 0.002) {
          radius = clampZoomRadius(radius * ratio);
          updateActiveProjection();
          mapViewFramed = false;
          changed = true;
        }
      }
      var panDx = midX - pinchLastMidX;
      var panDy = midY - pinchLastMidY;
      if (Math.hypot(panDx, panDy) > 0.1) {
        if (followPlayer) setFollowPlayer(false, false, false);
        if (mapMode2D) {
          var worldPerPx2 = (2 * radius * ORTHO_TAN_HALF_FOV) / Math.max(1, viewport.clientHeight);
          target.x -= panDx * worldPerPx2;
          target.z -= panDy * worldPerPx2;
        } else {
          perspCamera.updateMatrix();
          var e = perspCamera.matrix.elements;
          var panRight = new THREE.Vector3(e[0], 0, e[2]);
          if (panRight.lengthSq() > 0.0001) panRight.normalize();
          else panRight.set(1, 0, 0);
          var panFwd = new THREE.Vector3(-e[8], 0, -e[10]);
          if (panFwd.lengthSq() < 0.0001) panFwd.set(e[4], 0, e[6]);
          if (panFwd.lengthSq() > 0.0001) panFwd.normalize();
          else panFwd.set(0, 0, -1);
          var scale = (radius / Math.max(240, viewport.clientHeight)) * 1.75;
          target.add(panRight.multiplyScalar(-panDx * scale));
          target.add(panFwd.multiplyScalar(panDy * scale));
        }
        mapViewFramed = false;
        changed = true;
      }
      pinchLastDist = dist;
      pinchLastMidX = midX;
      pinchLastMidY = midY;
      if (changed) updateCamera(false);
    }
  }, { passive: false });

  renderer.domElement.addEventListener("touchend", function (event) {
    event.preventDefault();
    cancelLongPress();
    if (touchMode === 1 && event.touches.length === 0 && !touchMoved && !longPressTriggered) {
      var now = Date.now();
      if (now - touchStartTime < 300) {
        var markerHit = hitTestAllMarkersAtScreen(touchStartX, touchStartY);
        if (markerHit) {
          lastTapTime = 0;
          if (markerHit.hitType === "pin") showPinInfoCard(markerHit);
          else showMarkerInfoCard(markerHit);
        } else if (!popoverDismissedOnTouchStart) {
          if (now - lastTapTime < 320 && Math.hypot(touchStartX - lastTapX, touchStartY - lastTapY) < 38) {
            lastTapTime = 0;
            centerOnPlayerSmooth();
          } else {
            lastTapTime = now;
            lastTapX = touchStartX;
            lastTapY = touchStartY;
          }
        }
      }
    }
    if (event.touches.length === 1) {
      var remaining = event.touches[0];
      touchMode = 1;
      touchLastX = remaining.clientX;
      touchLastY = remaining.clientY;
      touchMoved = true;
    } else if (event.touches.length === 0) {
      touchMode = 0;
      longPressTriggered = false;
      popoverDismissedOnTouchStart = false;
    }
  }, { passive: false });

  renderer.domElement.addEventListener("touchcancel", function () {
    cancelLongPress();
    touchMode = 0;
    longPressTriggered = false;
    popoverDismissedOnTouchStart = false;
  }, { passive: false });

  renderer.domElement.addEventListener("mousedown", function (event) {
    setMarkerDrawerOpen(false);
    closePinPopovers();
    cameraAnim = null;
    dragMode = event.button === 2 ? 2 : 1;
    lastX = event.clientX;
    lastY = event.clientY;
    event.preventDefault();
  });

  window.addEventListener("mousemove", function (event) {
    if (!dragMode) return;
    var dx = event.clientX - lastX;
    var dy = event.clientY - lastY;
    if (dx || dy) mapViewFramed = false;
    lastX = event.clientX;
    lastY = event.clientY;

    if (mapMode2D) {
      if (followPlayer) setFollowPlayer(false, false, false);
      var worldPerPxM = (2 * radius * ORTHO_TAN_HALF_FOV) / Math.max(1, viewport.clientHeight);
      target.x -= dx * worldPerPxM;
      target.z -= dy * worldPerPxM;
    } else if (dragMode === 1) {
      if (followGameView) setFollowGameView(false, false, false);
      theta += dx * 0.008;
      phi = Math.max(0.12, Math.min(1.48, phi - dy * 0.008));
    } else {
      if (followPlayer) setFollowPlayer(false, false, false);
      perspCamera.updateMatrix();
      var e = perspCamera.matrix.elements;
      var scale = radius / Math.max(240, viewport.clientHeight);
      target.add(new THREE.Vector3(e[0], e[1], e[2]).multiplyScalar(-dx * scale));
      target.add(new THREE.Vector3(e[4], e[5], e[6]).multiplyScalar(dy * scale));
    }
    updateCamera();
  });

  window.addEventListener("mouseup", function () { dragMode = 0; });
  renderer.domElement.addEventListener("contextmenu", function (event) { event.preventDefault(); });
  renderer.domElement.addEventListener("dblclick", function () {
    centerOnPlayerSmooth();
  });
  renderer.domElement.addEventListener("wheel", function (event) {
    radius *= Math.exp(event.deltaY * 0.001);
    radius = clampZoomRadius(radius);
    mapViewFramed = false;
    updateCamera();
    event.preventDefault();
  }, { passive: false });

  mapSelect.addEventListener("change", function () { loadMap(mapSelect.value); });
  edgeButton.addEventListener("click", function () {
    material.uniforms.edgeHighlight.value = material.uniforms.edgeHighlight.value ? 0 : 1;
    edgeButton.classList.toggle("active", !!material.uniforms.edgeHighlight.value);
    requestRender();
  });
  routeButton.addEventListener("click", function () {
    routeVisible = !routeVisible;
    localStorage.setItem("ds2-pocket-route-visible", routeVisible ? "true" : "false");
    routeButton.classList.toggle("active", routeVisible);
    if (routeVisible && !routeGroup && meshes.length) {
      renderExplorationRoute(currentRouteIndex);
    } else if (routeGroup) {
      routeGroup.visible = routeVisible;
    }
    requestRender();
  });

  function refreshCollectionPanel() {
    var routeEntry = recommendedRoute[currentRouteIndex];
    var key = routeEntry.routeKey || String(routeEntry.source);
    var generated = generatedCollectionForKey(key);
    var secrets = generatedSecretsForKey(key);
    renderCollectionPanel(importantItems[key], generated, secrets, canonicalCollectionKey(key));
    requestRender();
  }

  function setGeneratedLayerVisibility(kind, visible, persist) {
    if (kind === "bonfire") {
      bonfireVisible = visible;
      bonfireButton.classList.toggle("active", bonfireVisible);
      if (bonfireGroup) bonfireGroup.visible = bonfireVisible;
      if (persist) localStorage.setItem("ds2-pocket-bonfire-visible", bonfireVisible ? "true" : "false");
    }
    if (kind === "weapon") {
      weaponVisible = visible;
      weaponButton.classList.toggle("active", weaponVisible);
      if (weaponGroup) weaponGroup.visible = weaponVisible;
      if (persist) localStorage.setItem("ds2-pocket-weapon-visible", weaponVisible ? "true" : "false");
    }
    if (kind === "ring") {
      ringVisible = visible;
      ringButton.classList.toggle("active", ringVisible);
      if (ringGroup) ringGroup.visible = ringVisible;
      if (persist) localStorage.setItem("ds2-pocket-ring-visible", ringVisible ? "true" : "false");
    }
    if (kind === "spell") {
      spellVisible = visible;
      spellButton.classList.toggle("active", spellVisible);
      if (spellGroup) spellGroup.visible = spellVisible;
      if (persist) localStorage.setItem("ds2-pocket-spell-visible", spellVisible ? "true" : "false");
    }
    if (kind === "npc") {
      npcVisible = visible;
      npcButton.classList.toggle("active", npcVisible);
      if (npcGroup) npcGroup.visible = npcVisible;
      if (persist) localStorage.setItem("ds2-pocket-npc-visible", npcVisible ? "true" : "false");
    }
    if (kind === "secret") {
      secretVisible = visible;
      secretButton.classList.toggle("active", secretVisible);
      if (secretGroup) secretGroup.visible = secretVisible;
      if (persist) localStorage.setItem("ds2-pocket-secret-visible", secretVisible ? "true" : "false");
    }
    requestRender();
  }

  function toggleAllCollectionLayers() {
    var visible = !(itemVisible && bonfireVisible && weaponVisible && ringVisible && spellVisible && npcVisible && secretVisible);
    itemVisible = visible;
    localStorage.setItem("ds2-pocket-item-visible", visible ? "true" : "false");
    itemButton.classList.toggle("active", itemVisible);
    if (itemGroup) itemGroup.visible = itemVisible;
    if (keyItemGroup) keyItemGroup.visible = itemVisible;
    setGeneratedLayerVisibility("bonfire", visible, true);
    setGeneratedLayerVisibility("weapon", visible, true);
    setGeneratedLayerVisibility("ring", visible, true);
    setGeneratedLayerVisibility("spell", visible, true);
    setGeneratedLayerVisibility("npc", visible, true);
    setGeneratedLayerVisibility("secret", visible, true);
    refreshCollectionPanel();
  }

  itemButton.addEventListener("click", function () {
    itemVisible = !itemVisible;
    localStorage.setItem("ds2-pocket-item-visible", itemVisible ? "true" : "false");
    itemButton.classList.toggle("active", itemVisible);
    if (itemGroup) itemGroup.visible = itemVisible;
    if (keyItemGroup) keyItemGroup.visible = itemVisible;
    refreshCollectionPanel();
  });
  bonfireButton.addEventListener("click", function () {
    setGeneratedLayerVisibility("bonfire", !bonfireVisible, true);
    refreshCollectionPanel();
  });
  weaponButton.addEventListener("click", function () {
    setGeneratedLayerVisibility("weapon", !weaponVisible, true);
    refreshCollectionPanel();
  });
  ringButton.addEventListener("click", function () {
    setGeneratedLayerVisibility("ring", !ringVisible, true);
    refreshCollectionPanel();
  });
  spellButton.addEventListener("click", function () {
    setGeneratedLayerVisibility("spell", !spellVisible, true);
    refreshCollectionPanel();
  });
  npcButton.addEventListener("click", function () {
    setGeneratedLayerVisibility("npc", !npcVisible, true);
    refreshCollectionPanel();
  });
  secretButton.addEventListener("click", function () {
    setGeneratedLayerVisibility("secret", !secretVisible, true);
    refreshCollectionPanel();
  });
  if (pinsButton) {
    pinsButton.addEventListener("click", function () {
      pinsVisible = !pinsVisible;
      localStorage.setItem("ds2-pocket-pins-visible", pinsVisible ? "true" : "false");
      if (userPinGroup) userPinGroup.visible = pinsVisible;
      updatePinsUiCounts();
      if (!pinsVisible) closePinPopovers();
      requestRender();
    });
  }
  if (clearMapPinsButton) {
    clearMapPinsButton.addEventListener("click", function () {
      if (!getCurrentMapPins().length) {
        resetClearPinsConfirm();
        return;
      }
      if (clearMapPinsButton.classList.contains("confirm")) {
        clearCurrentMapPins();
      } else {
        clearMapPinsButton.classList.add("confirm");
        clearMapPinsButton.textContent = "确认清空?";
        if (clearPinsConfirmTimer != null) clearTimeout(clearPinsConfirmTimer);
        clearPinsConfirmTimer = setTimeout(resetClearPinsConfirm, 3000);
      }
    });
  }
  if (pinCreateMenu) {
    Array.prototype.forEach.call(pinCreateMenu.querySelectorAll(".pin-option"), function (btn) {
      btn.addEventListener("click", function (event) {
        event.stopPropagation();
        createUserPin(btn.getAttribute("data-pin-type") || "memo");
      });
    });
  }
  if (pinCenterBtn) {
    pinCenterBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      var targetPin = null;
      for (var i = 0; i < userPins.length; i++) {
        if (userPins[i].id === activeInfoPinId) { targetPin = userPins[i]; break; }
      }
      closePinPopovers();
      if (!targetPin) return;
      setFollowPlayer(false, false, false);
      animateCameraTo({
        target: gameToMapPosition([targetPin.x, targetPin.y, targetPin.z], 1.8),
        radius: clampZoomRadius(Math.min(radius, 60)),
        duration: 240
      });
    });
  }
  if (pinDeleteBtn) {
    pinDeleteBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      deleteUserPinById(activeInfoPinId);
    });
  }
  if (markerCenterBtn) {
    markerCenterBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      var targetPos = activeInfoMarker && activeInfoMarker.position ? activeInfoMarker.position.clone() : null;
      closePinPopovers();
      if (!targetPos) return;
      setFollowPlayer(false, false, false);
      animateCameraTo({
        target: targetPos,
        radius: clampZoomRadius(Math.min(radius, 60)),
        duration: 240
      });
    });
  }
  if (markerToggleDoneBtn) {
    markerToggleDoneBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      var current = activeInfoMarker;
      closePinPopovers();
      if (!current || current.kind === "npc") return;
      toggleCollectibleCompleted(current.mapKey, current.kind, current.entry);
      requestRender();
    });
  }
  followButton.addEventListener("click", function () {
    setFollowPlayer(!followPlayer, true, true);
  });
  viewButton.addEventListener("click", function () {
    setFollowGameView(!followGameView, true, true);
  });
  interiorButton.addEventListener("click", function () {
    setIndoorCutEnabled(!indoorCutEnabled, true);
  });
  viewPresetButton.addEventListener("click", function () {
    setViewPreset(!mapMode2D, true);
  });
  centerButton.addEventListener("click", function () {
    centerOnPlayerSmooth();
  });
  markerDrawerButton.addEventListener("click", function () {
    setMarkerDrawerOpen(markerDrawer.classList.contains("hidden"));
  });
  if (bloodstainBadge) {
    bloodstainBadge.addEventListener("click", function (event) {
      if (event.target === bloodstainClear) return;
      focusOnBloodstain();
    });
  }
  if (bloodstainClear) {
    bloodstainClear.addEventListener("click", function (event) {
      event.stopPropagation();
      setBloodstain(null);
    });
  }

  window.ds2Overlay = {
    loadMap: loadMap,
    setBloodstain: setBloodstain,
    cycleMap: function (delta) {
      var current = Number(mapSelect.value) || 0;
      var next = (current + Number(delta) + recommendedRoute.length) % recommendedRoute.length;
      loadMap(next);
    },
    reset: centerOnPlayerSmooth,
    centerOnPlayer: centerOnPlayerSmooth,
    setViewPreset: function (topDown) { setViewPreset(topDown, true); },
    setPaused: setRenderPaused,
    setFullscreen: function (fs) {
      document.body.classList.toggle("fullscreen", !!fs);
      resize();
    },
    updatePlayerPosition: updatePlayerPosition,
    updateAutoProgress: updateAutoProgress,
    setTrackingState: updateTrackingState,
    followPlayer: function (enabled) { setFollowPlayer(enabled, true, true); },
    followGameView: function (enabled) { setFollowGameView(enabled, true, true); },
    indoorCut: function (enabled) { setIndoorCutEnabled(enabled, true); },
    setWindowMode: updateHostWindowMode,
    setGamepadMode: updateGamepadMode,
    handleGamepadInput: handleGamepadInput,
    diagnostics: function () {
      return {
        mapIndex: currentRouteIndex,
        layout: {
          viewportWidth: viewport.clientWidth,
          viewportHeight: viewport.clientHeight,
          cameraAspect: perspCamera.aspect,
          mapMode2D: mapMode2D,
          itemSidebarVisible: document.body.classList.contains("has-item-sidebar")
        },
        player: {
          visible: !!(playerGroup && playerGroup.visible && playerOnCurrentMap),
          headingRadians: playerHeading,
          headingDegrees: Number.isFinite(playerHeading)
            ? ((playerHeading * 180 / Math.PI) % 360 + 360) % 360
            : null,
          directionVisible: !!(playerDirectionMarker && playerDirectionMarker.visible),
          screenRotation: playerDirectionMarker ? playerDirectionMarker.material.rotation : null,
          status: playerStatus.textContent
        },
        camera: {
          gameHeadingRadians: gameCameraHeading,
          gameHeadingDegrees: Number.isFinite(gameCameraHeading)
            ? ((gameCameraHeading * 180 / Math.PI) % 360 + 360) % 360
            : null,
          followGameView: followGameView,
          desiredTheta: theta,
          actualTheta: cameraActualTheta,
          actualPhi: cameraActualPhi,
          radius: radius,
          followingPlayer: followPlayer,
          mapViewFramed: mapViewFramed,
          overviewRadius: mapOverviewRadius,
          framing: mapFraming,
          hostWindowExpanded: hostWindowExpanded,
          expandedRangeScale: expandedRangeScale,
          avoidanceActive: cameraAvoidanceActive,
          lineOfSightClear: cameraLineOfSightClear,
          avoidanceIndex: cameraAvoidanceIndex,
          distance: camera.position.distanceTo(target),
          screenForwardAngle: gameCameraScreenAngle()
        },
        indoor: {
          enabled: indoorCutEnabled,
          active: indoorCutActive,
          evidence: indoorCutEvidence,
          ceilingDistance: indoorCeilingDistance,
          cutHeight: indoorCutHeight,
          cutRadius: indoorCutRadius,
          shaderEnabled: material.uniforms.indoorCut.value === 1
        },
        floorAwareness: floorAwarenessDiagnostics(),
        autoProgress: {
          available: autoProgressAvailable,
          inventoryIds: autoProgressItemCount,
          acquiredItemIds: Object.keys(acquiredItemIds).length,
          litBonfires: autoProgressBonfireCount,
          completed: Object.keys(completedCollectibles).length,
          automaticallyCompleted: Object.keys(autoCompletedCollectibles).length,
          manualOverrides: Object.keys(manualIncompleteCollectibles).length
        },
        secrets: {
          visible: secretVisible,
          currentMap: generatedSecretsForKey((recommendedRoute[currentRouteIndex].routeKey || String(recommendedRoute[currentRouteIndex].source))).length,
          renderedObjects: secretGroup ? secretGroup.children.length : 0
        },
        collectibleRoute: {
          active: !!collectibleRouteTarget,
          target: collectibleRouteTarget ? collectibleRouteTarget.name : null,
          pathPoints: collectibleRoutePath.length,
          navigationResolved: collectibleRoutePath.length ? collectibleRoutePath.navigationResolved !== false : null,
          renderedObjects: collectibleRouteGroup ? collectibleRouteGroup.children.length : 0
        },
        navigationNodes: navigationGraph ? navigationGraph.nodes.length : 0,
        navigation: navigationDiagnostics(),
        routeSegments: routeSegments.map(function (segment) {
          return {
            from: segment.fromIndex,
            to: segment.toIndex,
            pathPoints: segment.points.length,
            distance: segment.points.reduce(function (total, point, index) {
              return index ? total + segment.points[index - 1].distanceTo(point) : total;
            }, 0)
          };
        })
      };
    },
    setHostLocked: function (locked) {
      document.body.classList.toggle("host-locked", !!locked);
      updateCollectionLayout();
    }
  };

  populateMapList();
  loadUserPins();
  updatePinsUiCounts();
  // Backfill newly trackable rows from prior read-only observations even
  // while the game is closed. This is not a fresh live-process snapshot.
  updateAutoProgress({itemIds:[],bonfireIds:[]}, true);
  updateViewPresetUi();
  applyIndoorCutUniforms();
  setFollowPlayer(followPlayer, false, false);
  setFollowGameView(followGameView, false, false);
  if (window.chrome && window.chrome.webview) {
    window.chrome.webview.addEventListener("message", function (event) {
      var message = event.data;
      if (typeof message === "string") {
        try { message = JSON.parse(message); } catch (_) { return; }
      }
      if (!message || !message.action) return;
      if (message.action === "player-position") updatePlayerPosition(message, false);
      if (message.action === "auto-progress") updateAutoProgress(message);
      if (message.action === "tracking-state") updateTrackingState(message);
      if (message.action === "gamepad-mode") updateGamepadMode(message);
      if (message.action === "gamepad-input") handleGamepadInput(message);
      if (message.action === "window-mode") updateHostWindowMode(message);
    });
  }
  window.addEventListener("error", function (event) {
    notifyAndroid("onMapError", event.message || "script error");
    postHost("script-error", { message: event.message || tr("unknownScriptError", "未知脚本错误") });
  });
  resize();
  window.addEventListener("resize", resize);
  if (typeof ResizeObserver !== "undefined") {
    var viewportResizeObserver = new ResizeObserver(resize);
    viewportResizeObserver.observe(viewport);
  }
  notifyAndroid("onReady");
  var savedRouteValue = localStorage.getItem("ds2-overlay-route-map-v3");
  if (savedRouteValue === null) {
    var legacyRouteValue = localStorage.getItem("ds2-overlay-route-map-v2");
    if (legacyRouteValue !== null) {
      var legacyRouteIndex = Number(legacyRouteValue);
      if (legacyRouteIndex === 22) legacyRouteIndex = 26;
      else if (legacyRouteIndex === 23) legacyRouteIndex = 27;
      else if (legacyRouteIndex === 24) legacyRouteIndex = 28;
      if (Number.isFinite(legacyRouteIndex)) savedRouteValue = String(legacyRouteIndex);
    }
  }
  var savedRouteIndex = Number(savedRouteValue);
  loadMap(savedRouteValue !== null && Number.isFinite(savedRouteIndex) ? savedRouteIndex : 1);
}());
