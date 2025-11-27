export type Operation = "add" | "sub" | "mul"

export interface Problem {
  operation: Operation
  operands: [number, number]
  answer: number
  displayText: string
  spokenText: string
}

const operationSymbols: Record<Operation, string> = {
  add: "+",
  sub: "−",
  mul: "×",
}

const operationWords: Record<Operation, string> = {
  add: "plus",
  sub: "minus",
  mul: "times",
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function numberToWords(n: number): string {
  if (n === 0) return "zero"

  const ones = [
    "",
    "one",
    "two",
    "three",
    "four",
    "five",
    "six",
    "seven",
    "eight",
    "nine",
    "ten",
    "eleven",
    "twelve",
    "thirteen",
    "fourteen",
    "fifteen",
    "sixteen",
    "seventeen",
    "eighteen",
    "nineteen",
  ]
  const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]
  const scales = ["", "thousand", "million", "billion"]

  if (n < 0) return "negative " + numberToWords(-n)

  if (n < 20) return ones[n]
  if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "")
  if (n < 1000) return ones[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + numberToWords(n % 100) : "")

  let result = ""
  let scaleIndex = 0

  while (n > 0) {
    const chunk = n % 1000
    if (chunk > 0) {
      const chunkWords = numberToWords(chunk)
      result = chunkWords + (scales[scaleIndex] ? " " + scales[scaleIndex] : "") + (result ? " " + result : "")
    }
    n = Math.floor(n / 1000)
    scaleIndex++
  }

  return result.trim()
}

export type OperationMode = "add" | "sub" | "mul" | "all"

export function generateProblem(mode: OperationMode = "all"): Problem {
  let operation: Operation

  if (mode === "all") {
    const operations: Operation[] = ["add", "sub", "mul"]
    operation = operations[randomInt(0, operations.length - 1)]
  } else {
    operation = mode
  }

  let a: number, b: number, answer: number

  switch (operation) {
    case "add":
      a = randomInt(10, 999)
      b = randomInt(10, 999)
      answer = a + b
      break
    case "sub":
      a = randomInt(50, 999)
      b = randomInt(10, a - 1)
      answer = a - b
      break
    case "mul":
      a = randomInt(10, 99)
      b = randomInt(2, 99)
      answer = a * b
      break
  }

  const displayText = `${a} ${operationSymbols[operation]} ${b}`
  const spokenText = `${numberToWords(a)} ${operationWords[operation]} ${numberToWords(b)}`

  return {
    operation,
    operands: [a, b],
    answer,
    displayText,
    spokenText,
  }
}
