import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Activity, ActivityCategory } from '../types';
import { Calendar, Plus, Trash2, Edit2, BarChart3, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CATEGORIES: ActivityCategory[] = [
  'Work',
  'Study',
  'Sleep',
  'Entertainment',
  'Exercise',
  'Other',
];

const MAX_MINUTES_PER_DAY = 1440;

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(false);

  const [activityName, setActivityName] = useState('');
  const [category, setCategory] = useState<ActivityCategory>('Work');
  const [duration, setDuration] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    if (selectedDate) {
      loadActivities();
    }
  }, [selectedDate]);

  const loadActivities = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('activities')
      .select('*')
      .eq('user_id', user?.id)
      .eq('date', selectedDate)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setActivities(data);
    }
    setLoading(false);
  };

  const totalMinutes = activities.reduce(
    (sum, activity) => sum + activity.duration_minutes,
    0
  );
  const remainingMinutes = MAX_MINUTES_PER_DAY - totalMinutes;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!activityName || !duration) return;

    const durationNum = parseInt(duration);
    if (durationNum <= 0 || isNaN(durationNum)) return;

    if (editingId) {
      const currentActivity = activities.find((a) => a.id === editingId);
      const otherActivitiesTotal = activities
        .filter((a) => a.id !== editingId)
        .reduce((sum, a) => sum + a.duration_minutes, 0);

      if (otherActivitiesTotal + durationNum > MAX_MINUTES_PER_DAY) {
        alert('Total minutes cannot exceed 1440 minutes per day');
        return;
      }

      const { error } = await supabase
        .from('activities')
        .update({
          activity_name: activityName,
          category,
          duration_minutes: durationNum,
        })
        .eq('id', editingId);

      if (!error) {
        setEditingId(null);
        resetForm();
        loadActivities();
      }
    } else {
      if (totalMinutes + durationNum > MAX_MINUTES_PER_DAY) {
        alert('Total minutes cannot exceed 1440 minutes per day');
        return;
      }

      const { error } = await supabase.from('activities').insert({
        user_id: user?.id,
        date: selectedDate,
        activity_name: activityName,
        category,
        duration_minutes: durationNum,
      });

      if (!error) {
        resetForm();
        loadActivities();
      }
    }
  };

  const handleEdit = (activity: Activity) => {
    setEditingId(activity.id);
    setActivityName(activity.activity_name);
    setCategory(activity.category as ActivityCategory);
    setDuration(activity.duration_minutes.toString());
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('activities').delete().eq('id', id);

    if (!error) {
      loadActivities();
    }
  };

  const resetForm = () => {
    setActivityName('');
    setCategory('Work');
    setDuration('');
    setEditingId(null);
  };

  const formatMinutes = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center gap-3 mb-6">
          <Calendar className="w-6 h-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900">
            Daily Activity Tracker
          </h2>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Date
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Activity Name
            </label>
            <input
              type="text"
              value={activityName}
              onChange={(e) => setActivityName(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              placeholder="e.g., Team Meeting, Gym Session"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ActivityCategory)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Duration (minutes)
              </label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                placeholder="60"
                min="1"
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className={`flex items-center gap-2 text-sm font-medium ${
              remainingMinutes < 0 ? 'text-red-600' : 'text-gray-600'
            }`}>
              <AlertCircle className="w-4 h-4" />
              <span>
                Remaining: {remainingMinutes} minutes
                {remainingMinutes < 0 && ' (Exceeded!)'}
              </span>
            </div>

            <div className="flex gap-2">
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium transition-colors"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-lg transition-all shadow-lg hover:shadow-xl"
              >
                <Plus className="w-4 h-4" />
                {editingId ? 'Update' : 'Add'} Activity
              </button>
            </div>
          </div>
        </form>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
        </div>
      ) : (
        <>
          {activities.length > 0 && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">
                  Activities ({formatMinutes(totalMinutes)} logged)
                </h3>
                {totalMinutes > 0 && (
                  <button
                    onClick={() => navigate(`/dashboard/${selectedDate}`)}
                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-medium px-4 py-2 rounded-lg transition-all shadow-md hover:shadow-lg"
                  >
                    <BarChart3 className="w-4 h-4" />
                    Analyze
                  </button>
                )}
              </div>

              <div className="space-y-3">
                {activities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">
                        {activity.activity_name}
                      </h4>
                      <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md font-medium">
                          {activity.category}
                        </span>
                        <span>{formatMinutes(activity.duration_minutes)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(activity)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(activity.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activities.length === 0 && (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
              <div className="text-6xl mb-4">📊</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                No activities yet
              </h3>
              <p className="text-gray-600">
                Start tracking your day by adding your first activity above
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
