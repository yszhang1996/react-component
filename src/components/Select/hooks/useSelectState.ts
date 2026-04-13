import { useState, useCallback, useEffect, useRef } from 'react'
import type { SelectOption } from '../types'

export function useSelectState<T>(options: SelectOption<T>[], multiple?: boolean) {
  const [open, setOpen] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const [selectedValues, setSelectedValues] = useState<Set<T>>(new Set())

  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
        setInputValue('')
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(inputValue.toLowerCase())
  )

  const handleOpen = useCallback(() => {
    if (!open) {
      setOpen(true)
      setHighlightedIndex(0)
    }
  }, [open])

  const handleClose = useCallback(() => {
    setOpen(false)
    setInputValue('')
    setHighlightedIndex(-1)
  }, [])

  const handleToggle = useCallback(() => {
    if (open) {
      handleClose()
    } else {
      handleOpen()
    }
  }, [open, handleOpen, handleClose])

  const handleSelect = useCallback((option: SelectOption<T>) => {
    if (option.disabled) return

    if (multiple) {
      setSelectedValues(prev => {
        const next = new Set(prev)
        if (next.has(option.value)) {
          next.delete(option.value)
        } else {
          next.add(option.value)
        }
        return next
      })
      setInputValue('')
    } else {
      setSelectedValues(new Set([option.value]))
      handleClose()
    }
  }, [multiple, handleClose])

  const handleRemoveValue = useCallback((value: T) => {
    setSelectedValues(prev => {
      const next = new Set(prev)
      next.delete(value)
      return next
    })
  }, [])

  const handleClear = useCallback(() => {
    setSelectedValues(new Set())
    setInputValue('')
  }, [])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    const enabledOptions = filteredOptions.filter(opt => !opt.disabled)
    const maxIndex = enabledOptions.length - 1

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        if (!open) {
          handleOpen()
        } else {
          setHighlightedIndex(prev => Math.min(prev + 1, maxIndex))
        }
        break
      case 'ArrowUp':
        e.preventDefault()
        setHighlightedIndex(prev => Math.max(prev - 1, 0))
        break
      case 'Enter':
        e.preventDefault()
        if (open && highlightedIndex >= 0 && enabledOptions[highlightedIndex]) {
          handleSelect(enabledOptions[highlightedIndex])
        }
        break
      case 'Escape':
        e.preventDefault()
        handleClose()
        break
      case 'Backspace':
        if (!inputValue && multiple && selectedValues.size > 0) {
          const lastValue = Array.from(selectedValues).pop()
          if (lastValue !== undefined) {
            handleRemoveValue(lastValue)
          }
        }
        break
    }
  }, [open, highlightedIndex, filteredOptions, handleSelect, handleOpen, handleClose, inputValue, multiple, selectedValues])

  return {
    open,
    inputValue,
    setInputValue,
    highlightedIndex,
    selectedValues,
    setSelectedValues,
    containerRef,
    inputRef,
    filteredOptions,
    handleToggle,
    handleSelect,
    handleRemoveValue,
    handleClear,
    handleKeyDown,
    handleOpen,
    handleClose,
  }
}
