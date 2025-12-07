export interface Activity {
  id: string;
  user_id: string;
  date: string;
  activity_name: string;
  category: string;
  duration_minutes: number;
  created_at: string;
}

export type ActivityCategory =
  | 'Work'
  | 'Study'
  | 'Sleep'
  | 'Entertainment'
  | 'Exercise'
  | 'Other';

export interface CategoryBreakdown {
  category: string;
  minutes: number;
  percentage: number;
}
