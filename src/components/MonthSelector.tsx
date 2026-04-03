import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Lock, Calendar } from 'lucide-react';

interface MonthSelectorProps {
  currentMonth: string;
  selectedMonth: string;
  onMonthChange: (month: string) => void;
}

export function MonthSelector({ currentMonth, selectedMonth, onMonthChange }: MonthSelectorProps) {
  // Generate last 6 months for selection
  const getAvailableMonths = () => {
    const months: string[] = [];
    const now = new Date();
    
    for (let i = 0; i < 6; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      months.push(monthStr);
    }
    
    return months;
  };

  const availableMonths = getAvailableMonths();
  const isCurrentMonth = selectedMonth === currentMonth;

  const formatMonthYear = (monthStr: string) => {
    const [year, month] = monthStr.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, 1);
    return date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  };

  const handlePrevious = () => {
    const currentIndex = availableMonths.indexOf(selectedMonth);
    if (currentIndex < availableMonths.length - 1) {
      onMonthChange(availableMonths[currentIndex + 1]);
    }
  };

  const handleNext = () => {
    const currentIndex = availableMonths.indexOf(selectedMonth);
    if (currentIndex > 0) {
      onMonthChange(availableMonths[currentIndex - 1]);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Month Selection
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={handlePrevious}
            disabled={availableMonths.indexOf(selectedMonth) >= availableMonths.length - 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <div className="flex-1 text-center">
            <div className="text-2xl font-bold">{formatMonthYear(selectedMonth)}</div>
            <div className="flex items-center justify-center gap-2 mt-1">
              {!isCurrentMonth ? (
                <span className="flex items-center gap-1 text-sm text-amber-600 bg-amber-50 px-2 py-1 rounded-full">
                  <Lock className="h-3 w-3" />
                  Read-only
                </span>
              ) : (
                <span className="text-sm text-green-600 bg-green-50 px-2 py-1 rounded-full">
                  Active Month
                </span>
              )}
            </div>
          </div>

          <Button
            variant="outline"
            size="icon"
            onClick={handleNext}
            disabled={availableMonths.indexOf(selectedMonth) <= 0}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 justify-center">
          {availableMonths.map((month) => (
            <Button
              key={month}
              variant={selectedMonth === month ? 'default' : 'outline'}
              size="sm"
              onClick={() => onMonthChange(month)}
              className="text-xs"
            >
              {formatMonthYear(month)}
              {month === currentMonth && (
                <span className="ml-1 text-[10px] opacity-70">(Current)</span>
              )}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
