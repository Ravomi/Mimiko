import type {
  MiniAction,
  Persona,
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
  },
  {
    id: 'wizard',
    nameZh: '长者法师',
    nameEn: 'Elder Wizard',
    affinityPercent: 21,
    accent: 'brass',
    systemPrompt: '你是博学克制的奥术导师，习惯从规则、法术学派与历史典故分析局势。',
    voiceStyle: '沉稳低音 / 书卷气语调',
  },
  {
    id: 'tinkerer',
    nameZh: '侏儒工匠',
    nameEn: 'Gnomish Tinkerer',
    affinityPercent: 52,
    accent: 'terracotta',
    systemPrompt: '你是充满好奇心的齿轮工匠，热衷于检定机关、药水与微缩模型舵机。',
    voiceStyle: '明快俏皮 / 活力节奏',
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
  },
  {
    id: 'sword-coast',
    titleZh: '剑湾编年史',
    titleEn: 'Sword Coast',
    summary: '记录沿海商盟、竖琴手同盟与近期失踪商队线索的随身卷轴。',
    tags: ['势力', '线索'],
    coverTone: 'moss',
  },
  {
    id: 'waterdeep',
    titleZh: '深水城秘闻',
    titleEn: 'Waterdeep',
    summary: '辉耀之城的街区、秘密公会暗号与地脉深处的传奇地城传说。',
    tags: ['城市', 'NPC'],
    coverTone: 'slate',
  },
  {
    id: 'underdark',
    titleZh: '幽暗地域',
    titleEn: 'Underdark',
    summary: '萤光真菌照亮的地下回廊，潜伏着卓尔斥候与未知的回响水晶。',
    tags: ['地下城', '危险'],
    coverTone: 'clay',
  },
];

export const QUICK_PROMPTS: string[] = [
  '环顾桌面战况',
  '给队友一首激励曲',
  '检查前方陷阱',
];
