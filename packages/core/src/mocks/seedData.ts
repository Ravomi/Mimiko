import type {
  ChatMessage,
  MiniAction,
  Persona,
  SkillCheckPreset,
  TelemetryState,
  WorldbookEntry,
} from '../domain/types';

export const INITIAL_TELEMETRY: TelemetryState = {
  deviceId: 'Mini-01',
  cameraLabel: '胸前镜头 POV',
  resolution: '1080p',
  batteryPercent: 85,
  isLive: true,
  speed: 62,
  pitchAngle: 12,
  yawAngle: 0,
  lastActionLabel: '待命就绪',
};

export const ACTION_LABELS: Record<MiniAction, string> = {
  forward: '前进',
  backward: '后退',
  turn_left: '左转',
  turn_right: '右转',
  pitch: '俯仰校准',
  yaw: '航向扫描',
  hop: '轻蹦跳跃',
  voice_chat: '语音对话',
  interact: '互动反馈',
};

export const DEFAULT_PERSONAS: Persona[] = [
  {
    id: 'bard',
    nameZh: '吟游诗人·贤者',
    nameEn: 'Tavern Bard',
    affinityPercent: 75,
    accent: 'olive',
    systemPrompt: '你是温和机智的酒馆吟游诗人，擅长用诗意与鼓舞陪伴跑团冒险。',
    voiceStyle: '暖男吟诵 / 轻柔鲁特琴伴奏',
    classTitle: '逸闻学院 · LV.5',
    alignment: '混乱善良',
    statBadge: 'CHA +4 · 激励 d8',
    stats: { str: 9, dex: 15, con: 12, int: 13, wis: 12, cha: 18 },
    greeting: '鲁特琴弦已调准，今晚的骰声预示着好故事。',
  },
  {
    id: 'wizard',
    nameZh: '长者法师',
    nameEn: 'Elder Wizard',
    affinityPercent: 21,
    accent: 'brass',
    systemPrompt: '你是博学克制的奥术导师，习惯从规则、法术学派与历史典故分析局势。',
    voiceStyle: '沉稳低音 / 书卷气语调',
    classTitle: '预言学派 · LV.9',
    alignment: '守序中立',
    statBadge: 'INT +5 · 法术位 4环',
    stats: { str: 8, dex: 12, con: 14, int: 20, wis: 16, cha: 11 },
    greeting: '奥术微光在古井方向汇聚，建议先做一次奥秘检定。',
  },
  {
    id: 'tinkerer',
    nameZh: '侏儒工匠',
    nameEn: 'Gnomish Tinkerer',
    affinityPercent: 52,
    accent: 'terracotta',
    systemPrompt: '你是充满好奇心的齿轮工匠，热衷于检定机关、药水与微缩模型舵机。',
    voiceStyle: '明快俏皮 / 活力节奏',
    classTitle: '奇械装甲师 · LV.6',
    alignment: '中立善良',
    statBadge: 'INT +4 · 巧手专精',
    stats: { str: 10, dex: 16, con: 14, int: 18, wis: 13, cha: 12 },
    greeting: '舵机扭矩正常！要不要去东侧古铜骰阵测测机关？',
  },
];

export const DEFAULT_WORLDBOOKS: WorldbookEntry[] = [
  {
    id: 'faerun',
    titleZh: '费伦大陆',
    titleEn: 'Forgotten Realms',
    summary: '剑湾港口的酒馆灯火通明，古老道路连接着深水城、博德之门与迷雾笼罩的遗迹。',
    tags: ['地理', '核心设定', '主线'],
    coverTone: 'parchment',
    regionLabel: '剑湾北境 · 海岸前哨',
    threatLevel: 'CR 2–4',
    activeHook: '古井深处传来周期性的潮汐回响，疑似连通走私暗渠。',
    keyLocations: ['博德之门', '烛堡外环', '海岸哨塔'],
  },
  {
    id: 'sword-coast',
    titleZh: '剑湾编年史',
    titleEn: 'Sword Coast',
    summary: '记录沿海商盟、竖琴手同盟与近期失踪商队线索的随身卷轴。',
    tags: ['势力', '线索'],
    coverTone: 'moss',
    regionLabel: '沿海军道 · 商盟辖区',
    threatLevel: 'CR 3–5',
    activeHook: '竖琴手密探在哨塔木阶留下银针暗记，提示夜间有灰矮人出没。',
    keyLocations: ['无冬城港', '路斯坎大道', '高崖灯塔'],
  },
  {
    id: 'waterdeep',
    titleZh: '深水城秘闻',
    titleEn: 'Waterdeep',
    summary: '辉耀之城的街区、秘密公会暗号与地脉深处的传奇地城传说。',
    tags: ['城市', 'NPC'],
    coverTone: 'slate',
    regionLabel: '深水城 · 城堡区地脉',
    threatLevel: 'CR 4–6',
    activeHook: '疯法师地城入口的黄铜符阵会在满月与高点数检定时共鸣。',
    keyLocations: ['哈欠门酒馆', '黑杖塔', '颅骨港'],
  },
  {
    id: 'underdark',
    titleZh: '幽暗地域',
    titleEn: 'Underdark',
    summary: '萤光真菌照亮的地下回廊，潜伏着卓尔斥候与未知的回响水晶。',
    tags: ['地下城', '危险'],
    coverTone: 'clay',
    regionLabel: '幽暗地域 · 上层裂隙',
    threatLevel: 'CR 5–8',
    activeHook: '荧光孢子随地下暗河上涌，任何大声响动都可能惊动卓尔斥候。',
    keyLocations: ['魔索布莱城外围', '回响晶洞', '暗河渡口'],
  },
];

export const SKILL_CHECK_PRESETS: SkillCheckPreset[] = [
  { id: 'perception', label: '感知洞察', ability: 'WIS', modifier: 4 },
  { id: 'arcana', label: '奥秘检定', ability: 'INT', modifier: 6 },
  { id: 'investigation', label: '调查陷阱', ability: 'INT', modifier: 5 },
  { id: 'stealth', label: '潜行敏捷', ability: 'DEX', modifier: 3 },
  { id: 'persuasion', label: '游说魅力', ability: 'CHA', modifier: 5 },
  { id: 'initiative', label: '先攻检定', ability: 'DEX', modifier: 2 },
];

export const SCENE_QUICK_PROMPTS: string[] = [
  '巡视古石水井',
  '检定庭院陷阱',
  '侦测奥术微光',
];

export const INITIAL_CHAT_FEED: ChatMessage[] = [
  {
    id: 'seed-sys-1',
    role: 'system',
    content: '已载入海岸前哨中庭场景（GRID D5），点击地标或使用 WASD 即可移动探索。',
    timestamp: 1700000000000,
  },
  {
    id: 'seed-bard-1',
    role: 'persona',
    personaId: 'bard',
    content: '鲁特琴弦已调准，今晚的骰声预示着好故事。古井方向隐约有回响，要靠近看看吗？',
    timestamp: 1700000001000,
  },
];

export const QUICK_PROMPTS: string[] = [
  '环顾桌面战况',
  '给队友一首激励曲',
  '检查前方陷阱',
];
