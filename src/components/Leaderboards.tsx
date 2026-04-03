import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trophy, TrendingUp, ShoppingCart, DollarSign, Percent, Medal } from 'lucide-react';
import type { TeamMemberStats } from '@/types';

interface LeaderboardsProps {
  rankingsByGMV: TeamMemberStats[];
  rankingsByCount: TeamMemberStats[];
  rankingsByProfit: TeamMemberStats[];
  rankingsByMargin: TeamMemberStats[];
}

export function Leaderboards({
  rankingsByGMV,
  rankingsByCount,
  rankingsByProfit,
  rankingsByMargin,
}: LeaderboardsProps) {
  const formatINR = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Medal className="h-6 w-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="h-6 w-6 text-gray-400" />;
    if (rank === 3) return <Medal className="h-6 w-6 text-amber-600" />;
    return <span className="text-lg font-bold text-gray-500 w-6 text-center">{rank}</span>;
  };

  const RankedList = ({ 
    data, 
    valueKey, 
    formatValue 
  }: { 
    data: TeamMemberStats[]; 
    valueKey: keyof TeamMemberStats;
    formatValue: (val: number) => string;
  }) => (
    <div className="space-y-3">
      {data.length === 0 ? (
        <p className="text-center text-gray-500 py-8">No data available</p>
      ) : (
        data.map((member, index) => (
          <div
            key={member.name}
            className={`flex items-center gap-4 p-4 rounded-lg ${
              index < 3 ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200' : 'bg-gray-50'
            }`}
          >
            <div className="flex-shrink-0">
              {getRankIcon(index + 1)}
            </div>
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900">{member.name}</h4>
              <p className="text-sm text-gray-500">
                {member.bookingCount} booking{member.bookingCount !== 1 ? 's' : ''}
              </p>
            </div>
            <div className="text-right">
              <p className="font-bold text-lg text-blue-600">
                {formatValue(member[valueKey] as number)}
              </p>
            </div>
          </div>
        ))
      )}
    </div>
  );

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="h-6 w-6 text-yellow-500" />
          Team Leaderboards
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="gmv" className="w-full">
          <TabsList className="grid grid-cols-4 w-full">
            <TabsTrigger value="gmv" className="flex items-center gap-1">
              <TrendingUp className="h-4 w-4" />
              <span className="hidden sm:inline">GMV</span>
            </TabsTrigger>
            <TabsTrigger value="count" className="flex items-center gap-1">
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">Count</span>
            </TabsTrigger>
            <TabsTrigger value="profit" className="flex items-center gap-1">
              <DollarSign className="h-4 w-4" />
              <span className="hidden sm:inline">Profit</span>
            </TabsTrigger>
            <TabsTrigger value="margin" className="flex items-center gap-1">
              <Percent className="h-4 w-4" />
              <span className="hidden sm:inline">Margin</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="gmv" className="mt-4">
            <h3 className="text-lg font-semibold mb-4 text-gray-700">
              Top Performers by GMV Contribution
            </h3>
            <RankedList
              data={rankingsByGMV}
              valueKey="totalGMV"
              formatValue={formatINR}
            />
          </TabsContent>

          <TabsContent value="count" className="mt-4">
            <h3 className="text-lg font-semibold mb-4 text-gray-700">
              Top Performers by Booking Count
            </h3>
            <RankedList
              data={rankingsByCount}
              valueKey="bookingCount"
              formatValue={(val) => `${val} bookings`}
            />
          </TabsContent>

          <TabsContent value="profit" className="mt-4">
            <h3 className="text-lg font-semibold mb-4 text-gray-700">
              Top Performers by Total Profit
            </h3>
            <RankedList
              data={rankingsByProfit}
              valueKey="totalProfit"
              formatValue={formatINR}
            />
          </TabsContent>

          <TabsContent value="margin" className="mt-4">
            <h3 className="text-lg font-semibold mb-4 text-gray-700">
              Top Performers by Average Profit Margin
            </h3>
            <RankedList
              data={rankingsByMargin}
              valueKey="avgProfitMargin"
              formatValue={(val) => `${(val as number).toFixed(2)}%`}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
