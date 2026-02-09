import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  FlatList,
} from 'react-native';
import { X } from 'lucide-react-native';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';
import { getMonthName } from '@/utilities/dateUtils';

interface NotesViewModalProps {
  visible: boolean;
  onClose: () => void;
}

interface GroupedNote {
  date: string;
  lastEdited: string;
  notes: any[];
}

export default function NotesViewModal({ visible, onClose }: NotesViewModalProps) {
  const { theme, getLast6MonthsNotes } = useApp();
  const currentTheme = THEME_CONFIG[theme];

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
      const monthName = getMonthName(date.getMonth());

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

  const renderNoteItem = ({ item }: { item: any }) => (
    <View
      key={item.id}
      style={[styles.noteCard, { backgroundColor: currentTheme.secondaryBackground, borderColor: currentTheme.border }]}
    >
      <Text style={[styles.noteHeading, { color: currentTheme.text }]}>{item.heading}</Text>
      <Text style={[styles.noteContent, { color: currentTheme.secondaryText }]}>{item.content}</Text>
    </View>
  );

  const renderDateGroup = ({ item }: { item: GroupedNote }) => (
    <View key={item.date} style={styles.dateGroupSection}>
      <View style={styles.dateHeader}>
        <Text style={[styles.dateText, { color: currentTheme.text }]}>{item.date}</Text>
        <Text style={[styles.lastEditedText, { color: currentTheme.secondaryText }]}>
          Last edited: {item.lastEdited}
        </Text>
      </View>
      <View style={styles.notesListForDate}>
        {item.notes.map((note) => (
          <View
            key={note.id}
            style={[
              styles.noteCard,
              { backgroundColor: currentTheme.secondaryBackground, borderColor: currentTheme.border },
            ]}
          >
            <Text style={[styles.noteHeading, { color: currentTheme.text }]}>
              {note.heading}
            </Text>
            <Text style={[styles.noteContent, { color: currentTheme.secondaryText }]}>
              {note.content}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );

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
                  <Text style={[styles.noteHeading, { color: currentTheme.text }]}>
                    {note.heading}
                  </Text>
                  <Text style={[styles.noteContent, { color: currentTheme.secondaryText }]}>
                    {note.content}
                  </Text>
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
      <View style={[styles.overlay, { backgroundColor: 'rgba(0, 0, 0, 0.5)' }]}>
        <View
          style={[
            styles.modalContent,
            { backgroundColor: currentTheme.background, borderColor: currentTheme.border },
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
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    paddingBottom: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  notesContainer: {
    flex: 1,
  },
  notesContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  monthGroupSection: {
    marginBottom: 20,
  },
  monthName: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  dateGroupSection: {
    marginBottom: 12,
  },
  dateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  dateText: {
    fontSize: 14,
    fontWeight: '600',
  },
  lastEditedText: {
    fontSize: 11,
    fontStyle: 'italic',
  },
  notesListForDate: {
    gap: 8,
  },
  noteCard: {
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  noteHeading: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  noteContent: {
    fontSize: 13,
    lineHeight: 18,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 14,
    textAlign: 'center',
  },
});
