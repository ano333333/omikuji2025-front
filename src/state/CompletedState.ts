import type { State, StateContext, AppStateMachine } from "./types"

// Completed State: 結果表示
export class CompletedState implements State {
  readonly type = 'completed' as const
  private fortuneResult: { fortune: string; message: string; face: number }

  constructor(fortuneResult: { fortune: string; message: string; face: number }) {
    this.fortuneResult = fortuneResult
  }

  getUserMessage(context: StateContext): string {
    return context.userMessage
  }

  setUserMessage(_context: StateContext, _message: string): void {
    // 完了後は入力不可
  }

  getQueuePosition(_context: StateContext): number | null {
    return null
  }

  getFortuneResult(_context: StateContext): { fortune: string; message: string; face: number } | null {
    return this.fortuneResult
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
    return ''
  }

  shouldShowResult(_context: StateContext): boolean {
    return true
  }

  getResultText(_context: StateContext): string {
    return `【運勢】${this.fortuneResult.fortune}\n\n${this.fortuneResult.message}`
  }

  getAnimationImages(_context: StateContext): string {
    // face値（0-5）に基づいて画像を切り分け
    const faceValue = this.fortuneResult.face
    switch (faceValue) {
      case 0:
        return '/omikuji-good.png'
      case 1:
        return '/omikuji-sad.png'
      case 2:
        return '/omikuji-ikaku.png'
      case 3:
        return '/omikuji-hatena.png'
      case 4:
        return '/omikuji-okane.png'
      case 5:
        return '/omikuji-tere.png'
      default:
        return '/omikuji-good.png'
    }
  }

  async submit(_context: StateContext, _stateMachine: AppStateMachine): Promise<void> {
    // 完了後は送信不可
  }
}

