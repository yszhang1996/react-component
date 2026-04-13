import { useEffect, useMemo, forwardRef, useImperativeHandle, useRef } from 'react'
import { useSelectState } from './hooks/useSelectState'
import { VirtualList } from './VirtualList'
import type { SelectProps, SelectOption } from './types'
import './Select.scss'

export interface SelectRef {
  focus: () => void
  clear: () => void
}

const SelectInner = <T extends string | number>(
  props: SelectProps<T>,
  ref: React.ForwardedRef<SelectRef>
) => {
  const {
    options,
    value,
    onChange,
    placeholder = '请选择',
    searchable = false,
    multiple = false,
    disabled = false,
    clearable = true,
    virtualized = false,
    maxHeight = 300,
    itemHeight = 40,
    loading = false,
    error,
    size = 'md',
    renderOption,
    renderTag,
    noOptionsMessage = '无匹配选项',
    loadingMessage = '加载中...',
    onSearch,
    onOpen,
    onClose,
    className = ''
  } = props

  const {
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
  } = useSelectState(options, multiple)

  useImperativeHandle(ref, () => ({
    focus: () => inputRef.current?.focus(),
    clear: handleClear
  }))

  useEffect(() => {
    if (open && onOpen) onOpen()
    if (!open && onClose) onClose()
  }, [open, onOpen, onClose])

  useEffect(() => {
    if (value !== undefined) {
      if (value === null) {
        setSelectedValues(new Set())
      } else {
        const values = Array.isArray(value) ? value : [value]
        setSelectedValues(new Set(values))
      }
    }
  }, [value, setSelectedValues])

  const initialValue = multiple ? [] : null
  const prevValueRef = useRef<string | string[] | null>(initialValue)

  useEffect(() => {
    const newValue = multiple
      ? Array.from(selectedValues)
      : selectedValues.size > 0
        ? Array.from(selectedValues)[0]
        : null

    const prevValue = prevValueRef.current
    const valueChanged = JSON.stringify(newValue) !== JSON.stringify(prevValue)

    if (onChange && valueChanged) {
      onChange(newValue as T | T[] | null)
    }

    prevValueRef.current = newValue as string | string[] | null
  }, [selectedValues, multiple, onChange, initialValue])

  useEffect(() => {
    if (onSearch) {
      onSearch(inputValue)
    }
  }, [inputValue, onSearch])

  const selectedOptions = useMemo(() => {
    return options.filter(opt => selectedValues.has(opt.value))
  }, [options, selectedValues])

  const displayValue = useMemo(() => {
    if (multiple) return ''
    const first = selectedOptions[0]
    return first ? first.label : ''
  }, [multiple, selectedOptions])

  const showClear = clearable && selectedValues.size > 0 && !disabled

  const renderOptionItem = (option: SelectOption<T>, index: number) => {
    const isSelected = selectedValues.has(option.value)
    const isHighlighted = index === highlightedIndex
    const isDisabled = option.disabled

    if (renderOption) {
      return renderOption(option)
    }

    return (
      <div
        className={`select-option ${isSelected ? 'selected' : ''} ${isHighlighted ? 'highlighted' : ''} ${isDisabled ? 'disabled' : ''}`}
        onClick={() => !isDisabled && handleSelect(option)}
        role="option"
        aria-selected={isSelected}
        aria-disabled={isDisabled}
      >
        <span className="select-option-label">{option.label}</span>
        {isSelected && (
          <svg className="select-option-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        )}
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={`select-wrapper size-${size} ${open ? 'open' : ''} ${disabled ? 'disabled' : ''} ${error ? 'error' : ''} ${className}`}
      onKeyDown={disabled ? undefined : handleKeyDown}
    >
      <div
        className="select-control"
        onClick={(e) => {
          if (disabled) {
            e.preventDefault()
            return
          }
          handleToggle()
        }}
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
      >
        <div className="select-value-container">
          {multiple && selectedOptions.map((option) => (
            <span key={String(option.value)} className="select-tag">
              {renderTag ? renderTag(option, () => handleRemoveValue(option.value)) : (
                <>
                  <span className="select-tag-label">{option.label}</span>
                  {!disabled && (
                    <button
                      type="button"
                      className="select-tag-remove"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleRemoveValue(option.value)
                      }}
                      aria-label={`移除 ${option.label}`}
                    >
                      ×
                    </button>
                  )}
                </>
              )}
            </span>
          ))}
          <input
            ref={inputRef}
            type="text"
            className={`select-input ${!searchable ? 'hidden' : ''}`}
            value={searchable && open ? inputValue : displayValue}
            placeholder={selectedValues.size === 0 ? placeholder : ''}
            disabled={disabled}
            tabIndex={disabled ? -1 : 0}
            onChange={(e) => setInputValue(e.target.value)}
            onClick={(e) => {
              e.stopPropagation()
              if (!disabled && !open) handleToggle()
            }}
            readOnly={!searchable || disabled}
            aria-autocomplete="list"
          />
        </div>
        <div className="select-indicators">
          {showClear && (
            <button
              type="button"
              className="select-clear"
              onClick={(e) => {
                e.stopPropagation()
                handleClear()
              }}
              aria-label="清除选择"
            >
              ×
            </button>
          )}
          <span className="select-arrow">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </span>
        </div>
      </div>

      {error && <span className="select-error">{error}</span>}

      {open && (
        <div className="select-menu" role="listbox">
          {loading ? (
            <div className="select-loading">
              <div className="select-spinner"></div>
              <span>{loadingMessage}</span>
            </div>
          ) : filteredOptions.length === 0 ? (
            <div className="select-no-options">{noOptionsMessage}</div>
          ) : virtualized ? (
            <VirtualList
              items={filteredOptions}
              itemHeight={itemHeight}
              containerHeight={maxHeight}
              renderItem={renderOptionItem}
            />
          ) : (
            <div className="select-options" style={{ maxHeight }}>
              {filteredOptions.map((option, index) => (
                <div key={String(option.value)} style={{ height: itemHeight }}>
                  {renderOptionItem(option, index)}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export const Select = forwardRef(SelectInner) as <T extends string | number>(
  props: SelectProps<T> & { ref?: React.ForwardedRef<SelectRef> }
) => React.ReactElement
