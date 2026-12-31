export type SceneFigureKind = 'matchaCup' | 'sunCharm' | 'moonCharm' | 'envelopeCharm';

export type FireworkStyle = 'auto' | 'flower' | 'willow' | 'doublePop' | 'ring';

export interface ScenePhotoInput {
  id: string;
  src: string;
  aspect: number; // width / height (e.g. 1.5, 0.764, 1.004)
  title: string;
}

export interface SceneCallbacks {
  onSelectPhoto?: (index: number) => void;
  onCaterpillarTap?: () => void;
  onFigureTap?: (kind: SceneFigureKind) => void;
  onSkyFireworkTap?: () => void;
}

export interface KeepsakeSceneOptions {
  photos: ScenePhotoInput[];
  reducedMotion: boolean;
  callbacks?: SceneCallbacks;
}

export interface KeepsakeSceneController {
  setScrollProgress(progress: number): void; // 0..1 continuous scroll
  feedCaterpillar(): void; // drops 3D strawberry + happy wiggle + 3D stars/sparkles
  triggerFireworks(burstCount?: number, style?: FireworkStyle): void; // 3D volumetric particle fireworks
  triggerGrandShow(): void; // choreographed ~9s 5-wave 3D pyrotechnic finale show
  setSkyTapStyle(style: FireworkStyle): void; // sets style used when tapping midnight sky
  spawnWishLantern(label?: string): void; // launches a glowing 3D paper sky lantern
  dispose(): void;
}
