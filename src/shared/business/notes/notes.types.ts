import NotesEnum from "./notes.enum";

export interface INoteFilters {
  status?: NotesEnum.Status[];
  rangeDate?: { startDate?: Date | null; endDate?: Date | null };
  tagsIds?: string[];
  categoriesIds?: string[];
  customerIds?: string[];
  saleIds?: string[];
  storeIds?: string[];
  productIds?: string[];
  productItemIds?: string[];
  employeeIds?: string[];
}

/** What a new note starts linked to: whose page it was opened from. */
export interface INoteDefaultLinks {
  customerIds?: string[];
  storeIds?: string[];
  productIds?: string[];
  productItemIds?: string[];
  employeeIds?: string[];
}

export interface INoteCalendarMarker {
  date: string;
  pending: number;
  completed: number;
  cancelled: number;
  colors: string[];
}
