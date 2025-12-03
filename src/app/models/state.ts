export type TState =
  | { status: 'EMPTY' }
  | { status: 'LOADING' }
  | { status: 'SUCCESS'; messages: string[] }
  | { status: 'ERROR'; messages: string[] };
