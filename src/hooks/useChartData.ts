import { useEffect, useRef, useState } from "react";
import type { ItemData } from "../types";
import { indexedDbInstance } from "../utils/dbCore/dbManager";
import { TableName } from "../types";
import { formatDateToIndexedDbRange } from "../utils/dateFormatter";
import { fetchTable } from "../utils/fetchTable";

const DEFAULT_ROWS_COUNT = 200;

export const useChartData = (table: TableName) => {
  const [data, setData] = useState<ItemData[]>([]);
  const [from, setFrom] = useState<Date | null>(null);
  const [to, setTo] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const jobIdRef = useRef(0);
  const initialBoundsRef = useRef<{ min: Date; max: Date } | null>(null);

  useEffect(() => {
    let canceled = false;

    (async () => {
      const jobId = ++jobIdRef.current;
      setIsLoading(true);

      const fetched = await fetchTable(table);
      if (canceled || jobId !== jobIdRef.current) return;

      setData(fetched);

      if (fetched.length) {
        const min = new Date(fetched[0].t);
        const max = new Date(fetched[fetched.length - 1].t);

        initialBoundsRef.current = { min, max };

        setFrom(min);
        setTo(max);
      }

      setIsLoading(false);
    })();

    return () => {
      canceled = true;
    }
  }, [table]);

  useEffect(() => {
    if (!from || !to) return;

    (async () => {
      const jobId = ++jobIdRef.current;

      setIsLoading(true);

      const rows = await indexedDbInstance.getRange(
        table,
        formatDateToIndexedDbRange(from),
        formatDateToIndexedDbRange(to),
      );

      if (jobId !== jobIdRef.current) return;

      setData(rows as ItemData[]);

      setIsLoading(false);
    })();
  }, [table, from, to]);

  const minDate = initialBoundsRef.current?.min ?? new Date('1900-01-01');
  const maxDate = initialBoundsRef.current?.max ?? new Date(Date.now());

  const yearCount = minDate && maxDate
    ? maxDate.getFullYear() - minDate.getFullYear() + 1
    : DEFAULT_ROWS_COUNT;

  return {
    data,
    from,
    to,
    setFrom,
    setTo,
    minDate,
    maxDate,
    yearCount,
    isLoading,
  };
}
