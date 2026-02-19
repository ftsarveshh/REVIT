import React, { useMemo, useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  FlatList,
  TextInput,
  BackHandler,
} from 'react-native';
import { X, Edit, Trash2 } from 'lucide-react-native';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';
import { useAlert } from '@/providers/AlertProvider';
import { getMonthName } from '@/utilities/dateUtils';

interface NotesViewModalProps {
  visible: boolean;
  onClose: () => void;
  onEditNote?: (noteId: string, note: any) => void;
}

interface GroupedNote {
  date: string;
  lastEdited: string;
  notes: any[];
}

export default function NotesViewModal({ visible, onClose, onEditNote }: NotesViewModalProps) {
  const { theme, getLast6MonthsNotes, updateNote, deleteNote } = useApp();
  const { showConfirm, showError } = useAlert();
  const currentTheme = THEME_CONFIG[theme];

  // State for inline editing
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingHeading, setEditingHeading] = useState('');
  const [editingContent, setEditingContent] = useState('');

  const last6MonthsNotes = getLast6MonthsNotes();

  // Group notes by date and get the last edited date
  const groupedNotes = useMemo(() => {
    const grouped: { [key: string]: any[] } = {};

    last6MonthsNotes.forEach((note) => {
      if (!grouped[note.date]) {
        grouped[note.date] = [];
      }
      grouped[note.date].push(note);
    });

    // Convert to array and sort by date (newest first)
    return Object.entries(grouped)
      .map(([date, notes]) => {
        // Get the most recent updatedAt timestamp
        const lastEdited = notes
          .map((n) => new Date(n.updatedAt).getTime())
          .reduce((max, current) => Math.max(max, current), 0);

        return {
          date,
          lastEdited: new Date(lastEdited).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }),
          notes,
        };
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [last6MonthsNotes]);

  // Group by month
  const notesByMonth = useMemo(() => {
    const months: { [key: string]: GroupedNote[] } = {};

    groupedNotes.forEach((item) => {
      const date = new Date(item.date);
      const monthKey = `${date.getFullYear()}-${date.getMonth()}`;

      if (!months[monthKey]) {
        months[monthKey] = [];
      }
      months[monthKey].push(item);
    });

    // Return as array, sorted by month descending
    return Object.entries(months)
      .map(([key, items]) => ({
        monthKey: key,
        monthName: `${items[0].notes[0]?.date ? getMonthName(new Date(items[0].notes[0].date).getMonth()) : ''} ${new Date(items[0].date).getFullYear()}`,
        notes: items,
      }))
      .sort((a, b) => {
        const [aYear, aMonth] = a.monthKey.split('-').map(Number);
        const [bYear, bMonth] = b.monthKey.split('-').map(Number);
        return bYear !== aYear ? bYear - aYear : bMonth - aMonth;
      });
  }, [groupedNotes]);

  // Handle inline edit start
  const handleStartEdit = useCallback((noteId: string, note: any) => {
    setEditingNoteId(noteId);
    setEditingHeading(note.heading);
    setEditingContent(note.content);
  }, []);

  // Handle inline edit cancel
  const handleCancelEdit = useCallback(() => {
    setEditingNoteId(null);
    setEditingHeading('');
    setEditingContent('');
  }, []);

  // Handle inline edit save
  const handleSaveEdit = useCallback(async () => {
    if (editingNoteId && editingHeading.trim() && editingContent.trim()) {
      try {
        await updateNote(editingNoteId, {
          heading: editingHeading,
          content: editingContent,
        });
        setEditingNoteId(null);
        setEditingHeading('');
        setEditingContent('');
      } catch (error) {
        console.error('Failed to update note:', error);
      }
    }
  }, [editingNoteId, editingHeading, editingContent, updateNote]);

  // Handle delete note with confirmation
  const handleDeleteNote = useCallback((noteId: string, noteHeading: string) => {
    showConfirm(
      'Delete Note',
      `Are you sure you want to delete "${noteHeading}"? This action cannot be undone.`,
      async () => {
        try {
          await deleteNote(noteId);
          setEditingNoteId(null);
          setEditingHeading('');
          setEditingContent('');
        } catch (error) {
          console.error('Failed to delete note:', error);
          await showError('Error', 'Failed to delete note. Please try again.');
        }
      }
    );
  }, [deleteNote, showConfirm, showError]);

  // Handle Android hardware back button to exit edit mode
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (editingNoteId) {
        // Exit edit mode when back is pressed during editing
        handleCancelEdit();
        return true; // Prevent default back behavior
      }
      return false; // Allow default back behavior
    });

    return () => backHandler.remove();
  }, [editingNoteId, handleCancelEdit]);

  const renderMonthGroup = ({ item }: { item: any }) => (
    <View key={item.monthKey} style={styles.monthGroupSection}>
      <Text style={[styles.monthName, { color: currentTheme.text }]}>{item.monthName}</Text>
      <View>
        {item.notes.map((dateGroup: GroupedNote) => (
          <View key={dateGroup.date} style={styles.dateGroupSection}>
            <View style={styles.dateHeader}>
              <Text style={[styles.dateText, { color: currentTheme.text }]}>{dateGroup.date}</Text>
              <Text style={[styles.lastEditedText, { color: currentTheme.secondaryText }]}>
                {dateGroup.lastEdited}
              </Text>
            </View>
            <View style={styles.notesListForDate}>
              {dateGroup.notes.map((note) => (
                <View
                  key={note.id}
                  style={[
                    styles.noteCard,
                    {
                      backgroundColor: currentTheme.secondaryBackground,
                      borderColor: currentTheme.border,
                    },
                  ]}
                >
                  {editingNoteId === note.id ? (
                    // Inline editing mode
                    <View style={styles.editingModeContainer}>
                      <TextInput
                        style={[
                          styles.editingHeadingInput,
                          {
                            color: currentTheme.text,
                            borderColor: currentTheme.accent,
                            backgroundColor: currentTheme.card,
                          },
                        ]}
                        placeholder="Heading"
                        placeholderTextColor={currentTheme.secondaryText}
                        value={editingHeading}
                        onChangeText={setEditingHeading}
                        maxLength={25}
                      />
                      <TextInput
                        style={[
                          styles.editingContentInput,
                          {
                            color: currentTheme.text,
                            borderColor: currentTheme.accent,
                            backgroundColor: currentTheme.card,
                          },
                        ]}
                        placeholder="Content"
                        placeholderTextColor={currentTheme.secondaryText}
                        value={editingContent}
                        onChangeText={setEditingContent}
                        maxLength={200}
                        multiline
                      />
                      <View style={styles.editingButtonsRow}>
                        <TouchableOpacity
                          style={[styles.editingButton, { backgroundColor: currentTheme.accent }]}
                          onPress={handleSaveEdit}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.editingButtonText, { color: '#fff' }]}>Save</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.editingButton, { backgroundColor: currentTheme.border }]}
                          onPress={handleCancelEdit}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.editingButtonText, { color: currentTheme.secondaryText }]}>Cancel</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ) : (
                    // Normal display mode
                    <View style={styles.noteCardContent}>
                      <View style={styles.noteTextContent}>
                        <Text style={[styles.noteHeading, { color: currentTheme.text }]}>
                          {note.heading}
                        </Text>
                        <Text style={[styles.noteContent, { color: currentTheme.secondaryText }]}>
                          {note.content}
                        </Text>
                      </View>
                      <View style={styles.noteActionsContainer}>
                        <TouchableOpacity
                          style={styles.noteEditButton}
                          onPress={() => handleStartEdit(note.id, note)}
                          activeOpacity={0.7}
                        >
                          <Edit color={currentTheme.accent} size={18} strokeWidth={2} />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.noteDeleteButton}
                          onPress={() => handleDeleteNote(note.id, note.heading)}
                          activeOpacity={0.7}
                        >
                          <Trash2 color="#EF4444" size={18} strokeWidth={2} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>
    </View>
  );

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={[styles.overlay, { backgroundColor: 'rgba(0, 0, 0, 0.6)' }]}>
        <View
          style={[
            styles.modalContent,
            { 
              backgroundColor: currentTheme.background, 
              borderColor: currentTheme.border,
              height: '100%',
              borderRadius: 0,
              marginHorizontal: 0,
              marginVertical: 0,
            },
          ]}
        >
          {/* Header */}
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: currentTheme.text }]}>
              Past 6 Months Notes
            </Text>
            <TouchableOpacity onPress={onClose}>
              <X color={currentTheme.text} size={24} />
            </TouchableOpacity>
          </View>

          {/* Content */}
          {last6MonthsNotes.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyStateText, { color: currentTheme.secondaryText }]}>
                No notes found in the past 6 months
              </Text>
            </View>
          ) : (
            <ScrollView
              style={styles.notesContainer}
              contentContainerStyle={styles.notesContent}
              showsVerticalScrollIndicator={false}
            >
              <FlatList
                data={notesByMonth}
                renderItem={renderMonthGroup}
                keyExtractor={(item) => item.monthKey}
                scrollEnabled={false}
                nestedScrollEnabled={true}
              />
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'stretch',
  },
  modalContent: {
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderTopWidth: 0,
    paddingBottom: 0,
    flex: 1,
    display: 'flex',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  notesContainer: {
    flex: 1,
  },
  notesContent: {
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  monthGroupSection: {
    marginBottom: 24,
  },
  monthName: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 14,
    letterSpacing: 0.3,
  },
  dateGroupSection: {
    marginBottom: 16,
  },
  dateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  dateText: {
    fontSize: 15,
    fontWeight: '700',
  },
  lastEditedText: {
    fontSize: 12,
    fontStyle: 'italic',
    opacity: 0.7,
  },
  notesListForDate: {
    gap: 10,
  },
  noteCard: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  noteHeading: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
    letterSpacing: 0.2,
  },
  noteContent: {
    fontSize: 13.5,
    lineHeight: 20,
    letterSpacing: 0.2,
  },
  noteCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  noteTextContent: {
    flex: 1,
    paddingRight: 4,
  },
  noteActionsContainer: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  noteEditButton: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noteDeleteButton: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 15,
    textAlign: 'center',
    fontWeight: '500',
  },
  // Inline Editing Styles
  editingModeContainer: {
    gap: 12,
  },
  editingHeadingInput: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontWeight: '600',
    borderWidth: 1.5,
  },
  editingContentInput: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    borderWidth: 1.5,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  editingButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  editingButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editingButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
