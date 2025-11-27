"use client"

import { Button } from "@/components/ui/button"
import { Delete } from "lucide-react"

interface NumberPadProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  disabled?: boolean
}

export function NumberPad({ value, onChange, onSubmit, disabled }: NumberPadProps) {
  const handleNumber = (num: string) => {
    onChange(value + num)
  }

  const handleDelete = () => {
    onChange(value.slice(0, -1))
  }

  const handleClear = () => {
    onChange("")
  }

  return (
    <div className="grid grid-cols-3 gap-2 w-full max-w-xs mx-auto">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
        <Button
          key={num}
          variant="outline"
          className="h-14 text-xl font-semibold"
          onClick={() => handleNumber(num.toString())}
          disabled={disabled}
        >
          {num}
        </Button>
      ))}
      <Button
        variant="outline"
        className="h-14 text-sm"
        onClick={handleClear}
        disabled={disabled || !value}
      >
        Clear
      </Button>
      <Button
        variant="outline"
        className="h-14 text-xl font-semibold"
        onClick={() => handleNumber("0")}
        disabled={disabled}
      >
        0
      </Button>
      <Button
        variant="outline"
        className="h-14"
        onClick={handleDelete}
        disabled={disabled || !value}
      >
        <Delete className="w-5 h-5" />
      </Button>
      <Button
        className="h-14 col-span-3 text-lg font-semibold"
        onClick={onSubmit}
        disabled={disabled || !value}
      >
        Submit
      </Button>
    </div>
  )
}
