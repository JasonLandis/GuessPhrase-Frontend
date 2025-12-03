import { HttpErrorResponse } from '@angular/common/http';
import { TState } from '../models/state';

export function returnErrorState(err: HttpErrorResponse): TState {
  return {
    status: 'ERROR',
    messages:
      err.error && typeof err.error === 'object' && err.error.type === 'GuessPhraseError' ? [err.error.message] : ['An unknown error occured'],
  };
}
