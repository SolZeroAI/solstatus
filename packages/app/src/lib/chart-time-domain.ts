import {
  getUnixTime,
  startOfDay,
  startOfHour,
  startOfMinute,
  subDays,
  subHours,
  subMinutes,
  subWeeks,
} from "date-fns"
import type { TimeRange } from "@/server/api/schemas"

// Both charts bucket checks on the same boundaries. One copy keeps those boundaries from drifting.
export const getTimeBucketStart = (timestampMs: number, range: TimeRange): number => {
  const date = new Date(timestampMs)

  switch (range) {
    case "30m": {
      // 30 second buckets for 30 minutes
      const seconds = date.getSeconds()
      const roundedSeconds = Math.floor(seconds / 30) * 30
      const startOfMin = startOfMinute(date)
      startOfMin.setSeconds(roundedSeconds, 0)

      return getUnixTime(startOfMin)
    }

    case "1h": {
      return getUnixTime(startOfMinute(date))
    }

    case "3h": {
      // 2 minute buckets for 3 hours
      const minutes = date.getMinutes()
      const roundedMinutes = Math.floor(minutes / 2) * 2
      const startOfHr = startOfHour(date)
      startOfHr.setMinutes(roundedMinutes, 0, 0)

      return getUnixTime(startOfHr)
    }

    case "6h": {
      // 5 minute buckets for 6 hours
      const minutes = date.getMinutes()
      const roundedMinutes = Math.floor(minutes / 5) * 5
      const startOfHr = startOfHour(date)
      startOfHr.setMinutes(roundedMinutes, 0, 0)

      return getUnixTime(startOfHr)
    }

    case "1d": {
      const minutes = date.getMinutes()
      const roundedMinutes = Math.floor(minutes / 15) * 15
      const startOfHr = startOfHour(date)
      startOfHr.setMinutes(roundedMinutes, 0, 0)

      return getUnixTime(startOfHr)
    }

    case "2d": {
      // 30 minute buckets for 2 days
      const minutes = date.getMinutes()
      const roundedMinutes = Math.floor(minutes / 30) * 30
      const startOfHr = startOfHour(date)
      startOfHr.setMinutes(roundedMinutes, 0, 0)

      return getUnixTime(startOfHr)
    }

    case "7d": {
      const hours = date.getHours()
      const roundedHours = Math.floor(hours / 2) * 2
      const startOfDy = startOfDay(date)
      startOfDy.setHours(roundedHours, 0, 0, 0)

      return getUnixTime(startOfDy)
    }

    default: {
      // TimeRange is a closed union, so this return is unreachable.
      return Math.floor(timestampMs / 1000)
    }
  }
}

type ChartDomain = [number | "auto", number | "auto"]

export interface TimeRangeWindow {
  readonly start: Date
  readonly intervalMs: number
  readonly pointCount: number
}

// The uptime query and both charts walk the same window. One table keeps the
// start, the bucket size, and the bucket count from drifting apart.
export const timeRangeWindow = (range: TimeRange, now: Date): TimeRangeWindow => {
  switch (range) {
    case "30m":
      return { start: subMinutes(now, 30), intervalMs: 30_000, pointCount: 60 }
    case "1h":
      return { start: subHours(now, 1), intervalMs: 60_000, pointCount: 60 }
    case "3h":
      return { start: subHours(now, 3), intervalMs: 120_000, pointCount: 90 }
    case "6h":
      return { start: subHours(now, 6), intervalMs: 300_000, pointCount: 72 }
    case "1d":
      return { start: subDays(now, 1), intervalMs: 900_000, pointCount: 96 }
    case "2d":
      return { start: subDays(now, 2), intervalMs: 1_800_000, pointCount: 96 }
    case "7d":
      return { start: subWeeks(now, 1), intervalMs: 7_200_000, pointCount: 84 }
  }
}

const rangeStart = (range: TimeRange, now: Date): number =>
  getUnixTime(timeRangeWindow(range, now).start)

/**
 * The x-axis domain in Unix seconds for a chart of time buckets. The domain starts at the
 * beginning of the selected range and ends at the current time, or at the last bucket when
 * that bucket is later, so sparse data at the end still shows the full range.
 */
export const chartTimeDomain = (bucketTimes: readonly number[], range: TimeRange): ChartDomain => {
  const lastBucketTime = bucketTimes.at(-1)

  if (lastBucketTime === undefined) {
    return ["auto", "auto"]
  }

  const now = new Date()

  return [rangeStart(range, now), Math.max(getUnixTime(now), lastBucketTime)]
}
