"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import { wordsToNumber } from "@/lib/words-to-number"

type SpeechRecognitionType = any;

declare global {
  interface Window {
    SpeechRecognition: SpeechRecognitionType
    webkitSpeechRecognition: SpeechRecognitionType
  }
}

interface UseSpeechOptions {
  onResult?: (text: string, numericValue: number | null) => void
  onFinalResult?: (text: string, numericValue: number | null) => void
  lang?: string
}

interface UseSpeechReturn {
  // Text-to-speech
  speak: (text: string) => Promise<void>
  cancelSpeech: () => void
  isSpeaking: boolean

  // Speech recognition
  startListening: () => void
  stopListening: () => void
  isListening: boolean
  transcript: string
  isSupported: boolean
}

export function useSpeech(options: UseSpeechOptions = {}): UseSpeechReturn {
  const { onResult, onFinalResult, lang = "en-US" } = options

  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState("")
  const [isSupported, setIsSupported] = useState(true)

  const recognitionRef = useRef<SpeechRecognitionType | null>(null)
  const onResultRef = useRef(onResult)
  const onFinalResultRef = useRef(onFinalResult)

  // Keep refs updated
  useEffect(() => {
    onResultRef.current = onResult
    onFinalResultRef.current = onFinalResult
  }, [onResult, onFinalResult])

  // Check support on mount
  useEffect(() => {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition
    setIsSupported(!!SpeechRecognitionAPI && "speechSynthesis" in window)
  }, [])

  // Text-to-Speech
  const speak = useCallback((text: string): Promise<void> => {
    return new Promise((resolve) => {
      if (!("speechSynthesis" in window)) {
        resolve()
        return
      }
      window.speechSynthesis.cancel()
      setIsSpeaking(true)

      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.9
      utterance.onend = () => {
        setIsSpeaking(false)
        resolve()
      }
      utterance.onerror = () => {
        setIsSpeaking(false)
        resolve()
      }
      window.speechSynthesis.speak(utterance)
    })
  }, [])

  const cancelSpeech = useCallback(() => {
    window.speechSynthesis?.cancel()
    setIsSpeaking(false)
  }, [])

  // Speech Recognition
  const startListening = useCallback(() => {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognitionAPI) {
      console.warn("[useSpeech] Speech recognition not supported")
      return
    }

    const recognition = new SpeechRecognitionAPI()
    recognitionRef.current = recognition

    recognition.continuous = false
    recognition.interimResults = true
    recognition.lang = lang
    recognition.maxAlternatives = 1

    recognition.onstart = () => {
      setIsListening(true)
    }

    recognition.onresult = (event: any) => {
      const result = event.results[event.results.length - 1]
      const text = result[0].transcript
      setTranscript(text)

      const numericValue = wordsToNumber(text)

      if (result.isFinal) {
        onFinalResultRef.current?.(text, numericValue)
      } else {
        onResultRef.current?.(text, numericValue)
      }
    }

    recognition.onerror = (event: any) => {
      console.warn("[useSpeech] recognition.onerror:", event.error)
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognition.start()
  }, [lang])

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop()
    setIsListening(false)
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel()
      recognitionRef.current?.stop()
    }
  }, [])

  // Reset transcript when starting to listen
  const startListeningWithReset = useCallback(() => {
    setTranscript("")
    startListening()
  }, [startListening])

  return {
    speak,
    cancelSpeech,
    isSpeaking,
    startListening: startListeningWithReset,
    stopListening,
    isListening,
    transcript,
    isSupported,
  }
}
