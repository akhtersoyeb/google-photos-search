export type SearchBarProps = {
  value: string
  indexedCount: number
  isBusy: boolean
  onChange: (value: string) => void
  onSearch: () => void
  onClear: () => void
}
