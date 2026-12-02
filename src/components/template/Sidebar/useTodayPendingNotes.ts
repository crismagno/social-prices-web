"use client";

import { useCallback, useEffect, useState } from "react";

import dayjs from "dayjs";

import { serviceMethodsInstance } from "../../../services/social-prices-api/service-methods";
import { INote } from "../../../shared/business/notes/note.interface";
import { onNotesChanged } from "../../../shared/business/notes/notes-events";
import NotesEnum from "../../../shared/business/notes/notes.enum";
import { createTableState } from "../../../shared/utils/table/table-state";

const POLL_MS: number = 60000;

// How many notes of today (the viewer's own day) are still pending, for the
// menu's reminder: a completed or cancelled note stops counting. Kept fresh by
// every change to a note and a slow refresh, which also turns the day over at
// midnight; a failure counts as nothing.
export const useTodayPendingNotes = (isEnabled: boolean): number => {
  const [pending, setPending] = useState<number>(0);

  const refetch = useCallback(async (): Promise<void> => {
    if (!isEnabled) {
      setPending(0);

      return;
    }

    try {
      const response =
        await serviceMethodsInstance.notesServiceMethods.findByUserTableState(
          createTableState<INote>({
            filters: {
              status: [NotesEnum.Status.PENDING],
              rangeDate: {
                startDate: dayjs().startOf("day").toDate(),
                endDate: dayjs().endOf("day").toDate(),
              },
            } as any,
            // Only the total is read.
            pagination: { current: 1, pageSize: 1, total: 0, skip: 0 },
          }),
        );

      setPending(response.total ?? 0);
    } catch {
      setPending(0);
    }
  }, [isEnabled]);

  useEffect(() => {
    refetch();

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        refetch();
      }
    }, POLL_MS);

    const stopListening = onNotesChanged(() => {
      refetch();
    });

    return () => {
      clearInterval(interval);
      stopListening();
    };
  }, [refetch]);

  return pending;
};
