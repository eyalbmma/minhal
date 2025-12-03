import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { StudentsQueryState } from '../models/students-query.model';

@Injectable({
  providedIn: 'root'
})
export class StudentsStateService {
  private readonly initialState: StudentsQueryState = {
    pageIndex: 1,
    pageSize: 10,
    sortColumn: 'firstName',
    sortDirection: 'asc',
    filterFirstName: ''
  };

  private queryStateSubject = new BehaviorSubject<StudentsQueryState>(this.initialState);
  public queryState$: Observable<StudentsQueryState> = this.queryStateSubject.asObservable();

  updateQueryState(partial: Partial<StudentsQueryState>): void {
    const currentState = this.queryStateSubject.value;
    const newState = { ...currentState, ...partial };
    this.queryStateSubject.next(newState);
  }

  getCurrentQueryState(): StudentsQueryState {
    return this.queryStateSubject.value;
  }
}

