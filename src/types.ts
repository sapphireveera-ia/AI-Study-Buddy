export interface RingkasanData {
  poin_utama: string[];
  analogi: string;
}

export interface FlashcardData {
  depan: string;
  belakang: string;
}

export interface MindmapBranch {
  judul: string;
  detail: string[];
}

export interface MindmapData {
  topik_utama: string;
  cabang: MindmapBranch[];
}

export interface KuisQuestion {
  pertanyaan: string;
  opsi: string[];
  jawaban_benar: number;
  penjelasan: string;
}

export interface ProcessedMaterial {
  ringkasan: RingkasanData;
  flashcard: FlashcardData[];
  mindmap: MindmapData;
  kuis: KuisQuestion[];
}
