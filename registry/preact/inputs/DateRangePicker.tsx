import { cn } from '../utils/cn'
import { Input } from './Input'

/** Fechas ISO `YYYY-MM-DD`; una punta vacía queda sin límite. */
export type DateRange = {
  from?: string
  to?: string
}

type DateRangePickerProps = {
  value: DateRange
  onChange: (range: DateRange) => void
  fromLabel?: string
  toLabel?: string
  className?: string
  class?: string
}

/** Rango de fechas con dos inputs nativos, para filtros de tablas. */
export const DateRangePicker = ({
  value,
  onChange,
  fromLabel = 'Desde',
  toLabel = 'Hasta',
  className,
  class: classProp,
}: DateRangePickerProps) => (
  <div
    data-slot="date-range-picker"
    className={cn('date-range-picker flex flex-col gap-2 sm:flex-row sm:items-center', className, classProp)}
  >
    <Input
      type="date"
      value={value.from ?? ''}
      onInput={(event) => onChange({ ...value, from: event.currentTarget.value || undefined })}
      aria-label={fromLabel}
      className="h-8 w-full sm:w-40"
    />
    <span aria-hidden="true" className="text-xs text-muted-foreground">
      →
    </span>
    <Input
      type="date"
      value={value.to ?? ''}
      onInput={(event) => onChange({ ...value, to: event.currentTarget.value || undefined })}
      aria-label={toLabel}
      className="h-8 w-full sm:w-40"
    />
  </div>
)
