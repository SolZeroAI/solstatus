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

const rangeStart = (range: TimeRange, now: Date): number => {
  switch (range) {
    case "30m":
      return getUnixTime(subMinutes(now, 30))
    case "1h":
      return getUnixTime(subHours(now, 1))
    case "3h":
      return getUnixTime(subHours(now, 3))
    case "6h":
      return getUnixTime(subHours(now, 6))
    case "1d":
      return getUnixTime(subDays(now, 1))
    case "2d":
      return getUnixTime(subDays(now, 2))
    case "7d":
      return getUnixTime(subWeeks(now, 1))
  }
}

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
