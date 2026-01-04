import type { State, StateContext, AppStateMachine } from "./types"
import type { AnimationConfig } from "@/components/miko-animation"

// Waiting State: キュー待ち
export class WaitingState implements State {
  readonly type = 'waiting' as const
  private queuePosition: number

  constructor(queuePosition: number) {
    this.queuePosition = queuePosition
  }

  getUserMessage(context: StateContext): string {
    return context.userMessage
  }

  setUserMessage(_context: StateContext, _message: string): void {
    // 待機中は入力不可
  }

  getQueuePosition(_context: StateContext): number | null {
    return this.queuePosition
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
    return `待ち人数: ${this.queuePosition}人`
  }

  shouldShowResult(_context: StateContext): boolean {
    return true
  }

  getResultText(_context: StateContext): string {
    return '占い中...'
  }

  getAnimationImages(_context: StateContext): string | AnimationConfig {
    return {
      states: [
        { path: '/omikuji-queue-1.png', seconds: 1 },
        { path: '/omikuji-queue-2.png', seconds: 1 }
      ],
      transitions: [
        { source: 0, target: 1, prob: 1 },
        { source: 1, target: 0, prob: 1 }
      ]
    }
  }

  async submit(_context: StateContext, _stateMachine: AppStateMachine): Promise<void> {
    // 待機中は送信不可
  }
}

