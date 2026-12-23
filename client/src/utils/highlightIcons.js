import {
  Cpu,
  MemoryStick,
  Camera,
  Aperture,
  Smartphone,
  BatteryCharging,
  HardDrive,
  Zap,
  Wifi,
  ShieldCheck,
  Package,
  Sparkles,
  Award,
  Layers,
  Ruler,
  Scale,
} from 'lucide-react';

export const HIGHLIGHT_ICON_OPTIONS = [
  { key: 'memory', label: 'RAM / Memory', Icon: MemoryStick },
  { key: 'cpu', label: 'Processor / Chip', Icon: Cpu },
  { key: 'camera', label: 'Rear Camera', Icon: Camera },
  { key: 'frontCamera', label: 'Front Camera', Icon: Aperture },
  { key: 'display', label: 'Display / Screen', Icon: Smartphone },
  { key: 'battery', label: 'Battery', Icon: BatteryCharging },
  { key: 'storage', label: 'Storage', Icon: HardDrive },
  { key: 'zap', label: 'Fast Charge / Power', Icon: Zap },
  { key: 'wifi', label: 'Connectivity / 5G', Icon: Wifi },
  { key: 'shield', label: 'Warranty / Protection', Icon: ShieldCheck },
  { key: 'package', label: 'In the Box', Icon: Package },
  { key: 'layers', label: 'Material / Build', Icon: Layers },
  { key: 'ruler', label: 'Dimensions / Size', Icon: Ruler },
  { key: 'weight', label: 'Weight', Icon: Scale },
  { key: 'award', label: 'Certification / Award', Icon: Award },
  { key: 'sparkles', label: 'Key Feature', Icon: Sparkles },
];

export function getHighlightIcon(iconKey, text = '') {
  const exact = HIGHLIGHT_ICON_OPTIONS.find((o) => o.key === iconKey);
  if (exact && iconKey && iconKey !== 'sparkles') return exact.Icon;

  // Smart fallback guess from highlight text
  const lower = (text || '').toLowerCase();
  if (/ram|memory|gb\s*ram/.test(lower)) return MemoryStick;
  if (/processor|chip|cpu|snapdragon|dimensity|octa|core|ghz/.test(lower)) return Cpu;
  if (/front camera|selfie/.test(lower)) return Aperture;
  if (/camera|mp\b|megapixel|lens|optic/.test(lower)) return Camera;
  if (/battery|mah|charge|hours/.test(lower)) return BatteryCharging;
  if (/inch|display|screen|amoled|oled|hz|resolution/.test(lower)) return Smartphone;
  if (/rom|storage|ssd|tb\b/.test(lower)) return HardDrive;
  if (/5g|wifi|wi-fi|bluetooth|connectivity/.test(lower)) return Wifi;
  if (/warranty|water|ip6|ip5|protection/.test(lower)) return ShieldCheck;
  if (/weight|gram|\bkg\b/.test(lower)) return Scale;
  return Sparkles;
}
