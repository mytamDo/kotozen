import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type { TopicGroup, TopicSummary, VocabItem } from "../types/data";
import { importDataFromCSV } from "../utils/csv";
import { STORAGE_KEYS } from "../utils/storage";

const STORAGE_KEYS_QUIZ_CORRECT = "@kotozen_quizCorrect";
const STORAGE_KEYS_QUIZ_WRONG = "@kotozen_quizWrong";

type DataState = {
  vocab: VocabItem[];
  knownIds: Record<string, true>;
  quizCorrectIds: Record<string, true>;
  quizWrongIds: Record<string, true>;
  groups: TopicGroup[];
  topicNames: Record<string, string>;
  topicMeta: Record<string, { createdAt: number; updatedAt: number }>;
  hydrated: boolean;
};

type DataActions = {
  importOverwriteFromCSV: (csvString: string) => void;
  importAppendFromCSV: (csvString: string) => void;
  clearAll: () => void;
  setKnown: (id: string, known: boolean) => void;
  setQuizResult: (id: string, isCorrect: boolean) => void;
  resetTopicProgress: (topicCode: string) => void;
  createGroup: (name: string) => void;
  renameGroup: (groupId: string, name: string) => void;
  deleteGroup: (groupId: string) => void;
  setTopicGroup: (topicCode: string, groupId: string | null) => void;
  renameTopic: (topicCode: string, displayName: string) => void;
};

type DataSelectors = {
  topics: TopicSummary[];
  getItemsByTopic: (topicCode: string) => VocabItem[];
  getKnownCountByTopic: (topicCode: string) => {
    known: number;
    total: number;
    progress: number;
  };
  getTopicDisplayName: (topicCode: string) => string;
  getGroupForTopic: (topicCode: string) => TopicGroup | null;
  isKnown: (id: string) => boolean;
};

type DataContextValue = DataState & DataActions & DataSelectors;

const DataContext = createContext<DataContextValue | null>(null);

function uniqueByTopicAndId(items: VocabItem[]): VocabItem[] {
  const seen = new Set<string>();
  const out: VocabItem[] = [];
  for (const it of items) {
    const key = `${it.topicCode}::${it.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(it);
  }
  return out;
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [vocab, setVocab] = useState<VocabItem[]>([]);
  const [knownIds, setKnownIds] = useState<Record<string, true>>({});
  const [quizCorrectIds, setQuizCorrectIds] = useState<Record<string, true>>(
    {},
  );
  const [quizWrongIds, setQuizWrongIds] = useState<Record<string, true>>({});
  const [groups, setGroups] = useState<TopicGroup[]>([]);
  const [topicNames, setTopicNames] = useState<Record<string, string>>({});
  const [topicMeta, setTopicMeta] = useState<
    Record<string, { createdAt: number; updatedAt: number }>
  >({});
  const [hydrated, setHydrated] = useState(false);
  const didHydrateRef = useRef(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [
          vocabRaw,
          progressRaw,
          qcRaw,
          qwRaw,
          groupsRaw,
          topicNamesRaw,
          topicMetaRaw,
        ] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.vocab),
          AsyncStorage.getItem(STORAGE_KEYS.progress),
          AsyncStorage.getItem(STORAGE_KEYS_QUIZ_CORRECT),
          AsyncStorage.getItem(STORAGE_KEYS_QUIZ_WRONG),
          AsyncStorage.getItem(STORAGE_KEYS.groups),
          AsyncStorage.getItem(STORAGE_KEYS.topicNames),
          AsyncStorage.getItem(STORAGE_KEYS.topicMeta),
        ]);
        if (!mounted) return;

        if (vocabRaw) {
          const parsed = JSON.parse(vocabRaw) as VocabItem[];
          if (Array.isArray(parsed)) setVocab(parsed);
        }
        if (progressRaw) {
          const parsed = JSON.parse(progressRaw) as Record<string, true>;
          if (parsed && typeof parsed === "object") setKnownIds(parsed);
        }
        if (qcRaw) {
          const parsed = JSON.parse(qcRaw) as Record<string, true>;
          if (parsed && typeof parsed === "object") setQuizCorrectIds(parsed);
        }
        if (qwRaw) {
          const parsed = JSON.parse(qwRaw) as Record<string, true>;
          if (parsed && typeof parsed === "object") setQuizWrongIds(parsed);
        }
        if (groupsRaw) {
          const parsed = JSON.parse(groupsRaw) as TopicGroup[];
          if (Array.isArray(parsed)) setGroups(sanitizeGroups(parsed));
        }
        if (topicNamesRaw) {
          const parsed = JSON.parse(topicNamesRaw) as Record<string, string>;
          if (parsed && typeof parsed === "object")
            setTopicNames(sanitizeTopicNames(parsed));
        }
        if (topicMetaRaw) {
          const parsed = JSON.parse(topicMetaRaw) as Record<
            string,
            { createdAt: number; updatedAt: number }
          >;
          if (parsed && typeof parsed === "object")
            setTopicMeta(sanitizeTopicMeta(parsed));
        }
      } finally {
        if (mounted) {
          didHydrateRef.current = true;
          setHydrated(true);
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!didHydrateRef.current) return;
    AsyncStorage.setItem(STORAGE_KEYS.vocab, JSON.stringify(vocab)).catch(
      () => {},
    );
  }, [vocab]);
  useEffect(() => {
    if (!didHydrateRef.current) return;
    AsyncStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(knownIds)).catch(
      () => {},
    );
  }, [knownIds]);
  useEffect(() => {
    if (!didHydrateRef.current) return;
    AsyncStorage.setItem(
      STORAGE_KEYS_QUIZ_CORRECT,
      JSON.stringify(quizCorrectIds),
    ).catch(() => {});
  }, [quizCorrectIds]);
  useEffect(() => {
    if (!didHydrateRef.current) return;
    AsyncStorage.setItem(
      STORAGE_KEYS_QUIZ_WRONG,
      JSON.stringify(quizWrongIds),
    ).catch(() => {});
  }, [quizWrongIds]);
  useEffect(() => {
    if (!didHydrateRef.current) return;
    AsyncStorage.setItem(STORAGE_KEYS.groups, JSON.stringify(groups)).catch(
      () => {},
    );
  }, [groups]);
  useEffect(() => {
    if (!didHydrateRef.current) return;
    AsyncStorage.setItem(
      STORAGE_KEYS.topicNames,
      JSON.stringify(topicNames),
    ).catch(() => {});
  }, [topicNames]);
  useEffect(() => {
    if (!didHydrateRef.current) return;
    AsyncStorage.setItem(
      STORAGE_KEYS.topicMeta,
      JSON.stringify(topicMeta),
    ).catch(() => {});
  }, [topicMeta]);

  const getItemsByTopic = (topicCode: string) =>
    vocab.filter((v) => v.topicCode === topicCode);
  const isKnown = (id: string) => Boolean(knownIds[id]);
  const getTopicDisplayName = (topicCode: string) => {
    const name = topicNames[topicCode];
    return name && name.trim().length > 0 ? name.trim() : topicCode;
  };
  const getGroupForTopic = (topicCode: string) => {
    for (const g of groups) {
      if (g.topicCodes.includes(topicCode)) return g;
    }
    return null;
  };

  const getKnownCountByTopic = (topicCode: string) => {
    const items = getItemsByTopic(topicCode);
    const total = items.length;
    const known = items.reduce((acc, it) => acc + (knownIds[it.id] ? 1 : 0), 0);
    const correctQ = items.reduce(
      (acc, it) => acc + (quizCorrectIds[it.id] ? 1 : 0),
      0,
    );
    const progress =
      total > 0 ? (known / total) * 0.5 + (correctQ / total) * 0.5 : 0;
    return { known, total, progress };
  };

  const topics = useMemo<TopicSummary[]>(() => {
    const byTopic = new Map<string, VocabItem[]>();
    for (const it of vocab) {
      const arr = byTopic.get(it.topicCode) ?? [];
      arr.push(it);
      byTopic.set(it.topicCode, arr);
    }
    const out: TopicSummary[] = [];
    for (const [topicCode, items] of byTopic.entries()) {
      const total = items.length;
      const known = items.reduce(
        (acc, it) => acc + (knownIds[it.id] ? 1 : 0),
        0,
      );
      const correctQ = items.reduce(
        (acc, it) => acc + (quizCorrectIds[it.id] ? 1 : 0),
        0,
      );

      const name = topicNames[topicCode];
      const displayName =
        name && name.trim().length > 0 ? name.trim() : topicCode;
      const meta = topicMeta[topicCode];
      const fallback = Date.now();
      out.push({
        topicCode,
        displayName,
        total,
        known,
        progress:
          total > 0 ? (known / total) * 0.5 + (correctQ / total) * 0.5 : 0,
        createdAt: meta?.createdAt ?? fallback,
        updatedAt: meta?.updatedAt ?? fallback,
      });
    }
    out.sort((a, b) => a.displayName.localeCompare(b.displayName));
    return out;
  }, [vocab, knownIds, quizCorrectIds, topicNames, topicMeta]);

  const setKnown = (id: string, known: boolean) => {
    setKnownIds((prev) => {
      const next = { ...prev };
      if (known) next[id] = true;
      else delete next[id];
      return next;
    });
  };

  const setQuizResult = (id: string, isCorrect: boolean) => {
    if (isCorrect) {
      setQuizCorrectIds((prev) => ({ ...prev, [id]: true }));
      setQuizWrongIds((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    } else {
      setQuizWrongIds((prev) => ({ ...prev, [id]: true }));
      setQuizCorrectIds((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  const resetTopicProgress = (topicCode: string) => {
    const ids = getItemsByTopic(topicCode).map((x) => x.id);
    setKnownIds((prev) => {
      const next = { ...prev };
      for (const id of ids) delete next[id];
      return next;
    });
    setQuizWrongIds((prev) => {
      const next = { ...prev };
      for (const id of ids) delete next[id];
      return next;
    });
    setQuizCorrectIds((prev) => {
      const next = { ...prev };
      for (const id of ids) delete next[id];
      return next;
    });
  };

  const createGroup = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setGroups((prev) => [
      ...prev,
      {
        id: `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
        name: trimmed,
        topicCodes: [],
      },
    ]);
  };
  const renameGroup = (groupId: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setGroups((prev) =>
      prev.map((g) => (g.id === groupId ? { ...g, name: trimmed } : g)),
    );
  };
  const deleteGroup = (groupId: string) => {
    setGroups((prev) => prev.filter((g) => g.id !== groupId));
  };
  const setTopicGroup = (topicCode: string, groupId: string | null) => {
    setGroups((prev) => {
      const removed = prev.map((g) => ({
        ...g,
        topicCodes: g.topicCodes.filter((c) => c !== topicCode),
      }));
      if (!groupId) return removed;
      return removed.map((g) =>
        g.id === groupId
          ? { ...g, topicCodes: [...g.topicCodes, topicCode] }
          : g,
      );
    });
  };
  const renameTopic = (topicCode: string, displayName: string) => {
    const trimmed = displayName.trim();
    setTopicNames((prev) => {
      const next = { ...prev };
      if (!trimmed) {
        delete next[topicCode];
      } else {
        next[topicCode] = trimmed;
      }
      return next;
    });
    setTopicMeta((prev) => bumpTopicUpdatedAt(prev, [topicCode]));
  };

  const clearAll = () => {
    setVocab([]);
    setKnownIds({});
    setQuizCorrectIds({});
    setQuizWrongIds({});
    setGroups([]);
    setTopicNames({});
    setTopicMeta({});
    AsyncStorage.multiRemove([
      STORAGE_KEYS.vocab,
      STORAGE_KEYS.progress,
      STORAGE_KEYS_QUIZ_CORRECT,
      STORAGE_KEYS_QUIZ_WRONG,
      STORAGE_KEYS.groups,
      STORAGE_KEYS.topicNames,
      STORAGE_KEYS.topicMeta,
    ]).catch(() => {});
  };

  const importOverwriteFromCSV = (csvString: string) => {
    const { items } = importDataFromCSV(csvString);
    const nextVocab = uniqueByTopicAndId(items);
    setVocab(nextVocab);
    setKnownIds({});
    setQuizCorrectIds({});
    setQuizWrongIds({});
    setGroups([]);
    setTopicMeta(buildTopicMetaForOverwrite(nextVocab));
  };
  const importAppendFromCSV = (csvString: string) => {
    const { items } = importDataFromCSV(csvString);
    setVocab((prev) => uniqueByTopicAndId([...prev, ...items]));
    const touchedTopics = Array.from(new Set(items.map((x) => x.topicCode)));
    setTopicMeta((prev) => upsertTopics(prev, touchedTopics));
  };

  const value: DataContextValue = {
    vocab,
    knownIds,
    quizCorrectIds,
    quizWrongIds,
    groups,
    topicNames,
    topicMeta,
    hydrated,
    topics,
    getItemsByTopic,
    getKnownCountByTopic,
    getTopicDisplayName,
    getGroupForTopic,
    isKnown,
    importOverwriteFromCSV,
    importAppendFromCSV,
    clearAll,
    setKnown,
    setQuizResult,
    resetTopicProgress,
    createGroup,
    renameGroup,
    deleteGroup,
    setTopicGroup,
    renameTopic,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}

// Helpers giữ nguyên
function sanitizeGroups(input: TopicGroup[]): TopicGroup[] {
  const out: TopicGroup[] = [];
  const seenIds = new Set<string>();
  for (const g of input) {
    if (!g || typeof g !== "object") continue;
    const id = typeof g.id === "string" && g.id.trim() ? g.id : "";
    const name = typeof g.name === "string" ? g.name.trim() : "";
    if (!id || !name || seenIds.has(id)) continue;
    seenIds.add(id);
    const topicCodes = Array.isArray(g.topicCodes)
      ? Array.from(
          new Set(
            g.topicCodes
              .filter((c) => typeof c === "string" && c.trim())
              .map((c) => c.trim()),
          ),
        )
      : [];
    out.push({ id, name, topicCodes });
  }
  return out;
}
function sanitizeTopicNames(
  input: Record<string, string>,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(input)) {
    if (typeof k !== "string") continue;
    const key = k.trim();
    const val = typeof v === "string" ? v.trim() : "";
    if (!key || !val) continue;
    out[key] = val;
  }
  return out;
}
function sanitizeTopicMeta(
  input: Record<string, { createdAt: number; updatedAt: number }>,
): Record<string, { createdAt: number; updatedAt: number }> {
  const out: Record<string, { createdAt: number; updatedAt: number }> = {};
  for (const [k, v] of Object.entries(input)) {
    const key = typeof k === "string" ? k.trim() : "";
    if (!key) continue;
    const createdAt = typeof v?.createdAt === "number" ? v.createdAt : 0;
    const updatedAt = typeof v?.updatedAt === "number" ? v.updatedAt : 0;
    if (!createdAt || !updatedAt) continue;
    out[key] = { createdAt, updatedAt };
  }
  return out;
}
function buildTopicMetaForOverwrite(vocab: VocabItem[]) {
  const now = Date.now();
  const codes = Array.from(new Set(vocab.map((v) => v.topicCode)));
  const out: Record<string, { createdAt: number; updatedAt: number }> = {};
  for (const c of codes) out[c] = { createdAt: now, updatedAt: now };
  return out;
}
function upsertTopics(
  prev: Record<string, { createdAt: number; updatedAt: number }>,
  topicCodes: string[],
) {
  const now = Date.now();
  const next = { ...prev };
  for (const code of topicCodes) {
    const existing = next[code];
    if (!existing) next[code] = { createdAt: now, updatedAt: now };
    else next[code] = { createdAt: existing.createdAt, updatedAt: now };
  }
  return next;
}
function bumpTopicUpdatedAt(
  prev: Record<string, { createdAt: number; updatedAt: number }>,
  topicCodes: string[],
) {
  const now = Date.now();
  const next = { ...prev };
  for (const code of topicCodes) {
    const existing = next[code];
    if (!existing) next[code] = { createdAt: now, updatedAt: now };
    else next[code] = { createdAt: existing.createdAt, updatedAt: now };
  }
  return next;
}
