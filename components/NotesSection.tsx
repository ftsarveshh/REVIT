import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, FlatList } from 'react-native';
import { X, Plus, Eye, Edit, Trash2 } from 'lucide-react-native';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';
import { useAlert } from '@/providers/AlertProvider';
import { getTodayDate } from '@/utilities/dateUtils';

interface NotesSectionProps {
  onViewNotesPress: () => void;
  editingNoteFromHistory?: { id: string; note: any } | null;
  onEditModeEntered?: () => void;
}

export default function NotesSection({ onViewNotesPress, editingNoteFromHistory, onEditModeEntered }: NotesSectionProps) {
  const { theme, getTodayNotes, addNote, deleteNote, updateNote } = useApp();
  const { showConfirm, showError } = useAlert();
  const currentTheme = THEME_CONFIG[theme];

  const [notes, setNotes] = useState<{ heading: string; content: string }[]>([
    { heading: '', content: '' },
  ]);
  const [errors, setErrors] = useState<string[]>(['']);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  const today = getTodayDate();
  const todayNotes = getTodayNotes();
  const remainingNoteSlots = 1 - todayNotes.length;
  const canAddMore = remainingNoteSlots > 0;

  // Handle external edit trigger from NotesViewModal
  useEffect(() => {
    if (editingNoteFromHistory) {
      handleEditNote(editingNoteFromHistory.id, editingNoteFromHistory.note);
      if (onEditModeEntered) {
        onEditModeEntered();
      }
    }
  }, [editingNoteFromHistory]);

  const handleEditNote = (noteId: string, note: any) => {
    // Set the input fields with the note's current content for editing
    setNotes([{ heading: note.heading, content: note.content }]);
    // Clear error message
    setErrors(['']);
    // Set editing mode
    setEditingNoteId(noteId);
  };

  const handleCancelEdit = () => {
    // Reset form and exit edit mode
    setNotes([{ heading: '', content: '' }]);
    setErrors(['']);
    setEditingNoteId(null);
  };

  const handleHeadingChange = (index: number, text: string) => {
    const newNotes = [...notes];
    newNotes[index].heading = text;
    setNotes(newNotes);

    // Clear error for this field if user is typing
    const newErrors = [...errors];
    if (text.length <= 25) {
      newErrors[index] = '';
      setErrors(newErrors);
    }
  };

  const handleContentChange = (index: number, text: string) => {
    const newNotes = [...notes];
    newNotes[index].content = text;
    setNotes(newNotes);

    // Clear error for this field if user is typing
    const newErrors = [...errors];
    if (text.length <= 200) {
      newErrors[index] = '';
      setErrors(newErrors);
    }
  };

  const validateNote = (index: number): boolean => {
    const note = notes[index];
    const newErrors = [...errors];

    if (!note.heading.trim()) {
      newErrors[index] = 'Heading is required';
      setErrors(newErrors);
      return false;
    }

    if (note.heading.length > 25) {
      newErrors[index] = 'Heading must be 25 characters or less';
      setErrors(newErrors);
      return false;
    }

    if (!note.content.trim()) {
      newErrors[index] = 'Content is required';
      setErrors(newErrors);
      return false;
    }

    if (note.content.length > 200) {
      newErrors[index] = 'Content must be 200 characters or less';
      setErrors(newErrors);
      return false;
    }

    newErrors[index] = '';
    setErrors(newErrors);
    return true;
  };

  const handleAddNote = async (index: number) => {
    if (!validateNote(index)) return;

    try {
      const note = notes[index];

      if (editingNoteId) {
        // Update existing note
        await updateNote(editingNoteId, {
          heading: note.heading,
          content: note.content,
        });

        // Exit edit mode
        setEditingNoteId(null);
      } else {
        // Add new note
        await addNote({
          heading: note.heading,
          content: note.content,
          date: today,
        });
      }

      // Clear the form
      const newNotes = [...notes];
      newNotes[index] = { heading: '', content: '' };
      setNotes(newNotes);

      // Add new note input if there are slots available
      if (canAddMore && newNotes.length < 1) {
        newNotes.push({ heading: '', content: '' });
        setErrors([...errors, '']);
      }
      setNotes(newNotes);
    } catch (error) {
      const newErrors = [...errors];
      newErrors[index] = error instanceof Error ? error.message : `Failed to ${editingNoteId ? 'update' : 'add'} note`;
      setErrors(newErrors);
    }
  };

  const handleDeleteNote = (noteId: string, noteHeading: string) => {
    showConfirm(
      'Delete Note',
      `Are you sure you want to delete "${noteHeading}"? This action cannot be undone.`,
      async () => {
        try {
          await deleteNote(noteId);
          setEditingNoteId(null);
          setNotes([{ heading: '', content: '' }]);
          setErrors(['']);
        } catch (error) {
          console.error('Failed to delete note:', error);
          await showError('Error', 'Failed to delete note. Please try again.');
        }
      }
    );
  };

  const handleRemoveInput = (index: number) => {
    if (notes.length > 1) {
      const newNotes = notes.filter((_, i) => i !== index);
      const newErrors = errors.filter((_, i) => i !== index);
      setNotes(newNotes);
      setErrors(newErrors);
    }
  };

  const handleAddNewInput = () => {
    if (canAddMore && notes.length < 2) {
      setNotes([...notes, { heading: '', content: '' }]);
      setErrors([...errors, '']);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
      {/* Header with title and view notes button */}
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: currentTheme.text }]}>Today&apos;s Note</Text>
        <TouchableOpacity
          style={[styles.viewNotesButton, { backgroundColor: currentTheme.accent }]}
          onPress={onViewNotesPress}
        >
          <Eye color="white" size={16} />
          <Text style={styles.viewNotesText}>View Notes</Text>
        </TouchableOpacity>
      </View>

      {/* Display when note is added */}
      {todayNotes.length > 0 && (
        <View>
          {todayNotes.map((note) => {
            const lastEditedDate = new Date(note.updatedAt);
            const formattedDate = lastEditedDate.toLocaleString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <View
                key={note.id}
                style={[
                  styles.noteDisplayCard,
                  { backgroundColor: currentTheme.secondaryBackground, borderColor: currentTheme.border },
                ]}
              >
                <View style={styles.noteCardContent}>
                  <View style={styles.noteCardHeader}>
                    <Text style={[styles.noteCardHeading, { color: currentTheme.text }]}>
                      {note.heading}
                    </Text>
                    <View style={styles.noteActionsContainer}>
                      <TouchableOpacity onPress={() => handleEditNote(note.id, note)} style={styles.editNoteButton}>
                        <Edit color={currentTheme.accent} size={20} strokeWidth={2} />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => handleDeleteNote(note.id, note.heading)} style={styles.deleteNoteButton}>
                        <Trash2 color="#EF4444" size={20} strokeWidth={2} />
                      </TouchableOpacity>
                    </View>
                  </View>
                  <Text style={[styles.lastEditedTime, { color: currentTheme.secondaryText }]}>
                    Last edited: {formattedDate}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Display input form when no note is added OR when in edit mode */}
      {(canAddMore || editingNoteId) && (
        <View>
          {notes.map((note, index) => (
            <View key={index} style={styles.noteInputSection}>
              <View style={styles.inputRow}>
                <View style={styles.headingInputWrapper}>
                  <TextInput
                    style={[
                      styles.headingInput,
                      {
                        backgroundColor: currentTheme.secondaryBackground,
                        color: currentTheme.text,
                        borderColor: errors[index] ? '#EF4444' : currentTheme.border,
                      },
                    ]}
                    placeholder="Heading (max 25)"
                    placeholderTextColor={currentTheme.secondaryText}
                    value={note.heading}
                    onChangeText={(text) => handleHeadingChange(index, text)}
                    maxLength={25}
                  />
                  <Text style={[styles.charCount, { color: currentTheme.secondaryText }]}>
                    {note.heading.length}/25
                  </Text>
                </View>
              </View>

              {/* Content input */}
              <View style={styles.contentInputWrapper}>
                <TextInput
                  style={[
                    styles.contentInput,
                    {
                      backgroundColor: currentTheme.secondaryBackground,
                      color: currentTheme.text,
                      borderColor: errors[index] ? '#EF4444' : currentTheme.border,
                    },
                  ]}
                  placeholder="Content (max 200)"
                  placeholderTextColor={currentTheme.secondaryText}
                  value={note.content}
                  onChangeText={(text) => handleContentChange(index, text)}
                  maxLength={200}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
                <Text style={[styles.charCount, { color: currentTheme.secondaryText }]}>
                  {note.content.length}/200
                </Text>
              </View>

              {/* Error message */}
              {errors[index] && (
                <Text style={[styles.errorText, { color: '#EF4444' }]}>
                  {errors[index]}
                </Text>
              )}

              {/* Add/Update button */}
              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={[
                    styles.addButton,
                    {
                      backgroundColor: currentTheme.accent,
                      opacity: note.heading.trim() && note.content.trim() ? 1 : 0.5,
                      flex: editingNoteId ? 1 : 0,
                    },
                  ]}
                  onPress={() => handleAddNote(index)}
                  disabled={!note.heading.trim() || !note.content.trim()}
                >
                  <Plus color="white" size={18} />
                  <Text style={styles.addButtonText}>
                    {editingNoteId ? 'Save Changes' : 'Add Note'}
                  </Text>
                </TouchableOpacity>

                {editingNoteId && (
                  <TouchableOpacity
                    style={[
                      styles.cancelButton,
                      { borderColor: currentTheme.accent },
                    ]}
                    onPress={handleCancelEdit}
                  >
                    <X color={currentTheme.accent} size={18} />
                    <Text style={[styles.cancelButtonText, { color: currentTheme.accent }]}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  viewNotesButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  viewNotesText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  noteDisplayCard: {
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  noteCardContent: {
    gap: 8,
  },
  noteCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  noteActionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  editNoteButton: {
    padding: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noteActionsContainer: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  deleteNoteButton: {
    padding: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noteCardHeading: {
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
    letterSpacing: 0.3,
  },
  lastEditedTime: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 2,
  },
  noteInputSection: {
    marginBottom: 12,
    gap: 8,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
  },
  headingInputWrapper: {
    flex: 1,
  },
  headingInput: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    borderWidth: 1,
    marginBottom: 4,
  },
  contentInputWrapper: {
    gap: 4,
  },
  contentInput: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    borderWidth: 1,
  },
  charCount: {
    fontSize: 11,
    textAlign: 'right',
    marginTop: 4,
  },
  removeButton: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: -4,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 4,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 2,
    marginTop: 4,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  addMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 2,
    marginTop: 8,
  },
  addMoreButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  limitReachedText: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 8,
    fontStyle: 'italic',
  },
});
