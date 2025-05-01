"use client";

import * as React from "react";
import { subDays, formatISO, isValid, startOfDay, endOfDay } from "date-fns"; // Added isValid, startOfDay, endOfDay
import type { ForexData } from "@/services/database"; // Keep type import
import { getForexData } from "@/services/database";
import { ForexFilters } from "@/components/forex-filters";
import { ForexChart } from "@/components/forex-chart";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, AreaChart } from "lucide-react"; // Added AreaChart icon

export default function Home() {
  const [currencyPair, setCurrencyPair] = React.useState("EUR/USD");
  const [endDate, setEndDate] = React.useState<Date | undefined>(new Date()); // Allow undefined initially
  const [startDate, setStartDate] = React.useState<Date | undefined>(
    endDate ? subDays(endDate, 7) : undefined // Handle initial undefined endDate
  );
  const [forexData, setForexData] = React.useState<ForexData[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Fetch data function
  const fetchData = React.useCallback(async () => {
    // Ensure dates are valid before fetching
    if (!startDate || !endDate || !isValid(startDate) || !isValid(endDate) || startDate > endDate) {
       setError("Invalid date range selected. Please select a valid start and end date.");
       setForexData([]); // Clear data on invalid range
       setIsLoading(false); // Stop loading indicator
       return;
    }
     setIsLoading(true);
     setError(null);

    try {
      // Format dates to ISO string including time (start/end of day for clarity)
      // Using startOfDay and endOfDay ensures the full selected days are included.
      const formattedStartDate = formatISO(startOfDay(startDate));
      const formattedEndDate = formatISO(endOfDay(endDate)); // Use endOfDay

      console.log("Fetching data with:", currencyPair, formattedStartDate, formattedEndDate); // Debug log

      const data = await getForexData(
        currencyPair,
        formattedStartDate,
        formattedEndDate
      );

       if (!data || data.length === 0) {
            console.log("No data received from getForexData"); // Debug log
            // setError("No data available for the selected criteria.");
       } else {
            console.log(`Received ${data.length} data points`); // Debug log
       }

      setForexData(data || []); // Ensure forexData is always an array
    } catch (err) {
      console.error("Error fetching forex data:", err);
      setError(
        err instanceof Error ? err.message : "Failed to fetch forex data. Please try again later."
      );
      setForexData([]); // Clear data on error
    } finally {
      setIsLoading(false);
    }
  }, [currencyPair, startDate, endDate]);

  // Fetch data on initial load and when filters change
  React.useEffect(() => {
    // Only fetch if start and end dates are valid
    if (startDate && endDate && isValid(startDate) && isValid(endDate) && startDate <= endDate) {
         fetchData();
    } else if (startDate && endDate && startDate > endDate) {
        // Set error immediately if dates are invalid on initial load/change
        setError("Start date cannot be after end date.");
        setForexData([]);
        setIsLoading(false);
    } else {
        // Handle cases where dates might be initially undefined or become invalid
        setIsLoading(false); // Ensure loading stops if dates aren't ready
         if (!startDate || !endDate) {
            // Don't show error if dates are just not set yet
             setError(null);
             setForexData([]);
         }
    }
  }, [fetchData, startDate, endDate]); // Add startDate and endDate dependencies

  // Handle filter changes
  const handleFiltersChange = (filters: {
    currencyPair?: string;
    startDate?: Date;
    endDate?: Date;
  }) => {
    let needsStateUpdate = false; // Track if state actually changes

    if (filters.currencyPair && filters.currencyPair !== currencyPair) {
      setCurrencyPair(filters.currencyPair);
      needsStateUpdate = true;
    }

    const currentStartDate = startDate;
    const currentEndDate = endDate;
    let newStartDate = filters.startDate;
    let newEndDate = filters.endDate;

    // Validate and set dates carefully
    let dateError: string | null = null;

    if (newStartDate && newEndDate) { // Both dates provided
        if (newStartDate > newEndDate) {
            dateError = "Start date cannot be after end date.";
        }
    } else if (newStartDate) { // Only start date provided
        if (currentEndDate && newStartDate > currentEndDate) {
            dateError = "Start date cannot be after end date.";
        }
    } else if (newEndDate) { // Only end date provided
         if (currentStartDate && newEndDate < currentStartDate) {
            dateError = "End date cannot be before start date.";
        }
    }

    if (dateError) {
      setError(dateError);
      // Optionally reset dates or just prevent update
      // setStartDate(currentStartDate); // Revert
      // setEndDate(currentEndDate); // Revert
    } else {
        setError(null); // Clear previous date errors if new range is valid
        if (newStartDate && newStartDate !== currentStartDate) {
            setStartDate(newStartDate);
            needsStateUpdate = true;
        }
        if (newEndDate && newEndDate !== currentEndDate) {
            setEndDate(newEndDate);
            needsStateUpdate = true;
        }
    }

    // The useEffect above will trigger fetchData if state changed and dates are valid.
  };

  return (
    <div className="flex flex-col min-h-screen w-full bg-background">
      {/* Header */}
      <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-card px-4 md:px-6 shadow-sm">
        {/* Replaced h-14 with h-16, bg-background with bg-card, added shadow */}
         <AreaChart className="h-6 w-6 text-primary" /> {/* Icon */}
        <h1 className="text-xl md:text-2xl font-semibold text-foreground"> {/* Adjusted text size and color */}
            Forex Flow Analysis
        </h1>
        {/* Add other header elements like navigation or user menu here if needed */}
      </header>

      {/* Main Content Area */}
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-6 md:p-6">
        {/* Filters Section */}
        <ForexFilters
          currencyPair={currencyPair}
          startDate={startDate}
          endDate={endDate}
          onFiltersChange={handleFiltersChange}
          // Pass isLoading state to potentially disable filters during load
          // disabled={isLoading}
        />

        {/* Error Display Section */}
        {error && (
          <Alert variant="destructive" className="mt-4 animate-pulse"> {/* Added pulse animation */}
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Chart Section */}
        <div className="mt-4 flex-1"> {/* Allow chart card to grow */}
          {isLoading ? (
            // Skeleton Loading State for Chart
            <Card className="shadow-lg rounded-xl overflow-hidden"> {/* Consistent styling */}
              <CardHeader>
                 <div className="flex justify-between items-center">
                    <Skeleton className="h-6 w-1/2" /> {/* Skeleton for Title */}
                     <Skeleton className="h-8 w-8 rounded-md" /> {/* Skeleton for Settings Icon */}
                 </div>
                 <Skeleton className="h-4 w-1/3 mt-1" /> {/* Skeleton for Description */}
              </CardHeader>
              <CardContent className="pt-0">
                <Skeleton className="h-[450px] w-full" /> {/* Skeleton for Chart Area */}
              </CardContent>
            </Card>
          ) : forexData.length > 0 ? (
             // Render the Chart component when data is available
            <ForexChart data={forexData} currencyPair={currencyPair} />
          ) : (
             // Render "No Data" message only if not loading and no error shown
            !error && (
              <Card className="shadow-lg rounded-xl overflow-hidden"> {/* Consistent styling */}
                <CardContent className="flex min-h-[450px] items-center justify-center p-6"> {/* Consistent height */}
                  <div className="text-center text-muted-foreground">
                     <AreaChart className="mx-auto h-12 w-12 mb-4" />
                     <p className="text-lg font-medium">No Data Available</p>
                     <p className="text-sm">
                        No trading data found for the selected currency pair and date range.
                     </p>
                     <p className="text-sm mt-1">Try adjusting the filters.</p>
                  </div>

                </CardContent>
              </Card>
            )
          )}
        </div>
      </main>

       {/* Footer (Optional) */}
        {/* <footer className="border-t p-4 text-center text-xs text-muted-foreground">
            Forex Flow | Data is for informational purposes only.
        </footer> */}
    </div>
  );
}
