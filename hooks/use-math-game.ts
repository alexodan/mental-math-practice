"use client"

import { useState, useCallback } from "react"
import { generateProblem, type Problem, type OperationMode } from "@/lib/problem-generator"

export type GameState = "MENU" | "IDLE" | "ASKING" | "LISTENING" | "CHECKING" | "FEEDBACK" | "FINISHED"

export const TOTAL_ROUNDS = 10

interface UseMathGameReturn {
  // State
  state: GameState
  problem: Problem | null
  operationMode: OperationMode
  userAnswer: string
  isCorrect: boolean | null
  currentRound: number
  results: (boolean | null)[]
  correctCount: number

  // Actions
  setState: (state: GameState) => void
  setUserAnswer: (answer: string) => void
  selectMode: (mode: OperationMode) => void
  newProblem: () => Problem
  checkAnswer: () => boolean
  goToMenu: () => void
  playAgain: () => void
}

export function useMathGame(): UseMathGameReturn {
  const [state, setState] = useState<GameState>("MENU")
  const [operationMode, setOperationMode] = useState<OperationMode>("all")
  const [problem, setProblem] = useState<Problem | null>(null)
  const [userAnswer, setUserAnswer] = useState("")
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null)
  const [currentRound, setCurrentRound] = useState(0)
  const [results, setResults] = useState<(boolean | null)[]>(Array(TOTAL_ROUNDS).fill(null))

  const correctCount = results.filter((r) => r === true).length

  const selectMode = useCallback((mode: OperationMode) => {
    setOperationMode(mode)
    setState("IDLE")
  }, [])

  const newProblem = useCallback(() => {
    const newProb = generateProblem(operationMode)
    setProblem(newProb)
    setUserAnswer("")
    setIsCorrect(null)
    return newProb
  }, [operationMode])

  const checkAnswer = useCallback(() => {
    if (!problem || !userAnswer) return false

    const numericAnswer = Number.parseInt(userAnswer, 10)
    const correct = numericAnswer === problem.answer

    setIsCorrect(correct)
    setResults((prev) => {
      const updated = [...prev]
      updated[currentRound] = correct
      return updated
    })

    setState("FEEDBACK")
    return correct
  }, [problem, userAnswer, currentRound])

  const advanceRound = useCallback(() => {
    const nextRound = currentRound + 1
    if (nextRound >= TOTAL_ROUNDS) {
      setState("FINISHED")
    } else {
      setCurrentRound(nextRound)
    }
  }, [currentRound])

  const goToMenu = useCallback(() => {
    setState("MENU")
    setProblem(null)
    setUserAnswer("")
    setIsCorrect(null)
    setCurrentRound(0)
    setResults(Array(TOTAL_ROUNDS).fill(null))
  }, [])

  const playAgain = useCallback(() => {
    setProblem(null)
    setUserAnswer("")
    setIsCorrect(null)
    setCurrentRound(0)
    setResults(Array(TOTAL_ROUNDS).fill(null))
    setState("IDLE")
  }, [])

  // Wrapped checkAnswer that schedules auto-advance
  const checkAnswerAndAdvance = useCallback(() => {
    const correct = checkAnswer()
    // Schedule round advance after 1 second feedback
    setTimeout(() => {
      advanceRound()
    }, 1000)
    return correct
  }, [checkAnswer, advanceRound])

  return {
    state,
    problem,
    operationMode,
    userAnswer,
    isCorrect,
    currentRound,
    results,
    correctCount,
    setState,
    setUserAnswer,
    selectMode,
    newProblem,
    checkAnswer: checkAnswerAndAdvance,
    goToMenu,
    playAgain,
  }
}
