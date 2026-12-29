const TASHKEEL = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E8\u06EA-\u06ED]/g;

export function normalizeAr(input: string | null | undefined): string {
  if (!input) return "";
  let s = String(input);

  // Remove tashkeel + tatweel
  s = s.replace(TASHKEEL, "");
  s = s.replace(/\u0640/g, "");

  // Alef forms → ا
  s = s.replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627");
  // ة → ه
  s = s.replace(/\u0629/g, "\u0647");
  // ى → ي
  s = s.replace(/\u0649/g, "\u064A");

  // Arabic-Indic digits → Latin
  s = s.replace(/[\u0660-\u0669]/g, (d) =>
    String.fromCharCode(d.charCodeAt(0) - 0x0660 + 48)
  );
  s = s.replace(/[\u06F0-\u06F9]/g, (d) =>
    String.fromCharCode(d.charCodeAt(0) - 0x06F0 + 48)
  );

  // Strip punctuation → space
  s = s.replace(/[^\w\u0600-\u06FF\s]/g, " ");

  // Collapse spaces + lowercase
  s = s.replace(/\s+/g, " ").trim().toLowerCase();
  return s;
}
