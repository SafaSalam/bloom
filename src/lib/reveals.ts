"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Which scratch cards have been scratched, per day. This is purely a bit of
 * UI delight, so it lives on the device rather than in the database.
 */
const key = (date: string) => `bloom:revealed:${date}`;

function read(date: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(key(date)) ?? "[]");
  } catch {
    return [];
  }
}

export function useRevealed(date: string) {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => setIds(read(date)), [date]);
  const reveal = useCallback(
    (id: string) => {
      setIds((cur) => {
        if (cur.includes(id)) return cur;
        const next = [...cur, id];
        try {
          localStorage.setItem(key(date), JSON.stringify(next));
        } catch {
          /* storage full or unavailable: still revealed for this session */
        }
        return next;
      });
    },
    [date],
  );
  return { revealed: ids, reveal };
}
