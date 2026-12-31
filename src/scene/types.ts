export type SceneFigureKind = 'matchaCup' | 'sunCharm' | 'moonCharm' | 'envelopeCharm';

export interface ScenePhotoInput {
  id: string;
  src: string;
  aspect: number; // width / height (e.g. 1.5, 0.764, 1.098)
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
  feedCaterpillar(): void; // drops 3D strawberry + happy wiggle + 3D hearts/sparkles
  triggerFireworks(burstCount?: number): void; // 3D volumetric particle fireworks
  spawnWishLantern(label?: string): void; // launches a glowing 3D paper sky lantern
  dispose(): void;
}
