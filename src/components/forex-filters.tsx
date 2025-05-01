"use client";

import * as React from "react";
import { subDays } from "date-fns";
import { Filter, CalendarDays } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { Button } from "@/components/ui/button";

// Mock currency pairs - replace with actual data source if available
const CURRENCY_PAIRS = [
  "EUR/USD",
  "USD/JPY",
  "GBP/USD",
  "USD/CHF",
  "AUD/USD",
  "USD/CAD",
  "NZD/USD",
];

interface ForexFiltersProps {
  currencyPair: string;
  startDate: Date;
  endDate: Date;
  onFiltersChange: (filters: {
    currencyPair?: string;
    startDate?: Date;
    endDate?: Date;
  }) => void;
}

export function ForexFilters({
  currencyPair,
  startDate,
  endDate,
  onFiltersChange,
}: ForexFiltersProps) {
  const handleCurrencyChange = (value: string) => {
    onFiltersChange({ currencyPair: value });
  };

  const handleStartDateChange = (date: Date | undefined) => {
    if (date) {
      onFiltersChange({ startDate: date });
    }
  };

  const handleEndDateChange = (date: Date | undefined) => {
    if (date) {
      onFiltersChange({ endDate: date });
    }
  };

  return (
    <Card className="shadow-md">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-medium">
          <Filter className="mr-2 inline-block h-5 w-5 text-primary" />
          Filter Data
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-6 sm:grid-cols-3">
          <div className="grid gap-2">
            <Label htmlFor="currency-pair">Currency Pair</Label>
            <Select value={currencyPair} onValueChange={handleCurrencyChange}>
              <SelectTrigger id="currency-pair">
                <SelectValue placeholder="Select Pair" />
              </SelectTrigger>
              <SelectContent>
                {CURRENCY_PAIRS.map((pair) => (
                  <SelectItem key={pair} value={pair}>
                    {pair}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="start-date">Start Date</Label>
            <DatePicker date={startDate} setDate={handleStartDateChange} placeholder="Start Date"/>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="end-date">End Date</Label>
             <DatePicker date={endDate} setDate={handleEndDateChange} placeholder="End Date"/>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
