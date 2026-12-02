import { mergeProps } from '@zag-js/core'
import { cloneElement, h, isValidElement, type JSX, type VNode } from 'preact'

type State = Record<string, string | boolean | undefined>
type RenderProp = VNode<any> | ((props: Record<string, any>, state: State) => VNode<any>)

export type UseRenderOptions = {
  defaultTagName: keyof JSX.IntrinsicElements
  render?: RenderProp
  props?: Record<string, any>
  state?: State
}

/** Estado → atributos data-*: `true` → presente, string → valor, falso → ausente. */
const dataAttributesOf = (state: State = {}) =>
  Object.fromEntries(
    Object.entries(state)
      .filter(([, value]) => value !== false && value != null)
      .map(([key, value]) => [`data-${key}`, value === true ? '' : value]),
  )

/** Pinta `defaultTagName` o el elemento/función de `render`, con las props combinadas (como base-ui). */
export function useRender({ defaultTagName, render, props = {}, state }: UseRenderOptions): VNode<any> {
  const finalProps = { ...dataAttributesOf(state), ...props }
  if (typeof render === 'function') return render(finalProps, state ?? {})
  if (isValidElement(render)) return cloneElement(render, mergeProps(finalProps, render.props as Record<string, any>))
  return h(defaultTagName as string, finalProps)
}
