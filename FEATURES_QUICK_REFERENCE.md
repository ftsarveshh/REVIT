# Quick Reference Guide - New Features

## 🎯 Three New Home Screen Features

---

## 1️⃣ Year Progress Card

### What Users See
A beautiful card showing:
- **365 Days** (2026 is not a leap year)
- **40 Days Completed** (as of Feb 9, 2026)
- **10.96% Progress** with visual progress bar
- **325 Days Remaining**

### Component Location
`components/YearProgressCard.tsx`

### Usage
```tsx
<YearProgressCard year={new Date().getFullYear()} />
```

### Key Calculations
- Automatically detects leap years (366 vs 365 days)
- Calculates from Jan 1 to current date
- Updates daily with current date

---

## 2️⃣ Monthly Money Indicators

### What Users See in Summary Card
- **Monthly Income**: Shows only current month total
- **Monthly Expense**: Shows only current month total
- **Net Savings**: Income - Expense (auto-calculated)

**These refresh automatically on the 1st of each month**

### Key Utility Functions
```typescript
import {
  getMonthlyIncome,
  getMonthlyExpense,
  getMonthlyNetSavings,
} from '@/utilities/monthlyIndicatorUtils';

// Usage in Home screen
const monthlyIncome = getMonthlyIncome(transactions);
const monthlyExpense = getMonthlyExpense(transactions);
const netSavings = getMonthlyNetSavings(transactions);
```

### How It Works
- Filters transactions by current month/year only
- Automatically resets when month changes
- No manual intervention needed

---

## 3️⃣ Notes Feature (Complete System)

### 📝 Part A: Daily Notes Input (NotesSection)

#### Features
- ✅ Add up to 2 notes per day
- ✅ Heading: max 25 characters
- ✅ Content: max 200 characters
- ✅ Real-time character counters
- ✅ Validation messages
- ✅ Delete notes
- ✅ Today's notes displayed

#### Component
```tsx
import NotesSection from '@/components/NotesSection';

<NotesSection onViewNotesPress={() => setShowNotesModal(true)} />
```

#### User Flow
1. User types heading (update as they type)
2. User types content (update as they type)
3. Character counts show "15/25" and "120/200" format
4. Click "Add Note" button
5. Note appears above form
6. Can add 2nd note or delete
7. Can click "View Notes" to see history

---

### 📚 Part B: Notes History (NotesViewModal)

#### Features
- ✅ View past 3 months of notes
- ✅ Organized by month → date
- ✅ Shows last edited timestamp
- ✅ Smooth slide-up modal
- ✅ Easy to dismiss

#### Component
```tsx
import NotesViewModal from '@/components/NotesViewModal';

<NotesViewModal visible={showNotesModal} onClose={() => setShowNotesModal(false)} />
```

#### Display Structure
```
February 2026
  2026-02-09
    Last edited: Feb 09, 2026 3:45 PM
    Note 1
    Note 2
  2026-02-08
    Last edited: Feb 08, 2026 10:20 AM
    Note 1
```

---

## 📦 Data Management

### NoteRepository Methods
```typescript
// Persistence layer
noteRepo.getNotes()                    // Get all notes
noteRepo.getNotesByDate(date)          // Get specific date
noteRepo.getNotesByDateRange(start, end) // Get range
noteRepo.addNote(note)                 // Create
noteRepo.updateNote(id, updates)       // Edit
noteRepo.deleteNote(id)                // Delete
```

### AppProvider Exposed Methods
```typescript
const {
  notes,                    // All notes state
  addNote,                  // Add new note (with validation)
  updateNote,               // Edit existing note
  deleteNote,               // Remove note
  getNotesByDate,           // Get notes for specific date
  getNotesByDateRange,      // Get dates in range
  getTodayNotes,            // Get today's notes
  getLast3MonthsNotes,      // Get last 90 days
} = useApp();
```

---

## 🎨 Theme Support

All new components automatically support:
- ✅ Light theme
- ✅ Dark theme
- ✅ System theme preference
- ✅ Dynamic color updates

Uses existing `THEME_CONFIG`:
```typescript
import { THEME_CONFIG } from '@/providers/AppProvider';

const currentTheme = THEME_CONFIG[theme];
// Access: currentTheme.background, currentTheme.text, etc.
```

---

## 📋 Data Types

### Note Type
```typescript
interface Note {
  id: string;          // Auto-generated timestamp
  heading: string;     // Max 25 chars
  content: string;     // Max 200 chars
  date: string;        // YYYY-MM-DD
  createdAt: string;   // ISO timestamp
  updatedAt: string;   // ISO timestamp
}
```

---

## ✅ Validation Rules

### Notes Validation
- Heading: Required + ≤ 25 characters
- Content: Required + ≤ 200 characters
- Max 2 notes per day
- Real-time character counters
- Clear error messages

### Monthly Calculations
- Only current month transactions
- Auto-resets on 1st of month
- Accounts for leap years
- Locale-aware (device date format)

---

## 🚀 Usage Example

### Complete Home Screen Integration
```tsx
import YearProgressCard from '@/components/YearProgressCard';
import NotesSection from '@/components/NotesSection';
import NotesViewModal from '@/components/NotesViewModal';
import { getMonthlyIncome, getMonthlyExpense, getMonthlyNetSavings } 
  from '@/utilities/monthlyIndicatorUtils';

export default function HomeScreen() {
  const [showNotesModal, setShowNotesModal] = useState(false);
  const { transactions } = useApp();

  const monthlyIncome = getMonthlyIncome(transactions);
  const monthlyExpense = getMonthlyExpense(transactions);
  const netSavings = getMonthlyNetSavings(transactions);

  return (
    <>
      <ScrollView>
        {/* ... other components ... */}
        
        <YearProgressCard year={new Date().getFullYear()} />
        
        <NotesSection onViewNotesPress={() => setShowNotesModal(true)} />
        
        {/* Money indicators using monthly data */}
        <SummaryCard>
          <Text>Monthly Income: {monthlyIncome}</Text>
          <Text>Monthly Expense: {monthlyExpense}</Text>
          <Text>Net Savings: {netSavings}</Text>
        </SummaryCard>
      </ScrollView>
      
      <NotesViewModal 
        visible={showNotesModal} 
        onClose={() => setShowNotesModal(false)} 
      />
    </>
  );
}
```

---

## 🐛 Debugging Tips

### Check Notes Storage
```typescript
// In AppProvider console logs
console.log('Notes loaded:', notes);
console.log('Today notes:', getTodayNotes());
console.log('Last 3 months:', getLast3MonthsNotes());
```

### Monthly Calculations
```typescript
import { getMonthlyTransactions } from '@/utilities/monthlyIndicatorUtils';

const currentMonthTx = getMonthlyTransactions(transactions);
console.log('Current month transactions:', currentMonthTx);
```

### Theme Debugging
```typescript
const { theme } = useApp();
console.log('Current theme:', theme);
console.log('Theme colors:', THEME_CONFIG[theme]);
```

---

## 📱 Mobile Responsiveness

All components are fully responsive:
- ✅ Mobile phones (iPhone, Android)
- ✅ Tablets (iPad)
- ✅ Landscape orientation
- ✅ Touch gestures
- ✅ Accessible text sizes

---

## 🔒 Data Persistence

- Notes are saved to device storage (AsyncStorage)
- Data persists across app sessions
- No cloud sync (local only)
- Can be exported if needed

---

## 🎯 Performance Notes

- Monthly calculations are O(n) where n = transaction count
- Notes modal uses memoization for efficient grouping
- No server calls required
- Instant UI updates

---

## 📞 Support

For issues or questions about these features, refer to:
- `FEATURES_IMPLEMENTATION_SUMMARY.md` - Detailed documentation
- Individual component files for implementation details
- `monthlyIndicatorUtils.ts` - Monthly calculation logic
- `NoteRepository.ts` - Data persistence layer
