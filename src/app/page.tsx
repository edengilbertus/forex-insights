"use client";

import * as React from "react";
import { subDays, formatISO } from "date-fns";
import type { ForexData } from "@/services/database"; // Keep type import
import { getForexData } from "@/services/database";
import { ForexFilters } from "@/components/forex-filters";
import { ForexChart } from "@/components/forex-chart";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader } from "@/components/ui/card"; // Import Card components
import { AlertCircle } from "lucide-react";

export default function Home() {
  const [currencyPair, setCurrencyPair] = React.useState("EUR/USD");
  const [endDate, setEndDate] = React.useState<Date>(new Date());
  // Default start date to 7 days before the end date
  const [startDate, setStartDate] = React.useState<Date>(
    subDays(endDate, 7)
  );
  const [forexData, setForexData] = React.useState<ForexData[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Fetch data function
  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Ensure dates are valid before fetching
      if (!startDate || !endDate || startDate > endDate) {
         setError("Invalid date range selected.");
         setForexData([]); // Clear data on invalid range
         setIsLoading(false);
         return;
      }

      // Format dates to ISO string YYYY-MM-DDTHH:mm:ssZ for the mock service
      const formattedStartDate = formatISO(startDate);
      const formattedEndDate = formatISO(endDate);

      const data = await getForexData(
        currencyPair,
        formattedStartDate,
        formattedEndDate
      );
      setForexData(data);
    } catch (err) {
      console.error("Error fetching forex data:", err);
      setError(
        err instanceof Error ? err.message : "Failed to fetch forex data."
      );
      setForexData([]); // Clear data on error
    } finally {
      setIsLoading(false);
    }
  }, [currencyPair, startDate, endDate]);

  // Fetch data on initial load and when filters change
  React.useEffect(() => {
    fetchData();
  }, [fetchData]); // Dependency array includes the memoized fetchData function

  // Handle filter changes
  const handleFiltersChange = (filters: {
    currencyPair?: string;
    startDate?: Date;
    endDate?: Date;
  }) => {
    let needsRefetch = false;
    if (filters.currencyPair && filters.currencyPair !== currencyPair) {
      setCurrencyPair(filters.currencyPair);
      needsRefetch = true;
    }
    if (filters.startDate && filters.startDate !== startDate) {
      // Ensure start date is not after end date
      if (filters.startDate <= endDate) {
        setStartDate(filters.startDate);
        needsRefetch = true;
      } else {
        setError("Start date cannot be after end date.");
      }
    }
    if (filters.endDate && filters.endDate !== endDate) {
       // Ensure end date is not before start date
       if (filters.endDate >= startDate) {
         setEndDate(filters.endDate);
         needsRefetch = true;
       } else {
         setError("End date cannot be before start date.");
       }
    }

    // We don't trigger refetch here; the useEffect above handles it when state changes.
    // If state didn't change (e.g., invalid date), error is set, and no refetch occurs.
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6 py-4">
        <h1 className="text-2xl font-semibold text-primary">Forex Insights</h1>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
        <ForexFilters
          currencyPair={currencyPair}
          startDate={startDate}
          endDate={endDate}
          onFiltersChange={handleFiltersChange}
        />

        {error && (
          <Alert variant="destructive" className="mt-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="mt-4">
          {isLoading ? (
            <Card className="shadow-md">
              <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-[400px] w-full" />
              </CardContent>
            </Card>
          ) : forexData.length > 0 ? (
            <ForexChart data={forexData} currencyPair={currencyPair} />
          ) : (
            !error && ( // Only show "No data" if there isn't an error message already shown
              <Card className="shadow-md">
                <CardContent className="flex min-h-[400px] items-center justify-center p-6">
                  <p className="text-muted-foreground">
                    No data available for the selected criteria.
                  </p>
                </CardContent>
              </Card>
            )
          )}
        </div>
      </main>
    </div>
  );
}
