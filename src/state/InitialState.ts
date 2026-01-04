import type { State, StateContext, AppStateMachine } from "./types"
import type { AnimationConfig } from "@/components/miko-animation"
import { OmikujiApiFactory, type ReservationStatusResponse } from "@/api"
import { WaitingState } from "./WaitingState"

// Initial State: ユーザー入力中
export class InitialState implements State {
  readonly type = 'initial' as const

  getUserMessage(context: StateContext): string {
    return context.userMessage
  }

  setUserMessage(context: StateContext, message: string): void {
    context.userMessage = message
    context.onStateChange()
  }

  getQueuePosition(_context: StateContext): number | null {
    return null
  }

  getFortuneResult(_context: StateContext): { fortune: string; message: string; face: number } | null {
    return null
  }

  canSubmit(context: StateContext): boolean {
    return context.userMessage.trim().length > 0
  }

  isInputReadonly(_context: StateContext): boolean {
    return false
  }

  getButtonLabel(_context: StateContext): string {
    return '占ってもらう'
  }

  shouldShowButton(_context: StateContext): boolean {
    return true
  }

  shouldShowResetButton(_context: StateContext): boolean {
    return false
  }

  getStatusMessage(_context: StateContext): string {
    return ''
  }

  shouldShowResult(_context: StateContext): boolean {
    return false
  }

  getResultText(_context: StateContext): string {
    return ''
  }

  getAnimationImages(_context: StateContext): string | AnimationConfig {
    return {
      states: [
        { path: '/omikuji-input-0.png', seconds: 4 },
        { path: '/omikuji-input-1.png', seconds: 0.25 },
        { path: '/omikuji-input-2.png', seconds: 2 }
      ],
      transitions: [
        { source: 0, target: 1, prob: 0.9 },
        { source: 0, target: 2, prob: 0.1 },
        { source: 1, target: 0, prob: 1 },
        { source: 2, target: 0, prob: 1 }
      ]
    }
  }

  async submit(context: StateContext, stateMachine: AppStateMachine): Promise<void> {
    if (!this.canSubmit(context)) return

    // リクエストIDを生成して設定
    const requestId = stateMachine.generateRequestId()
    stateMachine.setCurrentRequestId(requestId)

    // waiting ステートに遷移
    const waitingState = new WaitingState(0)
    stateMachine.transitionTo(waitingState)

    const omikujiApi = OmikujiApiFactory.create()

    try {
      const result = await omikujiApi.getOmikuji((status: ReservationStatusResponse) => {
        switch (status.status) {
          case "waiting":
            stateMachine.updateQueuePosition(status.queue_position, requestId)
            break
          case "generating":
            stateMachine.startGenerating(requestId)
            break
        }
      })

      stateMachine.complete({
        fortune: result.fortune,
        message: result.message,
        face: result.face
      }, requestId)
    } catch (error) {
      if (error instanceof Error && error.message === "SERVER_ERROR_500") {
        stateMachine.handleError("サーバーエラーが発生しました。もう一度お試しください。", requestId)
      } else {
        console.error(error)
      }
    }
  }
}

