"use client";

import * as React from "react";
import type { ForexData, FairValueGap, OrderBlock, LiquidityPool } from "@/services/database";
import { identifyFairValueGaps, identifyOrderBlocks, identifyLiquidityPools } from "@/services/database";
import { format } from "date-fns";
import { Eye, EyeOff, TrendingUp, Settings2 } from "lucide-react";
import {
  Line,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
  ReferenceLine,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter, // Import CardFooter
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Button } from "@/components/ui/button"; // Import Button
import { Label } from "@/components/ui/label"; // Import Label
import { Switch } from "@/components/ui/switch"; // Import Switch
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu"; // Import DropdownMenu components

interface ForexChartProps {
  data: ForexData[];
  currencyPair: string;
}

// Helper to convert ISO string date to timestamp number for Recharts
const dateToTimestamp = (dateString: string): number => new Date(dateString).getTime();


export function ForexChart({ data, currencyPair }: ForexChartProps) {
    const [showFVGs, setShowFVGs] = React.useState(true);
    const [showOBs, setShowOBs] = React.useState(true);
    const [showLiquidity, setShowLiquidity] = React.useState(true);

  const chartConfig = React.useMemo(() => ({ // Use useMemo for config
    close: {
      label: "Close Price",
      color: "hsl(var(--chart-1))", // Use primary color from theme
    },
    fvgBullish: {
      label: "Bullish FVG",
      color: "hsla(var(--chart-3), 0.1)", // Light green with opacity
      stroke: "hsla(var(--chart-3), 0.5)", // Slightly darker border
    },
    fvgBearish: {
      label: "Bearish FVG",
      color: "hsla(var(--chart-2), 0.1)", // Light red/pink with opacity
      stroke: "hsla(var(--chart-2), 0.5)", // Slightly darker border
    },
    obBullish: {
      label: "Bullish OB",
      color: "hsl(var(--chart-1))", // Blue line
    },
    obBearish: {
      label: "Bearish OB",
      color: "hsl(var(--chart-4))", // Orange line
    },
    liqHigh: {
        label: "Liquidity High",
        color: "hsl(var(--accent))", // Accent color for liquidity
    },
    liqLow: {
        label: "Liquidity Low",
        color: "hsl(var(--accent))", // Accent color for liquidity
    },
  }), []); // Empty dependency array means this runs once

  const formattedData = React.useMemo(() => {
     return data.map((item) => ({
      ...item,
      timestampNum: dateToTimestamp(item.timestamp), // Add numeric timestamp
      // Format timestamp for display on X-axis (less frequent ticks)
      formattedTimestamp: format(new Date(item.timestamp), "MMM d"),
      fullTimestamp: format(new Date(item.timestamp), 'PPpp'), // For tooltip
    }));
  }, [data]);

  const fairValueGaps = React.useMemo(() => showFVGs ? identifyFairValueGaps(data) : [], [data, showFVGs]);
  const orderBlocks = React.useMemo(() => showOBs ? identifyOrderBlocks(data, 2) : [], [data, showOBs]); // Example significance factor
  const liquidityPools = React.useMemo(() => showLiquidity ? identifyLiquidityPools(data, 5) : [], [data, showLiquidity]); // Example lookback

  // Find min/max for y-axis domain based on data and annotations
  const yAxisDomain = React.useMemo(() => {
    if (formattedData.length === 0) return ['auto', 'auto'];

    let minPrice = formattedData[0].low;
    let maxPrice = formattedData[0].high;

    formattedData.forEach(d => {
        minPrice = Math.min(minPrice, d.low);
        maxPrice = Math.max(maxPrice, d.high);
    });

    fairValueGaps.forEach(fvg => {
        minPrice = Math.min(minPrice, fvg.low);
        maxPrice = Math.max(maxPrice, fvg.high);
    });
    orderBlocks.forEach(ob => {
        minPrice = Math.min(minPrice, ob.priceLevel);
        maxPrice = Math.max(maxPrice, ob.priceLevel);
    });
     liquidityPools.forEach(liq => {
        minPrice = Math.min(minPrice, liq.priceLevel);
        maxPrice = Math.max(maxPrice, liq.priceLevel);
    });


    const padding = (maxPrice - minPrice) * 0.05; // 5% padding
    return [
        Math.max(0, minPrice - padding), // Ensure min isn't negative
        maxPrice + padding
    ];
  }, [formattedData, fairValueGaps, orderBlocks, liquidityPools]);

  return (
    <Card className="shadow-lg rounded-xl overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
             <CardTitle className="flex items-center gap-2 text-xl font-semibold">
                <TrendingUp className="h-5 w-5 text-primary" />
                {currencyPair} Trend
             </CardTitle>
             {/* --- Settings Dropdown --- */}
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                        <Settings2 className="h-5 w-5" />
                        <span className="sr-only">Chart Settings</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>Display Options</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuCheckboxItem
                        checked={showFVGs}
                        onCheckedChange={setShowFVGs}
                    >
                        Show Fair Value Gaps
                    </DropdownMenuCheckboxItem>
                     <DropdownMenuCheckboxItem
                        checked={showOBs}
                        onCheckedChange={setShowOBs}
                    >
                        Show Order Blocks
                    </DropdownMenuCheckboxItem>
                     <DropdownMenuCheckboxItem
                        checked={showLiquidity}
                        onCheckedChange={setShowLiquidity}
                    >
                        Show Liquidity Pools
                    </DropdownMenuCheckboxItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>

        <CardDescription>Closing Price with ICT/SMC Concepts</CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <ChartContainer config={chartConfig} className="h-[450px] w-full pr-1 pl-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={formattedData}
              margin={{
                top: 5,
                right: 5, // Reduced right margin
                left: -10, // Adjusted left margin for Y-axis labels
                bottom: 40, // Increased bottom margin for angled labels
              }}
              accessibilityLayer
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border) / 0.5)" />
              <XAxis
                dataKey="timestampNum" // Use numeric timestamp for positioning
                type="number"
                domain={['dataMin', 'dataMax']}
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                tickFormatter={(timestamp) => format(new Date(timestamp), "MMM d HH:mm")} // Format tick labels
                angle={-45} // Angle ticks for better readability
                textAnchor="end"
                minTickGap={60} // Adjust minTickGap for density
                interval="preserveStartEnd"
                style={{ fontSize: '0.75rem' }} // Smaller font size
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={(value) => value.toFixed(4)} // Format price
                domain={yAxisDomain} // Apply dynamic domain
                orientation="left" // Standard Y-axis position
                style={{ fontSize: '0.75rem' }} // Smaller font size
                width={70} // Allocate space for labels
              />
              <Tooltip
                cursor={{ stroke: 'hsl(var(--muted-foreground))', strokeDasharray: '3 3' }}
                content={
                  <ChartTooltipContent
                    indicator="dot"
                    labelFormatter={(value, payload) => {
                         // Show full timestamp in tooltip from payload
                        const item = payload?.[0]?.payload;
                        return item?.fullTimestamp || "";
                    }}
                    formatter={(value, name) => {
                       const config = chartConfig[name as keyof typeof chartConfig];
                        if (name === 'close') {
                             return (
                                <>
                                <div className="font-medium text-foreground">
                                    {config?.label}
                                </div>
                                <div>{`${Number(value).toFixed(4)}`}</div>
                                </>
                            );
                        }
                        return null; // Don't show other artificial series in tooltip
                    }}
                     contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)' }} // Style tooltip
                     labelStyle={{ color: 'hsl(var(--foreground))' }} // Style label
                  />
                }
              />

              {/* Draw Fair Value Gaps */}
              {showFVGs && fairValueGaps.map((fvg, index) => (
                 <ReferenceArea
                  key={`fvg-${index}`}
                  x1={dateToTimestamp(fvg.startTimestamp)}
                  x2={dateToTimestamp(fvg.endTimestamp)}
                  y1={fvg.low}
                  y2={fvg.high}
                  fill={fvg.type === 'bullish' ? chartConfig.fvgBullish.color : chartConfig.fvgBearish.color}
                  stroke={fvg.type === 'bullish' ? chartConfig.fvgBullish.stroke : chartConfig.fvgBearish.stroke}
                  strokeOpacity={0.5}
                  fillOpacity={0.2} // More subtle fill
                  ifOverflow="hidden" // Hide if outside chart bounds
                  label={
                     <CustomReferenceLabel
                        value={fvg.midpoint.toFixed(4)}
                        viewBox={undefined} // Let Recharts handle this
                        fill={fvg.type === 'bullish' ? "hsl(var(--chart-3))" : "hsl(var(--chart-2))"}
                        textAnchor="middle"
                        fontSize="10"
                        dy={-4} // Adjust vertical position slightly
                      />
                  }
                />
              ))}

               {/* Draw Order Blocks */}
                {showOBs && orderBlocks.map((ob, index) => (
                  <ReferenceLine
                    key={`ob-${index}`}
                    segment={[{ x: dateToTimestamp(ob.timestamp), y: ob.priceLevel }]} // Start at OB timestamp
                    // Extend to the end of the chart - find max timestamp
                    y={ob.priceLevel}
                    stroke={ob.type === 'bullish' ? chartConfig.obBullish.color : chartConfig.obBearish.color}
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    ifOverflow="extendDomain" // Extend line beyond current data
                    label={{
                        position: 'insideTopRight', // Adjust label position
                        value: `${ob.type === 'bullish' ? 'B' : 'BE'} OB ${ob.priceLevel.toFixed(4)}`,
                        fill: ob.type === 'bullish' ? chartConfig.obBullish.color : chartConfig.obBearish.color,
                        fontSize: 10,
                        dy: -2, // Offset label slightly
                    }}
                  />
               ))}

               {/* Draw Liquidity Pools */}
                {showLiquidity && liquidityPools.map((liq, index) => (
                    <ReferenceLine
                        key={`liq-${index}`}
                        y={liq.priceLevel}
                        stroke={chartConfig.liqHigh.color} // Use accent color
                        strokeWidth={1}
                        strokeDasharray="2 2" // Different dash pattern
                        ifOverflow="extendDomain"
                        label={{
                            position: 'insideBottomRight',
                            value: liq.type === 'high' ? `$${liq.priceLevel.toFixed(4)}` : `$${liq.priceLevel.toFixed(4)}`, // Label as $ Liquidity
                            fill: chartConfig.liqHigh.color,
                            fontSize: 10,
                            dy: liq.type === 'high' ? -2 : 10, // Adjust based on type
                        }}
                    />
                ))}


              <Line
                dataKey="close"
                type="monotone"
                stroke={`var(--color-close)`}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false} // Disable animation for performance with many points
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
       {/* Optional Footer for Legend or Controls */}
       {/*
       <CardFooter className="flex flex-wrap gap-2 pt-4 justify-center text-xs text-muted-foreground">
            <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm" style={{backgroundColor: chartConfig.fvgBullish.stroke}}></span> Bullish FVG</div>
            <div className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm" style={{backgroundColor: chartConfig.fvgBearish.stroke}}></span> Bearish FVG</div>
            <div className="flex items-center gap-1"><span className="w-3 h-0.5" style={{backgroundColor: chartConfig.obBullish.color}}></span> Bullish OB</div>
            <div className="flex items-center gap-1"><span className="w-3 h-0.5" style={{backgroundColor: chartConfig.obBearish.color}}></span> Bearish OB</div>
             <div className="flex items-center gap-1"><span className="w-3 h-0.5 border-t border-dashed" style={{borderColor: chartConfig.liqHigh.color}}></span> Liquidity</div>
        </CardFooter>
        */}
    </Card>
  );
}


// Custom Label Component for ReferenceArea to prevent console warnings
const CustomReferenceLabel = (props: any) => {
  const { viewBox, value, fill, textAnchor, fontSize, dy } = props;
  // Calculate position - Recharts provides x, y in viewBox
  const x = viewBox.x + viewBox.width / 2;
  const y = viewBox.y + viewBox.height / 2; // Adjust as needed, this centers it vertically

  if (!viewBox || typeof x !== 'number' || typeof y !== 'number') {
    return null; // Don't render if viewBox is invalid
  }


  return (
    <text x={x} y={y} dy={dy || 0} fill={fill} fontSize={fontSize || 10} textAnchor={textAnchor || "middle"}>
      {value}
    </text>
  );
};
