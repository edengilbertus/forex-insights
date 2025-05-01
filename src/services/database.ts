/**
 * Represents Forex data.
 */
export interface ForexData {
  /**
   * The timestamp of the data point (ISO string).
   */
  timestamp: string;
  /**
   * The opening price.
   */
  open: number;
  /**
   * The highest price during the period.
   */
  high: number;
  /**
   * The lowest price during the period.
   */
  low: number;
  /**
   * The closing price.
   */
  close: number;
}

// Helper function to generate more realistic mock data
function generateMockData(
  pair: string,
  start: Date,
  end: Date,
  intervalMinutes: number = 60 // Default to 1-hour intervals
): ForexData[] {
  const data: ForexData[] = [];
  let currentTime = new Date(start);
  // Use a base price relevant to the pair
  let basePrice = pair.startsWith("EUR/USD") ? 1.1000 :
                  pair.startsWith("USD/JPY") ? 145.00 :
                  pair.startsWith("GBP/USD") ? 1.2500 : 1.0000;
  let lastClose = basePrice + (Math.random() - 0.5) * basePrice * 0.01; // Start near base

  while (currentTime <= end) {
    // Changed from const to let
    let open = lastClose;
    // Introduce volatility - random walk with occasional larger jumps
    const volatility = basePrice * 0.0005 + Math.random() * basePrice * 0.001;
    const change = (Math.random() - 0.5) * 2 * volatility; // +/- volatility
    let close = open + change;

    // Ensure high/low make sense relative to open/close
    const spread = Math.random() * volatility; // Additional random spread for H/L
    // Changed from const to let
    let high = Math.max(open, close) + spread / 2;
    let low = Math.min(open, close) - spread / 2;

    // Ensure high >= max(open, close) and low <= min(open, close)
    high = Math.max(high, open, close);
    low = Math.min(low, open, close);

    // Simulate occasional bigger moves (trends/spikes)
    if (Math.random() < 0.05) { // 5% chance of a larger move
      const largeChange = (Math.random() - 0.5) * 5 * volatility;
      close += largeChange;
      high = Math.max(high, close);
      low = Math.min(low, close);
    }

     // Ensure prices don't go negative (unlikely for forex but good practice)
    open = Math.max(0.0001, open);
    high = Math.max(0.0001, high);
    low = Math.max(0.0001, low);
    close = Math.max(0.0001, close);

    data.push({
      timestamp: currentTime.toISOString(),
      open: parseFloat(open.toFixed(4)), // Standard 4 decimal places for non-JPY pairs
      high: parseFloat(high.toFixed(4)),
      low: parseFloat(low.toFixed(4)),
      close: parseFloat(close.toFixed(4)),
    });

    lastClose = close;
    currentTime.setMinutes(currentTime.getMinutes() + intervalMinutes);
  }
  return data;
}


/**
 * Asynchronously retrieves forex data for a given currency pair and time range.
 *
 * @param currencyPair The currency pair to retrieve data for (e.g., EUR/USD).
 * @param startDateISO The start date for the data range (ISO string).
 * @param endDateISO The end date for the data range (ISO string).
 * @returns A promise that resolves to an array of ForexData objects.
 */
export async function getForexData(
  currencyPair: string,
  startDateISO: string,
  endDateISO: string
): Promise<ForexData[]> {
  // TODO: Implement this by connecting to the SQLite database and fetching data.

  console.log(`Fetching mock data for ${currencyPair} from ${startDateISO} to ${endDateISO}`);

  const startDate = new Date(startDateISO);
  const endDate = new Date(endDateISO);

  // Generate more data points (e.g., hourly for a week)
  const mockData = generateMockData(currencyPair, startDate, endDate, 60); // 60 minutes = hourly data

  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));

  console.log(`Generated ${mockData.length} data points.`);
  return mockData;
}

// --- ICT / SMC Related Functions ---

/**
 * Represents an Order Block.
 */
export interface OrderBlock {
  timestamp: string;
  priceLevel: number; // e.g., the high or low of the block candle
  type: 'bullish' | 'bearish'; // Bullish OB = last down close before up move, Bearish OB = last up close before down move
}

/**
 * Represents a Liquidity Pool.
 */
export interface LiquidityPool {
  timestamp: string;
  priceLevel: number;
  type: 'high' | 'low'; // Pool above highs or below lows
}

/**
 * Represents a Fair Value Gap (FVG) or Imbalance.
 */
export interface FairValueGap {
  startTimestamp: string; // Timestamp of the first candle
  endTimestamp: string;   // Timestamp of the third candle
  high: number;          // Low of the first candle
  low: number;           // High of the third candle
  midpoint: number;
  type: 'bullish' | 'bearish'; // Bullish FVG = gap created by upward move, Bearish FVG = gap by downward move
}

/**
 * Identifies potential Fair Value Gaps (FVGs) / Imbalances.
 * An FVG occurs between three candles where the wicks of the first and third candles do not overlap.
 * Bullish FVG: Low of candle 1 is higher than the High of candle 3.
 * Bearish FVG: High of candle 1 is lower than the Low of candle 3.
 *
 * @param data Sorted ForexData array (oldest to newest).
 * @returns An array of identified Fair Value Gaps.
 */
export function identifyFairValueGaps(data: ForexData[]): FairValueGap[] {
  const fvgs: FairValueGap[] = [];
  if (data.length < 3) {
    return fvgs;
  }

  for (let i = 1; i < data.length - 1; i++) {
    const candle1 = data[i - 1];
    const candle2 = data[i]; // The candle creating the potential displacement
    const candle3 = data[i + 1];

    // Check for Bullish FVG (Imbalance below price)
    if (candle1.low > candle3.high) {
      const low = candle3.high;
      const high = candle1.low;
      fvgs.push({
        startTimestamp: candle1.timestamp,
        endTimestamp: candle3.timestamp,
        high: high,
        low: low,
        midpoint: (high + low) / 2,
        type: 'bullish',
      });
    }

    // Check for Bearish FVG (Imbalance above price)
    if (candle1.high < candle3.low) {
        const low = candle1.high;
        const high = candle3.low;
      fvgs.push({
        startTimestamp: candle1.timestamp,
        endTimestamp: candle3.timestamp,
        high: high,
        low: low,
        midpoint: (high + low) / 2,
        type: 'bearish',
      });
    }
  }

  return fvgs;
}


/**
 * Identifies potential Order Blocks.
 * Bullish OB: The last down-close candle before a strong upward move that breaks structure.
 * Bearish OB: The last up-close candle before a strong downward move that breaks structure.
 * This is a simplified identification based on significant price movement after the candle.
 *
 * @param data Sorted ForexData array (oldest to newest).
 * @param significanceFactor How much larger the subsequent move needs to be compared to the OB candle's range.
 * @returns An array of identified Order Blocks.
 */
export function identifyOrderBlocks(data: ForexData[], significanceFactor: number = 2): OrderBlock[] {
  const orderBlocks: OrderBlock[] = [];
  if (data.length < 3) { // Need at least 3 candles: OB, move, confirmation
    return orderBlocks;
  }

  for (let i = 0; i < data.length - 2; i++) {
    const potentialOB = data[i];
    const moveCandle1 = data[i + 1];
    const moveCandle2 = data[i + 2]; // Look at least 2 candles ahead for the move

    const obRange = Math.abs(potentialOB.high - potentialOB.low);
    if (obRange === 0) continue; // Skip doji-like candles

    // Check for Bullish OB (last down candle before up move)
    if (potentialOB.close < potentialOB.open) { // Is it a down candle?
      const subsequentMove = Math.max(moveCandle1.high, moveCandle2.high) - potentialOB.low;
      // Check if the move up is significant and broke above the OB high
      if (subsequentMove > obRange * significanceFactor && Math.max(moveCandle1.close, moveCandle2.close) > potentialOB.high) {
        orderBlocks.push({
          timestamp: potentialOB.timestamp,
          priceLevel: potentialOB.high, // Often the high is used as the level
          type: 'bullish',
        });
        // Optional: Skip the next candle as it's part of the move
        // i++;
      }
    }
    // Check for Bearish OB (last up candle before down move)
    else if (potentialOB.close > potentialOB.open) { // Is it an up candle?
      const subsequentMove = potentialOB.high - Math.min(moveCandle1.low, moveCandle2.low);
       // Check if the move down is significant and broke below the OB low
      if (subsequentMove > obRange * significanceFactor && Math.min(moveCandle1.close, moveCandle2.close) < potentialOB.low) {
        orderBlocks.push({
          timestamp: potentialOB.timestamp,
          priceLevel: potentialOB.low, // Often the low is used as the level
          type: 'bearish',
        });
         // Optional: Skip the next candle as it's part of the move
        // i++;
      }
    }
  }

  return orderBlocks;
}

/**
 * Identifies potential Liquidity Pools (simplified).
 * Looks for swing highs and lows that haven't been recently swept.
 *
 * @param data Sorted ForexData array (oldest to newest).
 * @param lookback Number of candles to check for a swing high/low.
 * @returns An array of identified Liquidity Pools.
 */
export function identifyLiquidityPools(data: ForexData[], lookback: number = 5): LiquidityPool[] {
    const pools: LiquidityPool[] = [];
    if (data.length < lookback * 2 + 1) {
        return pools;
    }

    for (let i = lookback; i < data.length - lookback; i++) {
        const currentCandle = data[i];
        let isSwingHigh = true;
        let isSwingLow = true;

        // Check for Swing High
        for (let j = 1; j <= lookback; j++) {
            if (data[i - j].high >= currentCandle.high || data[i + j].high >= currentCandle.high) {
                isSwingHigh = false;
                break;
            }
        }

        // Check for Swing Low
        for (let j = 1; j <= lookback; j++) {
            if (data[i - j].low <= currentCandle.low || data[i + j].low <= currentCandle.low) {
                isSwingLow = false;
                break;
            }
        }

        if (isSwingHigh) {
            pools.push({
                timestamp: currentCandle.timestamp,
                priceLevel: currentCandle.high,
                type: 'high',
            });
        }

        if (isSwingLow) {
            pools.push({
                timestamp: currentCandle.timestamp,
                priceLevel: currentCandle.low,
                type: 'low',
            });
        }
    }

    // TODO: Add logic to filter out pools that have been recently swept.
    // This would involve checking if price has traded above/below the pool level
    // in the candles following its formation.

    return pools;
}
