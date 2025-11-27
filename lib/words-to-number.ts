const ones: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
}

const tens: Record<string, number> = {
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
}

export function wordsToNumber(text: string): number | null {
  // First check if it's already a number
  const directNumber = Number.parseInt(text.replace(/[,\s]/g, ""), 10)
  if (!isNaN(directNumber)) return directNumber

  // Normalize text
  const normalized = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\band\b/g, "")
    .trim()

  const words = normalized.split(/\s+/).filter(Boolean)
  if (words.length === 0) return null

  let result = 0
  let current = 0

  for (const word of words) {
    if (ones[word] !== undefined) {
      current += ones[word]
    } else if (tens[word] !== undefined) {
      current += tens[word]
    } else if (word === "hundred") {
      current = (current || 1) * 100
    } else if (word === "thousand") {
      current = (current || 1) * 1000
      result += current
      current = 0
    } else if (word === "million") {
      current = (current || 1) * 1000000
      result += current
      current = 0
    } else if (word === "billion") {
      current = (current || 1) * 1000000000
      result += current
      current = 0
    } else {
      const num = Number.parseInt(word, 10)
      if (!isNaN(num)) current += num
    }
  }

  result += current
  return result > 0 ? result : null
}
