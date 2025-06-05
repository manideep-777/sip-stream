
'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/lib/firebase/config';
import { getAllOrdersAdmin, type StoredOrderWithId } from '@/lib/firebase/firestore';
import SectionTitle from '@/components/SectionTitle';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, BarChart3, DollarSign, ShoppingBag, Percent, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useToast } from '@/hooks/use-toast';

interface AnalyticsData {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  salesByMonth: Array<{ name: string; sales: number }>;
}

const chartConfig = {
  sales: {
    label: 'Sales ($)',
    color: 'hsl(var(--accent))',
  },
} satisfies ChartConfig;


export default function AdminAnalyticsPage() {
  const { currentUser, isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading) {
      if (!currentUser || !isAdmin) {
        router.replace('/admin/login');
        return;
      }
      fetchAnalyticsData();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, isAdmin, authLoading, router]);

  const fetchAnalyticsData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const orders = await getAllOrdersAdmin(db);
      
      let totalRevenue = 0;
      const completedOrders = orders.filter(order => order.status === 'completed');
      completedOrders.forEach(order => {
        totalRevenue += order.totalAmount;
      });

      const totalOrders = orders.length;
      const averageOrderValue = totalOrders > 0 ? totalRevenue / completedOrders.length : 0; // Based on completed orders for revenue

      const salesByMonthMap: { [month: string]: number } = {};
      completedOrders.forEach(order => {
        if (order.createdAt) {
          const monthYear = format(order.createdAt.toDate(), 'MMM yyyy'); // e.g., "Jun 2024"
          salesByMonthMap[monthYear] = (salesByMonthMap[monthYear] || 0) + order.totalAmount;
        }
      });
      
      const salesByMonthForChart = Object.entries(salesByMonthMap)
        .map(([name, sales]) => ({ name, sales }))
        // Sort by date for the chart (requires converting 'MMM yyyy' back to a sortable date or ensuring original order)
        // For simplicity, if format was 'yyyy-MM', localeCompare would work. 
        // For 'MMM yyyy', a custom sort or processing before map is better.
        // Let's sort based on actual date from original orders, this is simpler if we re-process slightly
        .sort((a, b) => {
            const dateA = new Date(a.name); // "Jun 2024" can be parsed by Date constructor
            const dateB = new Date(b.name);
            return dateA.getTime() - dateB.getTime();
        });


      setAnalyticsData({
        totalRevenue,
        totalOrders,
        averageOrderValue,
        salesByMonth: salesByMonthForChart,
      });

    } catch (err: any) {
      console.error('Error fetching analytics data:', err);
      setError(err.message || 'Failed to load analytics data.');
      toast({
        title: 'Error Loading Analytics',
        description: err.message || 'An unexpected error occurred.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading || (!currentUser && !authLoading) || (!isAdmin && !authLoading && isLoading)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Verifying admin access & loading analytics...</p>
      </div>
    );
  }
  
  if (isLoading) {
     return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground">Loading analytics data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-lg mx-auto text-center py-10">
         <div className="mb-6">
            <Button variant="outline" asChild>
                <Link href="/admin/dashboard">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Dashboard
                </Link>
            </Button>
        </div>
        <Card className="border-destructive shadow-md">
            <CardHeader>
                <CardTitle className="text-destructive flex items-center justify-center">
                    <AlertCircle className="mr-2 h-6 w-6" /> Error
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">{error}</p>
            </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <Button variant="outline" asChild>
          <Link href="/admin/dashboard">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
        <SectionTitle className="mb-0 text-center sm:text-left">Sales Analytics</SectionTitle>
         <div className="w-auto sm:w-[170px]"></div> 
      </div>

      {analyticsData ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="shadow-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
                <DollarSign className="h-5 w-5 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">${analyticsData.totalRevenue.toFixed(2)}</div>
                <p className="text-xs text-muted-foreground">From completed orders</p>
              </CardContent>
            </Card>
            <Card className="shadow-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Orders</CardTitle>
                <ShoppingBag className="h-5 w-5 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">{analyticsData.totalOrders}</div>
                <p className="text-xs text-muted-foreground">All orders placed</p>
              </CardContent>
            </Card>
            <Card className="shadow-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Average Order Value</CardTitle>
                <Percent className="h-5 w-5 text-accent" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-primary">${analyticsData.averageOrderValue.toFixed(2)}</div>
                 <p className="text-xs text-muted-foreground">Based on completed orders</p>
              </CardContent>
            </Card>
          </div>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="font-headline text-xl text-primary flex items-center">
                <BarChart3 className="mr-3 h-6 w-6 text-accent" />
                Sales Over Time
              </CardTitle>
              <CardDescription>Monthly revenue from completed orders.</CardDescription>
            </CardHeader>
            <CardContent>
              {analyticsData.salesByMonth.length > 0 ? (
                <ChartContainer config={chartConfig} className="h-[350px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={analyticsData.salesByMonth}
                      margin={{ top: 5, right: 20, left: -20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis 
                        dataKey="name" 
                        stroke="hsl(var(--muted-foreground))" 
                        fontSize={12} 
                        tickLine={false} 
                        axisLine={false} 
                      />
                      <YAxis 
                        stroke="hsl(var(--muted-foreground))" 
                        fontSize={12} 
                        tickLine={false} 
                        axisLine={false} 
                        tickFormatter={(value) => `$${value}`} 
                       />
                      <Tooltip
                        content={<ChartTooltipContent indicator="dot" hideLabel />}
                        cursor={{ stroke: 'hsl(var(--accent))', strokeWidth: 1.5, strokeDasharray: '3 3' }}

                      />
                      <Legend content={<ChartLegendContent />} />
                      <Line
                        type="monotone"
                        dataKey="sales"
                        stroke={chartConfig.sales.color}
                        strokeWidth={2}
                        dot={{
                          r: 4,
                          fill: chartConfig.sales.color,
                          stroke: 'hsl(var(--background))',
                          strokeWidth: 2,
                        }}
                        activeDot={{
                            r: 6,
                            fill: chartConfig.sales.color,
                            stroke: 'hsl(var(--background))',
                            strokeWidth: 2,
                        }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartContainer>
              ) : (
                <p className="text-muted-foreground text-center py-10">No sales data available to display chart.</p>
              )}
            </CardContent>
          </Card>
        </>
      ) : (
         <p className="text-muted-foreground text-center py-10">No analytics data to display.</p>
      )}
    </div>
  );
}
