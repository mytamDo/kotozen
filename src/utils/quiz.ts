import type { VocabItem } from "../types/data";

export type QuizQuestion = {
  promptVietnamese: string;
  correctId: string;
  options: { id: string; label: string }[];
};

function randInt(maxExclusive: number): number {
  return Math.floor(Math.random() * maxExclusive);
}

function pickRandom<T>(arr: T[]): T {
  return arr[randInt(arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function displayAnswer(item: VocabItem): string {
  const kanji = item.kanji?.trim();
  if (kanji) return `${item.japanese} (${kanji})`;
  return item.japanese;
}

export function buildQuizQuestion(params: {
  topicItems: VocabItem[];
  allItems: VocabItem[];
  excludeIds?: string[];
}): QuizQuestion {
  const { topicItems, allItems, excludeIds = [] } = params;
  const excludedIds = new Set(excludeIds);
  if (allItems.length < 4) {
    throw new Error("Tổng số từ trong app phải >= 4 mới làm quiz được.");
  }
  if (topicItems.length === 0) {
    throw new Error("Chủ đề này chưa có từ nào để làm quiz.");
  }

  const preferredTopicItems = topicItems.filter(
    (item) => !excludedIds.has(item.id),
  );
  const correctPool =
    preferredTopicItems.length > 0 ? preferredTopicItems : topicItems;
  const correct = pickRandom(correctPool);

  const preferredWrongPoolSameTopic = topicItems.filter(
    (x) => x.id !== correct.id && !excludedIds.has(x.id),
  );
  const preferredWrongPoolOtherTopics = allItems.filter(
    (x) =>
      x.id !== correct.id &&
      x.topicCode !== correct.topicCode &&
      !excludedIds.has(x.id),
  );
  const fallbackWrongPoolSameTopic = topicItems.filter(
    (x) => x.id !== correct.id,
  );
  const fallbackWrongPoolOtherTopics = allItems.filter(
    (x) => x.id !== correct.id && x.topicCode !== correct.topicCode,
  );

  const wrongs: VocabItem[] = [];

  const sameTopicShuffled = shuffle(preferredWrongPoolSameTopic);
  for (const w of sameTopicShuffled) {
    if (wrongs.length >= 3) break;
    wrongs.push(w);
  }

  if (wrongs.length < 3) {
    const otherShuffled = shuffle(preferredWrongPoolOtherTopics);
    for (const w of otherShuffled) {
      if (wrongs.length >= 3) break;
      if (!wrongs.some((x) => x.id === w.id)) wrongs.push(w);
    }
  }

  if (wrongs.length < 3) {
    const sameTopicFallbackShuffled = shuffle(fallbackWrongPoolSameTopic);
    for (const w of sameTopicFallbackShuffled) {
      if (wrongs.length >= 3) break;
      if (!wrongs.some((x) => x.id === w.id)) wrongs.push(w);
    }
  }

  if (wrongs.length < 3) {
    const otherFallbackShuffled = shuffle(fallbackWrongPoolOtherTopics);
    for (const w of otherFallbackShuffled) {
      if (wrongs.length >= 3) break;
      if (!wrongs.some((x) => x.id === w.id)) wrongs.push(w);
    }
  }

  // If still not enough (edge case: lots of duplicate IDs), fallback to any remaining.
  if (wrongs.length < 3) {
    const remaining = shuffle(
      allItems.filter(
        (x) => x.id !== correct.id && !wrongs.some((w) => w.id === x.id),
      ),
    );
    for (const w of remaining) {
      if (wrongs.length >= 3) break;
      wrongs.push(w);
    }
  }

  if (wrongs.length < 3) {
    throw new Error("Không thể tạo đủ 4 đáp án. Hãy import thêm dữ liệu.");
  }

  const options = shuffle([correct, ...wrongs]).map((item) => ({
    id: item.id,
    label: displayAnswer(item),
  }));

  return {
    promptVietnamese: correct.vietnamese,
    correctId: correct.id,
    options,
  };
}
