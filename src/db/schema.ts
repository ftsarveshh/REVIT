import { appSchema, tableSchema } from '@nozbe/watermelondb'

export const schema = appSchema({
  version: 2,
  tables: [
    tableSchema({
      name: 'habits',
      columns: [
        { name: 'title', type: 'string' },
        { name: 'created_at', type: 'number' },
        { name: 'date', type: 'string', isOptional: true }, // YYYY-MM-DD format for consistency
      ],
    }),
    tableSchema({
      name: 'transactions',
      columns: [
        { name: 'amount', type: 'number' },
        { name: 'type', type: 'string' }, // 'income' | 'expense'
        { name: 'category', type: 'string' },
        { name: 'date', type: 'string' }, // YYYY-MM-DD format - device date
        { name: 'notes', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number' }, // Timestamp for sorting
        { name: 'updated_at', type: 'number', isOptional: true }, // For edit tracking
      ],
    }),
    tableSchema({
      name: 'food_logs',
      columns: [
        { name: 'name', type: 'string' },
        { name: 'calories', type: 'number' },
        { name: 'protein', type: 'number', isOptional: true },
        { name: 'carbs', type: 'number', isOptional: true },
        { name: 'fat', type: 'number', isOptional: true },
        { name: 'date', type: 'string' }, // YYYY-MM-DD format - device date
        { name: 'quantity', type: 'number', isOptional: true },
        { name: 'created_at', type: 'number' }, // Timestamp for sorting
      ],
    }),
    tableSchema({
      name: 'run_sessions',
      columns: [
        { name: 'distance', type: 'number' },
        { name: 'steps', type: 'number' },
        { name: 'calories', type: 'number' },
        { name: 'duration', type: 'number' }, // in minutes
        { name: 'date', type: 'string' }, // YYYY-MM-DD format - device date
        { name: 'gps_coordinates', type: 'string', isOptional: true }, // JSON string
        { name: 'created_at', type: 'number' }, // Timestamp for sorting
      ],
    }),
    tableSchema({
      name: 'sleep_sessions',
      columns: [
        { name: 'date', type: 'string' }, // YYYY-MM-DD format - device date
        { name: 'bed_time', type: 'string' }, // HH:MM format
        { name: 'wake_time', type: 'string' }, // HH:MM format
        { name: 'duration', type: 'number' }, // in hours
        { name: 'quality', type: 'number' }, // 1-10 scale
        { name: 'notes', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number' }, // Timestamp for sorting
      ],
    }),
    tableSchema({
      name: 'weight_progress',
      columns: [
        { name: 'weight', type: 'number' },
        { name: 'bmi', type: 'number' },
        { name: 'date', type: 'string' }, // YYYY-MM-DD format - device date
        { name: 'notes', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number' }, // Full timestamp (ISO format)
      ],
    }),
  ],
})
