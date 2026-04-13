export interface SelectOption<T = string> {
  value: T
  label: string
  disabled?: boolean
  group?: string
}

export interface SelectProps<T = string> {
  options: SelectOption<T>[]
  value?: T | T[] | null
  onChange?: (value: T | T[] | null) => void
  placeholder?: string
  searchable?: boolean
  multiple?: boolean
  disabled?: boolean
  clearable?: boolean
  virtualized?: boolean
  maxHeight?: number
  itemHeight?: number
  loading?: boolean
  error?: string
  size?: 'sm' | 'md' | 'lg'
  renderOption?: (option: SelectOption<T>) => React.ReactNode
  renderTag?: (option: SelectOption<T>, onRemove: () => void) => React.ReactNode
  noOptionsMessage?: string
  loadingMessage?: string
  onSearch?: (query: string) => void
  onOpen?: () => void
  onClose?: () => void
  className?: string
}

export interface SelectContextType<T = string> {
  open: boolean
  inputValue: string
  highlightedIndex: number
  selectedValues: Set<T>
  multiple: boolean
  searchable: boolean
}
