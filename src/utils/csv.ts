import type { VocabItem } from "../types/data";

export class CSVImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CSVImportError";
  }
}

function normalizeCell(value: string | undefined): string {
  return (value ?? "").trim();
}

function splitSemicolonRow(row: string): string[] {
  // Spec: CSV uses ';' separator, no quoting mentioned.
  // We treat everything literally and trim each cell.
  return row.split(";").map((c) => c.trim());
}

export function importDataFromCSV(csvString: string): { items: VocabItem[] } {
  const raw = csvString.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  if (!raw) return { items: [] };

  const lines = raw
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const items: VocabItem[] = [];
  const seenKey = new Set<string>();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const cells = splitSemicolonRow(line);

    // Allow trailing empty cells; but require at least 6 columns (missing => error)
    if (cells.length < 6) {
      throw new CSVImportError(
        `Dòng ${i + 1} không đủ cột. Cần đúng 6 cột: Mã_Chủ_Đề;ID;Tiếng_Nhật;Kanji;Romaji;Tiếng_Việt`
      );
    }

    const topicCode = normalizeCell(cells[0]);
    const id = normalizeCell(cells[1]);
    const japanese = normalizeCell(cells[2]);
    const kanji = normalizeCell(cells[3]);
    const romaji = normalizeCell(cells[4]);
    const vietnamese = normalizeCell(cells[5]);

    // Header line support: if first row looks like header, skip it
    if (
      i === 0 &&
      topicCode.toLowerCase().includes("mã") &&
      id.toLowerCase() === "id"
    ) {
      continue;
    }

    if (!topicCode || !id || !japanese || !vietnamese) {
      throw new CSVImportError(
        `Dòng ${i + 1} thiếu trường bắt buộc (Mã_Chủ_Đề, ID, Tiếng_Nhật, Tiếng_Việt).`
      );
    }

    if (!/^\d+$/.test(id)) {
      throw new CSVImportError(`Dòng ${i + 1} có ID không hợp lệ: "${id}".`);
    }

    const key = `${topicCode}::${id}`;
    if (seenKey.has(key)) continue;
    seenKey.add(key);

    items.push({
      topicCode,
      id,
      japanese,
      kanji,
      romaji,
      vietnamese,
    });
  }

  return { items };
}

function escapeCell(value: string): string {
  // We keep it simple: semicolon-separated, no quotes; strip newlines to keep 1-row-per-item.
  return (value ?? "").toString().replace(/\r?\n/g, " ").trim();
}

export function exportDataToCSV(items: VocabItem[], opts?: { includeHeader?: boolean }): string {
  const includeHeader = opts?.includeHeader ?? true;
  const sorted = [...items].sort((a, b) => {
    const t = a.topicCode.localeCompare(b.topicCode);
    if (t !== 0) return t;
    const ai = Number(a.id);
    const bi = Number(b.id);
    if (Number.isFinite(ai) && Number.isFinite(bi) && ai !== bi) return ai - bi;
    return a.id.localeCompare(b.id);
  });

  const lines: string[] = [];
  if (includeHeader) lines.push("Mã_Chủ_Đề;ID;Tiếng_Nhật;Kanji;Romaji;Tiếng_Việt");

  for (const it of sorted) {
    lines.push(
      [
        escapeCell(it.topicCode),
        escapeCell(it.id),
        escapeCell(it.japanese),
        escapeCell(it.kanji),
        escapeCell(it.romaji),
        escapeCell(it.vietnamese),
      ].join(";")
    );
  }
  return lines.join("\n");
}

