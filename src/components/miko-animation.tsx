import { useState, useEffect, useRef } from "react"

export interface AnimationConfig {
  states: Array<{
    path: string
    seconds: number
  }>
  transitions: Array<{
    source: number
    target: number
    prob: number
  }>
}

interface MikoAnimationProps {
  imageConfig?: string | AnimationConfig
}

export function MikoAnimation({ imageConfig }: MikoAnimationProps) {
  const [currentStateIndex, setCurrentStateIndex] = useState(0)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const timeoutRef = useRef<number | null>(null)

  // 画像パスをBASE_URLとassets/を付与して変換
  const getImageUrl = (path: string): string => {
    const baseUrl = import.meta.env.VITE_BASE_URL
    return baseUrl ? `${baseUrl}/${path}` : path
  }

  // ランダム遷移のロジック
  useEffect(() => {
    if (!imageConfig) return

    // string型の場合は単一画像を表示
    if (typeof imageConfig === 'string') {
      setCurrentStateIndex(0)
      setErrorMessage(null)
      return
    }

    // AnimationConfig型の場合
    const config = imageConfig as AnimationConfig
    if (!config.states || config.states.length === 0) {
      setErrorMessage('状態が定義されていません')
      return
    }

    // 初期状態を設定
    setCurrentStateIndex(0)
    setErrorMessage(null)

    // 遷移を実行する関数
    const executeTransition = (currentIndex: number) => {
      // 現在の状態から遷移できる遷移を取得
      const availableTransitions = config.transitions.filter(
        (t) => t.source === currentIndex
      )

      // 遷移が定義されていない場合は同じ状態に留まる
      if (availableTransitions.length === 0) {
        const currentState = config.states[currentIndex]
        if (currentState) {
          timeoutRef.current = setTimeout(() => {
            executeTransition(currentIndex)
          }, currentState.seconds * 1000)
        }
        return
      }

      // 遷移確率の合計を計算
      const totalProb = availableTransitions.reduce(
        (sum, t) => sum + t.prob,
        0
      )

      // 確率の合計が1未満の場合はエラー
      if (totalProb < 1) {
        setErrorMessage(
          `状態 ${currentIndex} からの遷移確率の合計が1未満です (合計: ${totalProb})`
        )
        return
      }

      // 0-1の乱数を生成
      const random = Math.random()

      // 累積確率で判定して次の状態を決定
      let cumulativeProb = 0
      let nextIndex = currentIndex // デフォルトは同じ状態

      for (const transition of availableTransitions) {
        cumulativeProb += transition.prob
        if (random < cumulativeProb) {
          nextIndex = transition.target
          break
        }
      }

      // 次の状態が有効な範囲内かチェック
      if (nextIndex < 0 || nextIndex >= config.states.length) {
        setErrorMessage(`無効な状態インデックス: ${nextIndex}`)
        return
      }

      // 次の状態に遷移
      setCurrentStateIndex(nextIndex)

      // 次の状態の保持時間を設定
      const nextState = config.states[nextIndex]
      if (nextState) {
        timeoutRef.current = setTimeout(() => {
          executeTransition(nextIndex)
        }, nextState.seconds * 1000)
      }
    }

    // 初期状態から開始
    const initialState = config.states[0]
    if (initialState) {
      timeoutRef.current = setTimeout(() => {
        executeTransition(0)
      }, initialState.seconds * 1000)
    }

    // クリーンアップ
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [imageConfig])

  // エラー表示
  if (errorMessage) {
    return (
      <div className="relative w-full h-64 flex items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-red-500/20 to-red-700/30">
        <div className="text-center p-4">
          <p className="text-red-600 font-medium">エラー</p>
          <p className="text-sm text-red-500 mt-2">{errorMessage}</p>
        </div>
      </div>
    )
  }

  // 画像が設定されていない場合
  if (!imageConfig) {
    return (
      <div className="relative w-full h-64 flex items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-shrine-accent/30 to-shrine-light/50">
        <div className="relative">
          <div className="absolute inset-0 animate-pulse">
            <div className="w-32 h-32 mx-auto bg-shrine-primary/20 rounded-full blur-xl" />
          </div>
          <div className="relative z-10 text-center">
            <div className="text-6xl mb-4 animate-bounce">🎋</div>
            <p className="text-shrine-secondary font-medium">巫女さんのアニメーション</p>
            <p className="text-sm text-muted-foreground mt-2">※画像やアニメーションをここに配置できます</p>
          </div>
        </div>

        {/* デコレーション */}
        <div className="absolute top-4 left-4 text-2xl animate-float">✨</div>
        <div className="absolute bottom-4 right-4 text-2xl animate-float animation-delay-1000">🌸</div>
        <div className="absolute top-4 right-8 text-2xl animate-float animation-delay-500">⛩️</div>
      </div>
    )
  }

  // string型の場合は単一画像を表示
  if (typeof imageConfig === 'string') {
    return (
      <div className="relative w-full h-64 flex items-center justify-center overflow-hidden rounded-lg">
        <div className="relative w-full h-full flex items-center justify-center px-4">
          <img
            src={getImageUrl(imageConfig)}
            alt="アニメーション"
            className="max-w-full max-h-full object-contain"
          />
        </div>
      </div>
    )
  }

  // AnimationConfig型の場合
  const config = imageConfig as AnimationConfig
  const currentState = config.states[currentStateIndex]

  if (!currentState) {
    return (
      <div className="relative w-full h-64 flex items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-shrine-accent/30 to-shrine-light/50">
        <div className="text-center">
          <p className="text-shrine-secondary font-medium">状態が見つかりません</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative w-full h-64 flex items-center justify-center overflow-hidden rounded-lg">
      <div className="relative w-full h-full flex items-center justify-center px-4">
        <img
          src={getImageUrl(currentState.path)}
          alt={`アニメーション 状態 ${currentStateIndex + 1}`}
          className="max-w-full max-h-full object-contain"
        />
      </div>
    </div>
  )
}
