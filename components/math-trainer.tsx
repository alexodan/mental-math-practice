"use client"

import { useCallback, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Volume2, Mic, MicOff, RotateCcw, Home, Plus, Minus, X, Shuffle } from "lucide-react"
import { useMathGame, TOTAL_ROUNDS } from "@/hooks/use-math-game"
import { useSpeech } from "@/hooks/use-speech"
import { useIsMobile } from "@/hooks/use-mobile"
import { NumberPad } from "@/components/number-pad"
import type { OperationMode } from "@/lib/problem-generator"

const MODE_LABELS: Record<OperationMode, string> = {
  add: "Addition",
  sub: "Subtraction",
  mul: "Multiplication",
  all: "All (Random)",
}

function RoundMarkers({ results }: { results: (boolean | null)[] }) {
  return (
    <div className="flex justify-center gap-1 text-lg">
      {results.map((result, i) => (
        <span
          key={i}
          className={
            result === true
              ? "text-green-600"
              : result === false
                ? "text-red-600"
                : "text-muted-foreground/30"
          }
        >
          {result === true ? "✓" : result === false ? "✗" : "○"}
        </span>
      ))}
    </div>
  )
}

export default function MathTrainer() {
  const game = useMathGame()
  const isMobile = useIsMobile()
  const checkAnswerRef = useRef<(() => void) | null>(null)
  const startProblemRef = useRef<(() => void) | null>(null)

  const speech = useSpeech({
    onFinalResult: (text, numericValue) => {
      const answer = numericValue !== null ? numericValue.toString() : text
      game.setUserAnswer(answer)
      // Auto-submit after a brief delay
      setTimeout(() => {
        checkAnswerRef.current?.()
      }, 500)
    },
  })

  // Start a new problem with speech
  const startProblem = useCallback(async () => {
    const problem = game.newProblem()
    game.setState("ASKING")
    await speech.speak(problem.spokenText)
    game.setState("LISTENING")
    speech.startListening()
  }, [game, speech])

  // Check answer and update state
  const handleCheckAnswer = useCallback(() => {
    if (!game.problem || !game.userAnswer) return
    speech.stopListening()
    game.setState("CHECKING")
    game.checkAnswer()
  }, [game, speech])

  // Keep refs updated
  useEffect(() => {
    checkAnswerRef.current = handleCheckAnswer
    startProblemRef.current = startProblem
  }, [handleCheckAnswer, startProblem])

  // Auto-advance to next problem when round changes (but not on first round)
  const prevRoundRef = useRef(game.currentRound)
  useEffect(() => {
    if (game.currentRound !== prevRoundRef.current && game.currentRound > 0 && game.state !== "FINISHED") {
      prevRoundRef.current = game.currentRound
      startProblemRef.current?.()
    }
  }, [game.currentRound, game.state])

  const isPlaying = !["MENU", "IDLE", "FINISHED"].includes(game.state)

  return (
    <Card className="w-full max-w-md">
      <CardContent className="p-6 space-y-6">
        {/* Round markers - show during gameplay */}
        {(isPlaying || game.state === "FINISHED") && (
          <RoundMarkers results={game.results} />
        )}

        {/* Main content area */}
        <div className="min-h-[200px] flex flex-col items-center justify-center space-y-4">
          {game.state === "MENU" && (
            <div className="w-full space-y-4">
              <h2 className="text-xl font-semibold text-center">What do you want to practice?</h2>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  className="h-20 flex flex-col gap-1"
                  onClick={() => game.selectMode("add")}
                >
                  <Plus className="w-6 h-6" />
                  <span>Addition</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-20 flex flex-col gap-1"
                  onClick={() => game.selectMode("sub")}
                >
                  <Minus className="w-6 h-6" />
                  <span>Subtraction</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-20 flex flex-col gap-1"
                  onClick={() => game.selectMode("mul")}
                >
                  <X className="w-6 h-6" />
                  <span>Multiplication</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-20 flex flex-col gap-1"
                  onClick={() => game.selectMode("all")}
                >
                  <Shuffle className="w-6 h-6" />
                  <span>All (Random)</span>
                </Button>
              </div>
            </div>
          )}

          {game.state === "IDLE" && (
            <div className="text-center space-y-4">
              <p className="text-muted-foreground">
                Mode: <span className="font-medium text-foreground">
                  {MODE_LABELS[game.operationMode]}
                </span>
              </p>
              <p className="text-sm text-muted-foreground">{TOTAL_ROUNDS} rounds</p>
              <div className="flex flex-col gap-2">
                <Button size="lg" onClick={startProblem}>
                  Start Training
                </Button>
                <Button variant="ghost" size="sm" onClick={game.goToMenu}>
                  <Home className="w-4 h-4 mr-2" />
                  Change Mode
                </Button>
              </div>
            </div>
          )}

          {isPlaying && game.problem && (
            <>
              {/* Problem display */}
              <div className="text-4xl font-bold text-center font-mono">{game.problem.displayText}</div>

              {/* Replay audio button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => speech.speak(game.problem!.spokenText)}
                disabled={game.state === "ASKING" || game.state === "FEEDBACK"}
              >
                <Volume2 className="w-4 h-4 mr-2" />
                Replay
              </Button>
            </>
          )}

          {/* Listening indicator */}
          {game.state === "LISTENING" && (
            <div className="text-center space-y-2">
              <div className="flex items-center justify-center gap-2 text-primary">
                <Mic className="w-5 h-5 animate-pulse" />
                <span>Listening...</span>
              </div>
              {speech.transcript && <p className="text-sm text-muted-foreground">"{speech.transcript}"</p>}
            </div>
          )}

          {/* Answer input */}
          {(game.state === "LISTENING" || game.state === "CHECKING") && (
            <div className="w-full space-y-3">
              {/* Answer display */}
              <div
                className="w-full h-12 flex items-center justify-center text-2xl font-mono border rounded-md bg-background"
              >
                {game.userAnswer || <span className="text-muted-foreground">Your answer</span>}
              </div>

              {isMobile === null ? null : isMobile ? (
                /* Mobile: Custom number pad */
                <div className="space-y-3">
                  <NumberPad
                    value={game.userAnswer}
                    onChange={game.setUserAnswer}
                    onSubmit={handleCheckAnswer}
                    disabled={game.state === "CHECKING"}
                  />
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={speech.isListening ? speech.stopListening : speech.startListening}
                  >
                    {speech.isListening ? (
                      <>
                        <MicOff className="w-4 h-4 mr-2" />
                        Stop Listening
                      </>
                    ) : (
                      <>
                        <Mic className="w-4 h-4 mr-2" />
                        Use Voice
                      </>
                    )}
                  </Button>
                </div>
              ) : (
                /* Desktop: Regular input with keyboard */
                <>
                  <Input
                    type="number"
                    placeholder="Type your answer"
                    value={game.userAnswer}
                    onChange={(e) => game.setUserAnswer(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleCheckAnswer()}
                    className="text-center text-xl"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1 bg-transparent"
                      onClick={speech.isListening ? speech.stopListening : speech.startListening}
                    >
                      {speech.isListening ? (
                        <>
                          <MicOff className="w-4 h-4 mr-2" />
                          Stop
                        </>
                      ) : (
                        <>
                          <Mic className="w-4 h-4 mr-2" />
                          Voice
                        </>
                      )}
                    </Button>
                    <Button className="flex-1" onClick={handleCheckAnswer} disabled={!game.userAnswer}>
                      Submit
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Feedback - brief display before auto-advancing */}
          {game.state === "FEEDBACK" && (
            <div className="text-center">
              {game.isCorrect ? (
                <div className="text-2xl font-bold text-green-600">✓ Correct!</div>
              ) : (
                <div className="space-y-1">
                  <div className="text-2xl font-bold text-red-600">✗ Incorrect</div>
                  <div className="text-muted-foreground">
                    Answer: <span className="font-mono font-bold">{game.problem?.answer}</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Finished - show final results */}
          {game.state === "FINISHED" && (
            <div className="text-center space-y-6">
              <div>
                <div className="text-3xl font-bold mb-2">Session Complete!</div>
                <div className="text-xl text-muted-foreground">
                  {game.correctCount} of {TOTAL_ROUNDS} correct
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Button size="lg" onClick={game.playAgain}>
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Play Again
                </Button>
                <Button variant="ghost" onClick={game.goToMenu}>
                  <Home className="w-4 h-4 mr-2" />
                  Change Mode
                </Button>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
