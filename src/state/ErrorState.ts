import type { State, StateContext, AppStateMachine } from "./types"

// Error State: エラー発生時
export class ErrorState implements State {
  readonly type = 'error' as const
  private errorMessage: string

  constructor(errorMessage: string) {
    this.errorMessage = errorMessage
  }

  getUserMessage(context: StateContext): string {
    return context.userMessage
  }

  setUserMessage(_context: StateContext, _message: string): void {
    // エラー時は入力不可
  }

  getQueuePosition(_context: StateContext): number | null {
    return null
  }

  getFortuneResult(_context: StateContext): { fortune: string; message: string; face: number } | null {
    return null
  }

  canSubmit(_context: StateContext): boolean {
    return false
  }

  isInputReadonly(_context: StateContext): boolean {
    return true
  }

  getButtonLabel(_context: StateContext): string {
    return '占ってもらう'
  }

  shouldShowButton(_context: StateContext): boolean {
    return false
  }

  shouldShowResetButton(_context: StateContext): boolean {
    return true
  }

  getStatusMessage(_context: StateContext): string {
    return this.errorMessage
  }

  shouldShowResult(_context: StateContext): boolean {
    return false
  }

  getResultText(_context: StateContext): string {
    return ''
  }

  getAnimationImages(_context: StateContext): string {
    return '/omikuji-error.png'
  }

  async submit(_context: StateContext, _stateMachine: AppStateMachine): Promise<void> {
    // エラー時は送信不可
  }
}

