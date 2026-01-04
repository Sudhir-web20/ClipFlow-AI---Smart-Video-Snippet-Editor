
/* Use unique identifiers for enum members to avoid overlapping types when multiple members share the same value */
export enum TemplateType {
  REELS = 'REELS',
  SQUARE = 'SQUARE',
  SHORTS = 'SHORTS',
  HORIZONTAL = 'HORIZONTAL'
}

export interface VideoClip {
  id: string;
  start: number; // seconds
  end: number; // seconds
  label: string;
  type: 'hook' | 'highlight' | 'cta' | 'general';
}

export interface VideoMetadata {
  name: string;
  size: number;
  duration: number;
  url: string;
}

export interface AppState {
  video: VideoMetadata | null;
  clips: VideoClip[];
  selectedClipId: string | null;
  isAnalyzing: boolean;
  template: TemplateType;
  captionsEnabled: boolean;
}
