import type { PolyhedralSides } from '@mimiko/core';
import giD4 from '../assets/icons/gi-d4.png';
import giD6 from '../assets/icons/gi-d6.png';
import giD8 from '../assets/icons/gi-d8.png';
import giD10 from '../assets/icons/gi-d10.png';
import giD12 from '../assets/icons/gi-d12.png';
import giD20 from '../assets/icons/gi-d20.png';
import mimikoBrand from '../assets/icons/mimiko-brand.png';
import sfBard from '../assets/icons/sf-bard.png';
import sfBattery from '../assets/icons/sf-battery.png';
import sfBolt from '../assets/icons/sf-bolt.png';
import sfClose from '../assets/icons/sf-close.png';
import sfCodexDark from '../assets/icons/sf-codex-dark.png';
import sfCodexLight from '../assets/icons/sf-codex-light.png';
import sfCompass from '../assets/icons/sf-compass.png';
import sfDice from '../assets/icons/sf-dice.png';
import sfDown from '../assets/icons/sf-down.png';
import sfExpand from '../assets/icons/sf-expand.png';
import sfGrimoireOpen from '../assets/icons/sf-grimoire-open.png';
import sfHop from '../assets/icons/sf-hop.png';
import sfInteract from '../assets/icons/sf-interact.png';
import sfLeft from '../assets/icons/sf-left.png';
import sfMic from '../assets/icons/sf-mic.png';
import sfNavCtrlActive from '../assets/icons/sf-nav-ctrl-active.png';
import sfNavCtrl from '../assets/icons/sf-nav-ctrl.png';
import sfNavDeviceActive from '../assets/icons/sf-nav-device-active.png';
import sfNavDevice from '../assets/icons/sf-nav-device.png';
import sfNavPersonaActive from '../assets/icons/sf-nav-persona-active.png';
import sfNavPersona from '../assets/icons/sf-nav-persona.png';
import sfNavPovActive from '../assets/icons/sf-nav-pov-active.png';
import sfNavPov from '../assets/icons/sf-nav-pov.png';
import sfNavWorldbookActive from '../assets/icons/sf-nav-worldbook-active.png';
import sfNavWorldbook from '../assets/icons/sf-nav-worldbook.png';
import sfPaladin from '../assets/icons/sf-paladin.png';
import sfPitch from '../assets/icons/sf-pitch.png';
import sfPlus from '../assets/icons/sf-plus.png';
import sfRight from '../assets/icons/sf-right.png';
import sfSend from '../assets/icons/sf-send.png';
import sfSidebarRight from '../assets/icons/sf-sidebar-right.png';
import sfSparkleArcane from '../assets/icons/sf-sparkle-arcane.png';
import sfSparkleBrass from '../assets/icons/sf-sparkle-brass.png';
import sfTinkerer from '../assets/icons/sf-tinkerer.png';
import sfUp from '../assets/icons/sf-up.png';
import sfWaveform from '../assets/icons/sf-waveform.png';
import sfWizard from '../assets/icons/sf-wizard.png';
import sfYaw from '../assets/icons/sf-yaw.png';

export const sfIcons = {
  mimikoBrand,
  sparkleBrass: sfSparkleBrass,
  sparkleArcane: sfSparkleArcane,
  navPov: sfNavPov,
  navPovActive: sfNavPovActive,
  navCtrl: sfNavCtrl,
  navCtrlActive: sfNavCtrlActive,
  navPersona: sfNavPersona,
  navPersonaActive: sfNavPersonaActive,
  navWorldbook: sfNavWorldbook,
  navWorldbookActive: sfNavWorldbookActive,
  navDevice: sfNavDevice,
  navDeviceActive: sfNavDeviceActive,
  send: sfSend,
  dice: sfDice,
  dieD4: giD4,
  dieD6: giD6,
  dieD8: giD8,
  dieD10: giD10,
  dieD12: giD12,
  dieD20: giD20,
  mic: sfMic,
  waveform: sfWaveform,
  expand: sfExpand,
  compass: sfCompass,
  battery: sfBattery,
  up: sfUp,
  down: sfDown,
  left: sfLeft,
  right: sfRight,
  pitch: sfPitch,
  yaw: sfYaw,
  hop: sfHop,
  interact: sfInteract,
  sidebarRight: sfSidebarRight,
  grimoireOpen: sfGrimoireOpen,
  close: sfClose,
  plus: sfPlus,
  bard: sfBard,
  wizard: sfWizard,
  tinkerer: sfTinkerer,
  paladin: sfPaladin,
  codexDark: sfCodexDark,
  codexLight: sfCodexLight,
  bolt: sfBolt,
} as const;

export function getDieIcon(sides: PolyhedralSides): string {
  switch (sides) {
    case 4:
      return giD4;
    case 6:
      return giD6;
    case 8:
      return giD8;
    case 10:
      return giD10;
    case 12:
      return giD12;
    case 20:
    default:
      return giD20;
  }
}

export function getDieIconFromFormula(formula: string): string {
  const m = /d(\d+)/i.exec(formula);
  const sides = m ? Number(m[1]) : 20;
  return getDieIcon(
    sides === 4 || sides === 6 || sides === 8 || sides === 10 || sides === 12
      ? sides
      : 20
  );
}
