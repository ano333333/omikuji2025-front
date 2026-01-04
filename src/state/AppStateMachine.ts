import type { State, StateContext, StateMachine, AppStateType, AppStateMachineInternal } from "./types"
import { InitialState } from "./InitialState"
import { WaitingState } from "./WaitingState"
import { GeneratingState } from "./GeneratingState"
import { CompletedState } from "./CompletedState"
import { ErrorState } from "./ErrorState"

// AppStateMachine: ステートパターンを使った実装
export class AppStateMachine implements StateMachine, AppStateMachineInternal {
  private currentState: State
  private context: StateContext
  private currentRequestId: string | null = null

  constructor(onStateChange: () => void = () => {}) {
    this.context = {
      userMessage: '',
      queuePosition: null,
      fortuneResult: null,
      errorMessage: null,
      onStateChange
    }
    this.currentState = new InitialState()
  }

  get type(): AppStateType {
    return this.currentState.type
  }

  getUserMessage(): string {
    return this.currentState.getUserMessage(this.context)
  }

  setUserMessage(message: string): void {
    this.currentState.setUserMessage(this.context, message)
  }

  getQueuePosition(): number | null {
    return this.currentState.getQueuePosition(this.context)
  }

  getFortuneResult(): { fortune: string; message: string; face: number } | null {
    return this.currentState.getFortuneResult(this.context)
  }

  canSubmit(): boolean {
    return this.currentState.canSubmit(this.context)
  }

  isInputReadonly(): boolean {
    return this.currentState.isInputReadonly(this.context)
  }

  getButtonLabel(): string {
    return this.currentState.getButtonLabel(this.context)
  }

  shouldShowButton(): boolean {
    return this.currentState.shouldShowButton(this.context)
  }

  shouldShowResetButton(): boolean {
    return this.currentState.shouldShowResetButton(this.context)
  }

  getStatusMessage(): string {
    return this.currentState.getStatusMessage(this.context)
  }

  shouldShowResult(): boolean {
    return this.currentState.shouldShowResult(this.context)
  }

  getResultText(): string {
    return this.currentState.getResultText(this.context)
  }

  getAnimationImages(): string | import("@/components/miko-animation").AnimationConfig {
    return this.currentState.getAnimationImages(this.context)
  }

  async submit(): Promise<void> {
    await this.currentState.submit(this.context, this)
  }

  // ステート遷移用のヘルパーメソッド（内部用）
  transitionTo(newState: State): void {
    this.currentState = newState
    this.context.onStateChange()
  }

  updateQueuePosition(position: number, requestId: string): void {
    // リクエストIDが一致しない場合は無視
    if (this.currentRequestId !== requestId) {
      return
    }
    this.currentState = new WaitingState(position)
    this.context.queuePosition = position
    this.context.onStateChange()
  }

  startGenerating(requestId: string): void {
    // リクエストIDが一致しない場合は無視
    if (this.currentRequestId !== requestId) {
      return
    }
    this.currentState = new GeneratingState()
    this.context.queuePosition = null
    this.context.onStateChange()
  }

  complete(result: { fortune: string; message: string; face: number }, requestId: string): void {
    // リクエストIDが一致しない場合は無視
    if (this.currentRequestId !== requestId) {
      return
    }
    this.currentState = new CompletedState(result)
    this.context.fortuneResult = result
    this.context.onStateChange()
  }

  handleError(errorMessage: string, requestId: string): void {
    // リクエストIDが一致しない場合は無視
    if (this.currentRequestId !== requestId) {
      return
    }
    this.currentState = new ErrorState(errorMessage)
    this.context.errorMessage = errorMessage
    this.context.onStateChange()
  }

  reset(): void {
    // リクエストIDをクリア（これ以降の古いレスポンスは無視される）
    this.currentRequestId = null

    // コンテキストをリセット
    this.context.userMessage = ''
    this.context.queuePosition = null
    this.context.fortuneResult = null
    this.context.errorMessage = null

    // 初期状態に遷移
    this.currentState = new InitialState()
    this.context.onStateChange()
  }

  // リクエストIDを生成（内部用）
  generateRequestId(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
  }

  // リクエストIDを設定（内部用）
  setCurrentRequestId(requestId: string): void {
    this.currentRequestId = requestId
  }
}
