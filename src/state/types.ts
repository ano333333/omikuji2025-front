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

// AppStateMachine の内部メソッド（循環参照を解決するため）
// この型は AppStateMachine クラスのインスタンスが持つ内部メソッドを定義
export interface AppStateMachineInternal {
  transitionTo(newState: State): void
  updateQueuePosition(position: number, requestId: string): void
  startGenerating(requestId: string): void
  complete(result: { fortune: string; message: string; face: number }, requestId: string): void
  handleError(errorMessage: string, requestId: string): void
  generateRequestId(): string
  setCurrentRequestId(requestId: string): void
}

// AppStateMachine 型エイリアス（State インターフェースで使用）
export type AppStateMachine = AppStateMachineInternal

