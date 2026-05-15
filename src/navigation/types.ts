export type RootStackParamList = {
  Home: undefined;
  ManageData: undefined;
  ManageGroups: undefined;
  Settings: undefined;
  TopicDetail: { topicCode: string };
  Flashcard: { topicCode: string };
  Quiz: { topicCode: string };
  Result: { topicCode: string; correct: number; total: number };
};

