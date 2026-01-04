import { OmikujiApiFactory, type ReservationStatusResponse } from "@/api"
import type { AnimationConfig } from "@/components/miko-animation"

// ステートの種類を定義
export type AppStateType = 'initial' | 'waiting' | 'generating' | 'completed' | 'error'

// ステートマシンのコンテキスト（共有データ）
export interface StateContext {
  userMessage: string
  queuePosition: number | null
  fortuneResult: { fortune: string; message: string; face: number } | null
  errorMessage: string | null
  onStateChange: () => void
}

// 各ステートが実装すべき基底インターフェース
export interface State {
  readonly type: AppStateType

  // ユーザー入力の管理
  getUserMessage(context: StateContext): string
  setUserMessage(context: StateContext, message: string): void

  // ステート固有のデータ取得
  getQueuePosition(context: StateContext): number | null
  getFortuneResult(context: StateContext): { fortune: string; message: string; face: number } | null

  // UI表示制御
  canSubmit(context: StateContext): boolean
  isInputReadonly(context: StateContext): boolean
  getButtonLabel(context: StateContext): string
  shouldShowButton(context: StateContext): boolean
  shouldShowResetButton(context: StateContext): boolean

  // ステータスメッセージ
  getStatusMessage(context: StateContext): string

  // 結果表示
  shouldShowResult(context: StateContext): boolean
  getResultText(context: StateContext): string

  // アニメーション画像
  getAnimationImages(context: StateContext): string | AnimationConfig

  // ステート遷移メソッド
  submit(context: StateContext, stateMachine: AppStateMachine): Promise<void>
}

// Initial State: ユーザー入力中
export class InitialState implements State {
  readonly type: AppStateType = 'initial'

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

// Waiting State: キュー待ち
export class WaitingState implements State {
  readonly type: AppStateType = 'waiting'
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

// Generating State: おみくじ生成中
export class GeneratingState implements State {
  readonly type: AppStateType = 'generating'

  getUserMessage(context: StateContext): string {
    return context.userMessage
  }

  setUserMessage(_context: StateContext, _message: string): void {
    // 生成中は入力不可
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
    return 'おみくじを生成中...'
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
        { path: '/omikuji-sagasu-1.png', seconds: 1 },
        { path: '/omikuji-sagasu-2.png', seconds: 1 }
      ],
      transitions: [
        { source: 0, target: 1, prob: 1 },
        { source: 1, target: 0, prob: 1 }
      ]
    }
  }

  async submit(_context: StateContext, _stateMachine: AppStateMachine): Promise<void> {
    // 生成中は送信不可
  }
}

// Completed State: 結果表示
export class CompletedState implements State {
  readonly type: AppStateType = 'completed'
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

  getAnimationImages(_context: StateContext): string | AnimationConfig {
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

// Error State: エラー発生時
export class ErrorState implements State {
  readonly type: AppStateType = 'error'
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

  getAnimationImages(_context: StateContext): string | AnimationConfig {
    return '/omikuji-error.png'
  }

  async submit(_context: StateContext, _stateMachine: AppStateMachine): Promise<void> {
    // エラー時は送信不可
  }
}

// ステートマシンのメインインターフェース
export interface StateMachine {
  readonly type: AppStateType
  getUserMessage(): string
  setUserMessage(message: string): void
  getQueuePosition(): number | null
  getFortuneResult(): { fortune: string; message: string; face: number } | null
  canSubmit(): boolean
  isInputReadonly(): boolean
  getButtonLabel(): string
  shouldShowButton(): boolean
  shouldShowResetButton(): boolean
  getStatusMessage(): string
  shouldShowResult(): boolean
  getResultText(): string
  getAnimationImages(): string | AnimationConfig
  submit(): Promise<void>
}

// AppStateMachine: ステートパターンを使った実装
export class AppStateMachine implements StateMachine {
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

  getAnimationImages(): string | AnimationConfig {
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
