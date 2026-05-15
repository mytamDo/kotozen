export type VocabItem = {
  topicCode: string;
  id: string;
  japanese: string;
  kanji: string;
  romaji: string;
  vietnamese: string;
};

export type TopicGroup = {
  id: string;
  name: string;
  topicCodes: string[];
};

export type TopicSummary = {
  topicCode: string;
  displayName: string;
  total: number;
  known: number;
  progress: number; // 0..1
  createdAt: number; // ms
  updatedAt: number; // ms
};

