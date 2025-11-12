export type TState = { status: 'EMPTY' } | { status: 'LOADING' } | { status: 'ERROR'; errorMessages: string[] };
