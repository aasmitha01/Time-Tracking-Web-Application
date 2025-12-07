import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Activity, CategoryBreakdown } from '../types';
import { ArrowLeft, Calendar, Clock, ListChecks } from 'lucide-react';
import PieChart from '../components/PieChart';

export default function DashboardPage() {
  const { date } = useParams<{ date: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (date) {
      loadActivities();
    }
  }, [date]);

  const loadActivities = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('activities')
      .select('*')
      .eq('user_id', user?.id)
      .eq('date', date);

    if (!error && data) {
      setActivities(data);
    }
    setLoading(false);
  };

  const totalMinutes = activities.reduce(
    (sum, activity) => sum + activity.duration_minutes,
    0
  );

  const categoryBreakdown: CategoryBreakdown[] = activities.reduce(
    (acc: CategoryBreakdown[], activity) => {
      const existing = acc.find((item) => item.category === activity.category);
      if (existing) {
        existing.minutes += activity.duration_minutes;
      } else {
        acc.push({
          category: activity.category,
          minutes: activity.duration_minutes,
          percentage: 0,
        });
      }
      return acc;
    },
    []
  );

  categoryBreakdown.forEach((item) => {
    item.percentage = (item.minutes / totalMinutes) * 100;
  });

  categoryBreakdown.sort((a, b) => b.minutes - a.minutes);

  const formatDate = (dateString: string) => {
    const d = new Date(dateString + 'T00:00:00');
    return d.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-12 text-center">
          <div className="text-8xl mb-6">📊</div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            No data available
          </h2>
          <p className="text-gray-600 mb-8">
            No activities were logged for this date. Start tracking your day to
            see analytics here.
          </p>
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-lg transition-all shadow-lg hover:shadow-xl"
          >
            <ArrowLeft className="w-4 h-4" />
            Start logging your day
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/')}
            className="p-2 hover:bg-white/50 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-gray-700" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Analytics Dashboard
            </h1>
            <p className="text-gray-600 flex items-center gap-2 mt-1">
              <Calendar className="w-4 h-4" />
              {formatDate(date!)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-blue-100 rounded-xl">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-600">Total Time</h3>
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {((totalMinutes / 1440) * 100).toFixed(1)}% of day
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-green-100 rounded-xl">
                <ListChecks className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-600">Activities</h3>
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {activities.length}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Tracked activities
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-purple-100 rounded-xl">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-600">Categories</h3>
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {categoryBreakdown.length}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Different categories
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Time Breakdown by Category
          </h2>
          <PieChart data={categoryBreakdown} />
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            All Activities
          </h2>
          <div className="space-y-3">
            {activities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
              >
                <div>
                  <h4 className="font-semibold text-gray-900">
                    {activity.activity_name}
                  </h4>
                  <span className="text-sm text-gray-600">
                    {activity.category}
                  </span>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900">
                    {Math.floor(activity.duration_minutes / 60)}h{' '}
                    {activity.duration_minutes % 60}m
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center text-gray-600 text-sm py-4">
          Dashboard layout and chart visualization designed with AI assistance
        </div>
      </div>
    </div>
  );
}
