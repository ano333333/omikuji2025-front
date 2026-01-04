import { useState } from "react"
import { RotateCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card } from "@/components/ui/card"
import { MikoAnimation } from "@/components/miko-animation"
import { AppStateMachine } from "@/state/AppStateMachine"

export default function App() {
  const [, forceUpdate] = useState({})
  const [stateMachine] = useState(() => new AppStateMachine(() => forceUpdate({})))

  const handleSubmit = async () => {
    await stateMachine.submit()
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-shrine-light via-background to-shrine-accent/20">
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-shrine-primary mb-2 font-serif">新年おみくじ</h1>
        </div>

        {/* リセットボタン */}
        {stateMachine.shouldShowResetButton() && (
          <div className="mb-6 text-center">
            <Button
              onClick={() => stateMachine.reset()}
              variant="destructive"
              size="lg"
              className="shadow-lg"
            >
              <RotateCw className="mr-2 h-5 w-5" />
              最初からやり直す
            </Button>
          </div>
        )}

        {/* 巫女さんのアニメーション枠 */}
        <Card className="mb-8 p-8 bg-card/80 backdrop-blur border-shrine-border">
          <MikoAnimation imageConfig={stateMachine.getAnimationImages()} />
        </Card>

        {/* ユーザー入力テキストボックス */}
        <Card className="mb-6 p-6 bg-card/80 backdrop-blur border-shrine-border">
          <label htmlFor="user-message" className="block text-sm font-medium mb-3 text-shrine-secondary">
            話しかけてみましょう
          </label>
          <Textarea
            id="user-message"
            value={stateMachine.getUserMessage()}
            onChange={(e) => stateMachine.setUserMessage(e.target.value)}
            placeholder="大吉出ますように😃！"
            rows={4}
            maxLength={64}
            readOnly={stateMachine.isInputReadonly()}
            className="resize-none bg-background/50 border-shrine-border focus:border-shrine-primary transition-colors"
          />
          <div className="mt-2 text-right">
            <span className={`text-xs ${stateMachine.getUserMessage().length >= 64 ? 'text-destructive' : 'text-shrine-secondary'}`}>
              {stateMachine.getUserMessage().length}/64文字
            </span>
          </div>
        </Card>

        {/* 送信ボタン */}
        {stateMachine.shouldShowButton() && (
          <div className="mb-6 text-center">
            <Button
              onClick={handleSubmit}
              disabled={!stateMachine.canSubmit()}
              size="lg"
              className="bg-shrine-primary hover:bg-shrine-primary/90 text-white px-8 py-6 text-lg font-medium shadow-lg"
            >
              {stateMachine.getButtonLabel()}
            </Button>
          </div>
        )}

        {/* ステータスメッセージ表示 */}
        {stateMachine.getStatusMessage() && (
          <Card className="mb-6 p-4 bg-card/80 backdrop-blur border-shrine-border animate-fade-in">
            <p className="text-center text-shrine-secondary font-medium">{stateMachine.getStatusMessage()}</p>
          </Card>
        )}

        {/* LLM結果表示テキストボックス */}
        {stateMachine.shouldShowResult() && (
          <Card className="p-6 bg-card/80 backdrop-blur border-shrine-border animate-fade-in">
            <label className="block text-sm font-medium mb-3 text-shrine-secondary">あなたの運勢</label>
            <Textarea
              value={stateMachine.getResultText()}
              readOnly
              rows={8}
              className="resize-none bg-background/50 border-shrine-border text-foreground font-medium"
            />
          </Card>
        )}
      </div>
    </div>
  )
}
