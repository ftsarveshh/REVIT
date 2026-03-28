import React, { useState, useCallback, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  FlatList,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  BackHandler,
  Keyboard,
} from 'react-native';
import { FileText, Plus, Edit, Trash2, X, Home, Calendar, Clock } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';
import { useAlert } from '@/providers/AlertProvider';
import { getTodayDate, getMonthName } from '@/utilities/dateUtils';

interface GroupedNote {
  date: string;
  lastEdited: string;
  notes: any[];
}

export default function NotesScreen() {
  const router = useRouter();
  const { theme, getTodayNotes, getLast6MonthsNotes, addNote, updateNote, deleteNote } = useApp();
  const { showConfirm, showError } = useAlert();
  const currentTheme = THEME_CONFIG[theme];

  const [activeTab, setActiveTab] = useState<'today' | 'history'>('today');
  const [notes, setNotes] = useState<{ heading: string; content: string }[]>([
    { heading: '', content: '' },
  ]);
  const [errors, setErrors] = useState<string[]>(['']);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  // History view state
  const [editingHistoryNoteId, setEditingHistoryNoteId] = useState<string | null>(null);
  const [editingHeading, setEditingHeading] = useState('');
  const [editingContent, setEditingContent] = useState('');

  const today = getTodayDate();
  const todayNotes = getTodayNotes();
  const remainingNoteSlots = 1 - todayNotes.length;
  const canAddMore = remainingNoteSlots > 0;
  const last6MonthsNotes = getLast6MonthsNotes();

  // Group notes by date
  const groupedNotes = useMemo(() => {
    const grouped: { [key: string]: any[] } = {};

    last6MonthsNotes.forEach((note) => {
      if (!grouped[note.date]) {
        grouped[note.date] = [];
      }
      grouped[note.date].push(note);
    });

    return Object.entries(grouped)
      .map(([date, notes]) => {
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

  // Group by month for history view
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

  // Validation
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

  // Handle add/update note
  const handleAddNote = async (index: number) => {
    if (!validateNote(index)) return;

    try {
      Keyboard.dismiss();
      const note = notes[index];

      if (editingNoteId) {
        await updateNote(editingNoteId, {
          heading: note.heading,
          content: note.content,
        });
        setEditingNoteId(null);
      } else {
        await addNote({
          heading: note.heading,
          content: note.content,
          date: today,
        });
      }

      const newNotes = [...notes];
      newNotes[index] = { heading: '', content: '' };
      setNotes(newNotes);

      if (canAddMore && newNotes.length < 1) {
        newNotes.push({ heading: '', content: '' });
        setErrors([...errors, '']);
      }
      setNotes(newNotes);
    } catch (error) {
      const newErrors = [...errors];
      newErrors[index] = error instanceof Error ? error.message : `Failed to save note`;
      setErrors(newErrors);
    }
  };

  // Handle edit today's note
  const handleEditNote = (noteId: string, note: any) => {
    setNotes([{ heading: note.heading, content: note.content }]);
    setErrors(['']);
    setEditingNoteId(noteId);
    setActiveTab('today');
  };

  // Handle cancel edit
  const handleCancelEdit = () => {
    setNotes([{ heading: '', content: '' }]);
    setErrors(['']);
    setEditingNoteId(null);
  };

  // Handle delete today's note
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
          showError('Error', 'Failed to delete note. Please try again.');
        }
      }
    );
  };

  // History view handlers
  const handleStartEdit = useCallback((noteId: string, note: any) => {
    setEditingHistoryNoteId(noteId);
    setEditingHeading(note.heading);
    setEditingContent(note.content);
  }, []);

  const handleCancelHistoryEdit = useCallback(() => {
    setEditingHistoryNoteId(null);
    setEditingHeading('');
    setEditingContent('');
  }, []);

  const handleSaveHistoryEdit = useCallback(async () => {
    if (editingHistoryNoteId && editingHeading.trim() && editingContent.trim()) {
      try {
        await updateNote(editingHistoryNoteId, {
          heading: editingHeading,
          content: editingContent,
        });
        setEditingHistoryNoteId(null);
        setEditingHeading('');
        setEditingContent('');
      } catch (error) {
        console.error('Failed to update note:', error);
        showError('Error', 'Failed to update note. Please try again.');
      }
    }
  }, [editingHistoryNoteId, editingHeading, editingContent, updateNote, showError]);

  const handleDeleteHistoryNote = useCallback((noteId: string, noteHeading: string) => {
    showConfirm(
      'Delete Note',
      `Are you sure you want to delete "${noteHeading}"? This action cannot be undone.`,
      async () => {
        try {
          await deleteNote(noteId);
          setEditingHistoryNoteId(null);
          setEditingHeading('');
          setEditingContent('');
        } catch (error) {
          console.error('Failed to delete note:', error);
          showError('Error', 'Failed to delete note. Please try again.');
        }
      }
    );
  }, [deleteNote, showConfirm, showError]);

  // Render Today's Notes Tab
  const renderTodayTab = () => (
    <View style={styles.tabContent}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Today's saved notes display */}
        {todayNotes.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>Today's Note</Text>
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
                  <View style={styles.noteCardHeader}>
                    <View style={styles.noteTextContent}>
                      <Text style={[styles.noteHeading, { color: currentTheme.text }]}>
                        {note.heading}
                      </Text>
                      <Text style={[styles.noteContent, { color: currentTheme.secondaryText }]}>
                        {note.content}
                      </Text>
                      <Text style={[styles.lastEditedTime, { color: currentTheme.secondaryText }]}>
                        Last edited: {formattedDate}
                      </Text>
                    </View>
                    <View style={styles.noteActionsContainer}>
                      <TouchableOpacity
                        onPress={() => handleEditNote(note.id, note)}
                        style={styles.actionButton}
                      >
                        <Edit color={currentTheme.accent} size={20} strokeWidth={2} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleDeleteNote(note.id, note.heading)}
                        style={styles.actionButton}
                      >
                        <Trash2 color="#EF4444" size={20} strokeWidth={2} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Input form for new or editing note */}
        {(canAddMore || editingNoteId) && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>
              {editingNoteId ? 'Edit Note' : 'Add Today\'s Note'}
            </Text>
            {notes.map((note, index) => (
              <View key={index} style={styles.noteInputCard}>
                {/* Heading input */}
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Heading</Text>
                  <TextInput
                    style={[
                      styles.input,
                      {
                        backgroundColor: currentTheme.card,
                        color: currentTheme.text,
                        borderColor: errors[index] ? '#EF4444' : currentTheme.border,
                      },
                    ]}
                    placeholder="Note heading (max 25 chars)"
                    placeholderTextColor={currentTheme.secondaryText}
                    value={note.heading}
                    onChangeText={(text) => {
                      const newNotes = [...notes];
                      newNotes[index].heading = text;
                      setNotes(newNotes);
                      if (text.length <= 25) {
                        const newErrors = [...errors];
                        newErrors[index] = '';
                        setErrors(newErrors);
                      }
                    }}
                    maxLength={25}
                  />
                  <Text style={[styles.charCount, { color: currentTheme.secondaryText }]}>
                    {note.heading.length}/25
                  </Text>
                </View>

                {/* Content input */}
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: currentTheme.text }]}>Content</Text>
                  <TextInput
                    style={[
                      styles.contentInput,
                      {
                        backgroundColor: currentTheme.card,
                        color: currentTheme.text,
                        borderColor: errors[index] ? '#EF4444' : currentTheme.border,
                      },
                    ]}
                    placeholder="What's on your mind? (max 200 chars)"
                    placeholderTextColor={currentTheme.secondaryText}
                    value={note.content}
                    onChangeText={(text) => {
                      const newNotes = [...notes];
                      newNotes[index].content = text;
                      setNotes(newNotes);
                      if (text.length <= 200) {
                        const newErrors = [...errors];
                        newErrors[index] = '';
                        setErrors(newErrors);
                      }
                    }}
                    maxLength={200}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                  />
                  <Text style={[styles.charCount, { color: currentTheme.secondaryText }]}>
                    {note.content.length}/200
                  </Text>
                </View>

                {/* Error message */}
                {errors[index] && (
                  <View style={styles.errorContainer}>
                    <Text style={[styles.errorText, { color: '#EF4444' }]}>
                      {errors[index]}
                    </Text>
                  </View>
                )}

                {/* Action buttons */}
                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={[
                      styles.primaryButton,
                      {
                        backgroundColor: currentTheme.accent,
                        opacity: note.heading.trim() && note.content.trim() ? 1 : 0.5,
                      },
                    ]}
                    onPress={() => handleAddNote(index)}
                    disabled={!note.heading.trim() || !note.content.trim()}
                  >
                    <Plus color="white" size={18} />
                    <Text style={styles.buttonText}>
                      {editingNoteId ? 'Save Changes' : 'Add Note'}
                    </Text>
                  </TouchableOpacity>

                  {editingNoteId && (
                    <TouchableOpacity
                      style={[
                        styles.secondaryButton,
                        { borderColor: currentTheme.accent },
                      ]}
                      onPress={handleCancelEdit}
                    >
                      <X color={currentTheme.accent} size={18} />
                      <Text style={[styles.secondaryButtonText, { color: currentTheme.accent }]}>
                        Cancel
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );

  // Render History Tab
  const renderHistoryTab = () => (
    <View style={styles.tabContent}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {notesByMonth.length === 0 ? (
          <View style={styles.emptyState}>
            <FileText color={currentTheme.secondaryText} size={48} />
            <Text style={[styles.emptyStateText, { color: currentTheme.secondaryText }]}>
              No notes yet
            </Text>
          </View>
        ) : (
          notesByMonth.map((monthGroup) => (
            <View key={monthGroup.monthKey} style={styles.monthSection}>
              <View style={styles.monthHeader}>
                <Calendar color={currentTheme.accent} size={16} />
                <Text style={[styles.monthTitle, { color: currentTheme.text }]}>
                  {monthGroup.monthName}
                </Text>
              </View>

              {monthGroup.notes.map((dateGroup) => (
                <View key={dateGroup.date} style={styles.dateGroup}>
                  <View style={styles.dateHeader}>
                    <Text style={[styles.dateText, { color: currentTheme.text }]}>
                      {dateGroup.date}
                    </Text>
                    <Text style={[styles.lastEditedText, { color: currentTheme.secondaryText }]}>
                      {dateGroup.lastEdited}
                    </Text>
                  </View>

                  {dateGroup.notes.map((note) => (
                    <View
                      key={note.id}
                      style={[
                        styles.historyNoteCard,
                        {
                          backgroundColor: currentTheme.secondaryBackground,
                          borderColor: currentTheme.border,
                        },
                      ]}
                    >
                      {editingHistoryNoteId === note.id ? (
                        // Inline editing mode
                        <View style={styles.editingContainer}>
                          <TextInput
                            style={[
                              styles.editingInput,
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
                              style={[
                                styles.editingButton,
                                { backgroundColor: currentTheme.accent },
                              ]}
                              onPress={handleSaveHistoryEdit}
                            >
                              <Text style={styles.editingButtonText}>Save</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={[
                                styles.editingButton,
                                { backgroundColor: currentTheme.border },
                              ]}
                              onPress={handleCancelHistoryEdit}
                            >
                              <Text
                                style={[
                                  styles.editingButtonText,
                                  { color: currentTheme.secondaryText },
                                ]}
                              >
                                Cancel
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      ) : (
                        // Normal view mode
                        <View style={styles.historyNoteContent}>
                          <View style={styles.historyNoteText}>
                            <Text style={[styles.historyNoteHeading, { color: currentTheme.text }]}>
                              {note.heading}
                            </Text>
                            <Text style={[styles.historyNoteBody, { color: currentTheme.secondaryText }]}>
                              {note.content}
                            </Text>
                          </View>
                          <View style={styles.historyActionsContainer}>
                            <TouchableOpacity
                              style={styles.actionButton}
                              onPress={() => handleStartEdit(note.id, note)}
                            >
                              <Edit color={currentTheme.accent} size={18} strokeWidth={2} />
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={styles.actionButton}
                              onPress={() => handleDeleteHistoryNote(note.id, note.heading)}
                            >
                              <Trash2 color="#EF4444" size={18} strokeWidth={2} />
                            </TouchableOpacity>
                          </View>
                        </View>
                      )}
                    </View>
                  ))}
                </View>
              ))}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: currentTheme.border }]}>
        <View style={styles.headerContent}>
          <FileText color={currentTheme.accent} size={28} strokeWidth={2} />
          <Text style={[styles.headerTitle, { color: currentTheme.text }]}>My Notes</Text>
        </View>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Home color={currentTheme.text} size={24} />
        </TouchableOpacity>
      </View>

      {/* Tab Navigation */}
      <View
        style={[
          styles.tabNavigation,
          { backgroundColor: currentTheme.card, borderBottomColor: currentTheme.border },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'today' && [
              styles.activeTab,
              { borderBottomColor: currentTheme.accent },
            ],
          ]}
          onPress={() => setActiveTab('today')}
        >
          <Clock
            color={activeTab === 'today' ? currentTheme.accent : currentTheme.secondaryText}
            size={18}
          />
          <Text
            style={[
              styles.tabButtonText,
              {
                color:
                  activeTab === 'today' ? currentTheme.accent : currentTheme.secondaryText,
              },
            ]}
          >
            Today
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'history' && [
              styles.activeTab,
              { borderBottomColor: currentTheme.accent },
            ],
          ]}
          onPress={() => setActiveTab('history')}
        >
          <Calendar
            color={activeTab === 'history' ? currentTheme.accent : currentTheme.secondaryText}
            size={18}
          />
          <Text
            style={[
              styles.tabButtonText,
              {
                color:
                  activeTab === 'history' ? currentTheme.accent : currentTheme.secondaryText,
              },
            ]}
          >
            History
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.contentContainer}
      >
        {activeTab === 'today' ? renderTodayTab() : renderHistoryTab()}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  backButton: {
    padding: 8,
  },
  tabNavigation: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  tabButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomWidth: 2,
  },
  tabButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  contentContainer: {
    flex: 1,
  },
  tabContent: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
    letterSpacing: 0.3,
  },
  noteDisplayCard: {
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  noteCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  noteTextContent: {
    flex: 1,
    gap: 6,
  },
  noteHeading: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  noteContent: {
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.2,
  },
  lastEditedTime: {
    fontSize: 11,
    marginTop: 4,
    fontWeight: '500',
  },
  noteActionsContainer: {
    flexDirection: 'column',
    gap: 8,
  },
  actionButton: {
    padding: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noteInputCard: {
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    gap: 12,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  input: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    borderWidth: 1,
  },
  contentInput: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    borderWidth: 1,
    height: 100,
  },
  charCount: {
    fontSize: 11,
    textAlign: 'right',
    fontWeight: '500',
  },
  errorContainer: {
    paddingHorizontal: 2,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 8,
    flex: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  monthSection: {
    marginBottom: 20,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  monthTitle: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  dateGroup: {
    marginBottom: 14,
  },
  dateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  dateText: {
    fontSize: 14,
    fontWeight: '600',
  },
  lastEditedText: {
    fontSize: 11,
    fontWeight: '500',
  },
  historyNoteCard: {
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  historyNoteContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  historyNoteText: {
    flex: 1,
    gap: 6,
  },
  historyNoteHeading: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  historyNoteBody: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  historyActionsContainer: {
    flexDirection: 'column',
    gap: 8,
    alignItems: 'flex-end',
  },
  editingContainer: {
    gap: 10,
  },
  editingInput: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    borderWidth: 1,
  },
  editingContentInput: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 12,
    borderWidth: 1,
    height: 80,
  },
  editingButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  editingButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  editingButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
  },
});
