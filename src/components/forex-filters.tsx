"use client";

import * as React from "react";
import { CalendarDays, CandlestickChart } from "lucide-react"; // Using CandlestickChart for currency

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker"; // Assuming DatePicker is in ui

// Mock currency pairs - replace with actual data source if available
const CURRENCY_PAIRS = [
  "EUR/USD",
  "USD/JPY",
  "GBP/USD",
  "USD/CHF",
  "AUD/USD",
  "USD/CAD",
  "NZD/USD",
  "EUR/JPY",
  "GBP/JPY",
  "EUR/GBP",
];

interface ForexFiltersProps {
  currencyPair: string;
  startDate: Date | undefined; // Allow undefined
  endDate: Date | undefined; // Allow undefined
  onFiltersChange: (filters: {
    currencyPair?: string;
    startDate?: Date;
    endDate?: Date;
  }) => void;
  disabled?: boolean; // Optional disabled state
}

export function ForexFilters({
  currencyPair,
  startDate,
  endDate,
  onFiltersChange,
  disabled = false, // Default to false
}: ForexFiltersProps) {
  const handleCurrencyChange = (value: string) => {
    onFiltersChange({ currencyPair: value });
  };

  const handleStartDateChange = (date: Date | undefined) => {
    // Allow passing undefined to clear the date if DatePicker supports it
    onFiltersChange({ startDate: date });
  };

  const handleEndDateChange = (date: Date | undefined) => {
     // Allow passing undefined
    onFiltersChange({ endDate: date });
  };

  return (
    <Card className="shadow-lg rounded-xl overflow-hidden"> {/* Enhanced styling */}
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 border-b"> {/* Add border */}
        <CardTitle className="text-lg font-semibold flex items-center gap-2"> {/* Adjusted font */}
          <CandlestickChart className="h-5 w-5 text-primary" />
          Filter Market Data
        </CardTitle>
        {/* Can add a Refresh button or other actions here */}
      </CardHeader>
      <CardContent className="pt-4"> {/* Added padding top */}
        <div className="grid gap-4 md:grid-cols-3 md:gap-6"> {/* Increased gap */}
          {/* Currency Pair Selector */}
          <div className="grid gap-1.5"> {/* Reduced gap for label/input */}
            <Label htmlFor="currency-pair" className="text-sm font-medium">Currency Pair</Label>
            <Select
              value={currencyPair}
              onValueChange={handleCurrencyChange}
              disabled={disabled}
             >
              <SelectTrigger id="currency-pair" className="rounded-md h-10"> {/* Consistent height/rounding */}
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

          {/* Start Date Picker */}
          <div className="grid gap-1.5">
            <Label htmlFor="start-date" className="text-sm font-medium flex items-center gap-1">
                <CalendarDays className="h-4 w-4 text-muted-foreground"/> Start Date
            </Label>
            <DatePicker
                id="start-date"
                date={startDate}
                setDate={handleStartDateChange}
                placeholder="Select Start Date"
                disabled={disabled}
                className="rounded-md h-10" // Consistent styling
            />
          </div>

           {/* End Date Picker */}
          <div className="grid gap-1.5">
            <Label htmlFor="end-date" className="text-sm font-medium flex items-center gap-1">
                <CalendarDays className="h-4 w-4 text-muted-foreground"/> End Date
            </Label>
             <DatePicker
                id="end-date"
                date={endDate}
                setDate={handleEndDateChange}
                placeholder="Select End Date"
                disabled={disabled}
                className="rounded-md h-10" // Consistent styling
                // Optionally disable dates before startDate
                // disabled={(date) => startDate ? date < startDate : false}
             />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
