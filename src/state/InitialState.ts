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
      const result = await omikujiApi.getOmikuji(context.userMessage, (status: ReservationStatusResponse) => {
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
      if (error instanceof Error) {
        // ステータスコードのみからエラーメッセージを決定
        const errorMessage = error.message
        let displayMessage = "エラーが発生しました。もう一度お試しください。"

        if (errorMessage === "CLIENT_ERROR_400") {
          // 400 Bad Request: リクエストボディが不正、空文字列、64文字超過など
          displayMessage = "リクエストが不正です。入力内容を確認してください。"
        } else if (errorMessage === "CLIENT_ERROR_429") {
          // 429 Too Many Requests: 同時占い数制限
          displayMessage = "同時に占いできるのは2件までです。既存の占いが完了してから再度お試しください。"
        } else if (errorMessage === "CLIENT_ERROR_404") {
          // 404 Not Found: 占いが見つからない
          displayMessage = "占いが見つかりません。もう一度お試しください。"
        } else if (errorMessage === "SERVER_ERROR_500") {
          // 500 Internal Server Error: サーバー内部エラー
          displayMessage = "サーバーエラーが発生しました。もう一度お試しください。"
        } else if (errorMessage.startsWith("UNKNOWN_ERROR_")) {
          // その他のエラー
          displayMessage = "予期しないエラーが発生しました。もう一度お試しください。"
        } else {
          // エラーコードが付いていない場合（既存のエラーメッセージなど）
          displayMessage = errorMessage
        }

        stateMachine.handleError(displayMessage, requestId)
      } else {
        console.error(error)
        stateMachine.handleError("予期しないエラーが発生しました。もう一度お試しください。", requestId)
      }
    }
  }
}

