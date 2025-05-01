"use client";

import * as React from "react";
import type { ForexData } from "@/services/database";
import { format } from "date-fns";
import { TrendingUp } from "lucide-react";
import {
  Line,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

interface ForexChartProps {
  data: ForexData[];
  currencyPair: string;
}

export function ForexChart({ data, currencyPair }: ForexChartProps) {
  const chartConfig = {
    close: {
      label: "Close Price",
      color: "hsl(var(--chart-1))", // Use primary color from theme
    },
  };

  const formattedData = React.useMemo(() => {
    return data.map((item) => ({
      ...item,
      // Format timestamp for display on X-axis
      formattedTimestamp: format(new Date(item.timestamp), "MMM d, HH:mm"),
    }));
  }, [data]);

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-6 w-6 text-primary" />
          {currencyPair} Trend
        </CardTitle>
        <CardDescription>Closing Price Over Time</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={formattedData}
              margin={{
                top: 5,
                right: 20,
                left: 10,
                bottom: 5,
              }}
              accessibilityLayer
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="formattedTimestamp"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={(value) => value} // Display formatted timestamp
                angle={-30} // Angle ticks for better readability if needed
                textAnchor="end"
                interval="preserveStartEnd" // Adjust interval as needed
                minTickGap={40} // Ensure ticks don't overlap too much
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={(value) => `$${value.toFixed(4)}`} // Format price
                domain={["auto", "auto"]} // Auto-scale Y-axis
              />
              <Tooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    indicator="dot"
                    labelFormatter={(value, payload) => {
                        // Show full timestamp in tooltip
                        const item = payload?.[0]?.payload as ForexData | undefined;
                        return item ? format(new Date(item.timestamp), 'PPpp') : value;
                    }}
                    formatter={(value, name) => (
                      <>
                        <div className="font-medium">
                          {chartConfig[name as keyof typeof chartConfig]?.label}
                        </div>
                        <div>{`$${Number(value).toFixed(4)}`}</div>
                      </>
                    )}
                  />
                }
              />
              <Line
                dataKey="close"
                type="monotone"
                stroke={`var(--color-close)`}
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
