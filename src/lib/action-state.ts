/** Shared result shape for every admin server action. */
export interface ActionState {
  ok?: boolean;
  error?: string;
  message?: string;
}

export const idle: ActionState = {};
