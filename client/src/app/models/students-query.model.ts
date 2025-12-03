export type SortDirection = 'asc' | 'desc';

export interface StudentsQueryState {
  pageIndex: number;
  pageSize: number;
  sortColumn: string;
  sortDirection: SortDirection;
  filterFirstName: string;
}

