import { ChevronLeft } from 'lucide-preact'
import type { ComponentChildren } from 'preact'

import { Button } from '../buttons/Button'
import { IconButton } from '../buttons/IconButton'
import { cn } from '../utils/cn'
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from './Sheet'

type AppSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  /** Antetítulo chico sobre el título (ej. la persona que se edita). */
  titleHead?: string
  /** Elemento a la izquierda del título (ej. un avatar). */
  leading?: ComponentChildren
  titleClassName?: string
  description?: string
  /** Contenido extra bajo el título, dentro del encabezado (ej. badges). */
  titleDetail?: ComponentChildren
  /** Acción junto al título. */
  headerAction?: ComponentChildren
  /** Texto del botón del pie que cierra la hoja (ej. "Listo"); se ignora si hay `footer`. */
  doneLabel?: string
  /** Pie propio (ej. Cancelar / Guardar). */
  footer?: ComponentChildren
  /** Hoja apilada: muestra "‹ Volver" a la izquierda y oculta la ✕ de cierre. */
  onBack?: () => void
  /** Nombre del botón de `onBack`. */
  backLabel?: string
  /** Clases del panel (ej. una altura fija en mobile: `max-lg:h-[85dvh]`). */
  contentClassName?: string
  children: ComponentChildren
}

/** Hoja armada para todos los tamaños: abajo en mobile y a la derecha desde `lg`, con encabezado, cuerpo con scroll y pie. */
export const AppSheet = ({
  open,
  onOpenChange,
  title,
  titleHead,
  leading,
  titleClassName,
  description,
  titleDetail,
  headerAction,
  doneLabel,
  footer,
  onBack,
  backLabel = 'Volver',
  contentClassName,
  children,
}: AppSheetProps) => {
  const footerContent =
    footer ??
    (doneLabel ? (
      <Button type="button" size="lg" onClick={() => onOpenChange(false)} className="w-full">
        {doneLabel}
      </Button>
    ) : null)

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="responsive"
        initialFocus={false}
        showCloseButton={!onBack}
        className={cn('app-sheet gap-0 p-0', contentClassName)}
      >
        <SheetHeader
          className={cn(
            'app-sheet-header flex-row items-start gap-3 border-b border-border px-4 pb-3 pt-5',
            !onBack && 'pr-14',
          )}
        >
          {onBack ? (
            <IconButton
              icon={<ChevronLeft />}
              label={backLabel}
              variant="outline"
              onClick={onBack}
            />
          ) : null}
          {leading}
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            {titleHead ? (
              <span className="text-xs font-medium text-muted-foreground">{titleHead}</span>
            ) : null}
            <SheetTitle className={cn('font-heading text-base leading-snug', titleClassName)}>
              {title}
            </SheetTitle>
            {description ? <SheetDescription>{description}</SheetDescription> : null}
            {titleDetail}
          </div>
          {headerAction}
        </SheetHeader>

        <SheetBody className="app-sheet-body">{children}</SheetBody>

        {footerContent ? (
          <SheetFooter className="app-sheet-footer border-t border-border px-4 py-3">
            {footerContent}
          </SheetFooter>
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
