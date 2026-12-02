import type { ComponentChildren } from 'preact'

type AppDialogFooterProps = {
  /** Uno o dos botones, con la acción principal al final. */
  children: ComponentChildren
}

/** Pie de `AppDialog`: botones apilados con la acción principal arriba en mobile y lado a lado desde `sm`. */
export const AppDialogFooter = ({ children }: AppDialogFooterProps) => (
  <div
    data-slot="app-dialog-footer"
    className="app-dialog-actions flex flex-col-reverse gap-2 sm:flex-row [&>*]:w-full sm:[&>*]:flex-1"
  >
    {children}
  </div>
)
