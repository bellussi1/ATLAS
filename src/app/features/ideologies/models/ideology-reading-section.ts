export type StudyStatus = 'unmarked' | 'mastered' | 'review';

export interface IdeologyReadingSection {
  anchor: string;
  title: string;
  minutes?: number;
  /** Canonical index group; consecutive sections sharing it are listed together. */
  group?: string;
  /** Reader self-assessment state for active recall tracking. */
  studyStatus?: StudyStatus;
}
