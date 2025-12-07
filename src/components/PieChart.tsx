import { CategoryBreakdown } from '../types';

interface PieChartProps {
  data: CategoryBreakdown[];
}

const COLORS = [
  '#3B82F6',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#8B5CF6',
  '#EC4899',
];

export default function PieChart({ data }: PieChartProps) {
  const total = data.reduce((sum, item) => sum + item.minutes, 0);

  let currentAngle = 0;
  const paths = data.map((item, index) => {
    const percentage = (item.minutes / total) * 100;
    const angle = (percentage / 100) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle = endAngle;

    const startX = 50 + 40 * Math.cos((startAngle - 90) * (Math.PI / 180));
    const startY = 50 + 40 * Math.sin((startAngle - 90) * (Math.PI / 180));
    const endX = 50 + 40 * Math.cos((endAngle - 90) * (Math.PI / 180));
    const endY = 50 + 40 * Math.sin((endAngle - 90) * (Math.PI / 180));

    const largeArcFlag = angle > 180 ? 1 : 0;

    return {
      d: `M 50 50 L ${startX} ${startY} A 40 40 0 ${largeArcFlag} 1 ${endX} ${endY} Z`,
      color: COLORS[index % COLORS.length],
      item,
    };
  });

  return (
    <div className="flex flex-col md:flex-row items-center gap-8">
      <svg viewBox="0 0 100 100" className="w-64 h-64">
        {paths.map((path, index) => (
          <path
            key={index}
            d={path.d}
            fill={path.color}
            className="hover:opacity-80 transition-opacity cursor-pointer"
          />
        ))}
      </svg>

      <div className="flex-1 space-y-3">
        {data.map((item, index) => (
          <div key={item.category} className="flex items-center gap-3">
            <div
              className="w-4 h-4 rounded"
              style={{ backgroundColor: COLORS[index % COLORS.length] }}
            />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-900">
                  {item.category}
                </span>
                <span className="text-gray-600">
                  {Math.floor(item.minutes / 60)}h {item.minutes % 60}m
                </span>
              </div>
              <div className="text-sm text-gray-500">
                {item.percentage.toFixed(1)}%
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
