import AsyncStorage from '@react-native-async-storage/async-storage';

export interface NoteDTO {
  id: string;
  heading: string;
  content: string;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export class NoteRepository {
  private readonly STORAGE_KEY = 'app_notes';

  async getNotes(): Promise<NoteDTO[]> {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error fetching notes:', error);
      return [];
    }
  }

  async getNotesByDate(date: string): Promise<NoteDTO[]> {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEY);
      const notes: NoteDTO[] = data ? JSON.parse(data) : [];
      return notes.filter(note => note.date === date);
    } catch (error) {
      console.error('Error fetching notes by date:', error);
      return [];
    }
  }

  async getNotesByDateRange(startDate: string, endDate: string): Promise<NoteDTO[]> {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEY);
      const notes: NoteDTO[] = data ? JSON.parse(data) : [];
      return notes.filter(note => note.date >= startDate && note.date <= endDate);
    } catch (error) {
      console.error('Error fetching notes by date range:', error);
      return [];
    }
  }

  async addNote(note: Omit<NoteDTO, 'id' | 'createdAt' | 'updatedAt'>): Promise<NoteDTO> {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEY);
      const notes: NoteDTO[] = data ? JSON.parse(data) : [];
      
      const newNote: NoteDTO = {
        ...note,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      notes.push(newNote);
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(notes));
      return newNote;
    } catch (error) {
      console.error('Error adding note:', error);
      throw error;
    }
  }

  async updateNote(id: string, updates: Partial<Omit<NoteDTO, 'id' | 'createdAt'>>): Promise<NoteDTO | null> {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEY);
      const notes: NoteDTO[] = data ? JSON.parse(data) : [];
      
      const index = notes.findIndex(note => note.id === id);
      if (index === -1) return null;

      notes[index] = {
        ...notes[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(notes));
      return notes[index];
    } catch (error) {
      console.error('Error updating note:', error);
      throw error;
    }
  }

  async deleteNote(id: string): Promise<boolean> {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEY);
      const notes: NoteDTO[] = data ? JSON.parse(data) : [];
      
      const filteredNotes = notes.filter(note => note.id !== id);
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredNotes));
      return true;
    } catch (error) {
      console.error('Error deleting note:', error);
      throw error;
    }
  }
}
