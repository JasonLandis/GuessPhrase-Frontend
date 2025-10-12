export type TState = 
    { status: 'LOADING' } |
    { status: 'SUCCESS' } |
    { status: 'ERROR', errorMessages: string[] }
