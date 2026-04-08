import { create } from 'zustand';

interface Note {
    id?: string;
    word: string;
    reading: string;
    meaning: string;
    // --- 새로 추가된 FSRS 데이터 타입 ---
    due?: string;
    state?: number;
    stability?: number;
    difficulty?: number;
    elapsedDays?: number;
    scheduledDays?: number;
    reps?: number;
    lapses?: number;
}

interface NoteStore {
    notes: Note[];
    fetchNotes: () => Promise<void>;
    addNote: (note: Note) => Promise<void>;
    updateNoteFsrs: (id: string, updatedData: Partial<Note>) => Promise<void>; // 새로 추가된 업데이트 함수
}

export const useNoteStore = create<NoteStore>((set, get) => ({
    notes: [],

    fetchNotes: async () => {
        try {
            const res = await fetch('http://localhost:8080/api/notes');
            const data = await res.json();
            set({ notes: data });
        } catch (error) {
            console.error("데이터 가져오기 실패", error);
        }
    },

    addNote: async (note) => {
        try {
            await fetch('http://localhost:8080/api/notes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(note),
            });
            get().fetchNotes();
        } catch (error) {
            console.error("단어 저장 실패", error);
        }
    },

    // 💡 백엔드로 복습 데이터(FSRS)를 저장하라고 쏘는 기능
    updateNoteFsrs: async (id, updatedData) => {
        try {
            await fetch(`http://localhost:8080/api/notes/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedData),
            });
            get().fetchNotes(); // 업데이트 후 목록 새로고침
        } catch (error) {
            console.error("복습 데이터 업데이트 실패", error);
        }
    }
}));