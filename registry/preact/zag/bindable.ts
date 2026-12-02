// Portado de @zag-js/react@1.49.0 (MIT, Chakra Systems). Cambios: hooks de preact, sin flushSync, Portal de preact.
// Desviación: sin flushSync, Preact repinta en un microtask posterior. Para que dos `send` en el mismo
// tick vean el estado nuevo, en modo no controlado `set` actualiza `ref`/`prevValue` al instante y
// `get()` lee de `ref`; el repintado sigue llegando por setValue. En modo controlado manda la prop.
import type { Bindable, BindableParams } from "@zag-js/core"
import { isFunction } from "@zag-js/utils"
import { useEffect, useRef, useState } from "preact/hooks"
import { useSafeLayoutEffect } from "./use-layout-effect"

export function useBindable<T>(props: () => BindableParams<T>): Bindable<T> {
  const initial = props().value ?? props().defaultValue

  const eq = props().isEqual ?? Object.is

  const [initialValue] = useState(initial)
  const [value, setValue] = useState(initialValue)

  const controlled = props().value !== undefined

  const valueRef = useRef(value)
  valueRef.current = controlled ? props().value : value

  const prevValue = useRef(valueRef.current)
  useSafeLayoutEffect(() => {
    prevValue.current = valueRef.current
  }, [value, props().value])

  const setFn = (value: T | ((prev: T) => T)) => {
    const prev = prevValue.current
    const next = isFunction(value) ? value(prev as T) : value

    if (props().debug) {
      console.log(`[bindable > ${props().debug}] setValue`, { next, prev })
    }

    if (!controlled) {
      valueRef.current = next
      prevValue.current = next
      setValue(next)
    }
    if (!eq(next, prev)) {
      props().onChange?.(next, prev)
    }
  }

  function get(): T {
    return (controlled ? props().value : valueRef.current) as T
  }

  return {
    initial: initialValue,
    ref: valueRef,
    get,
    set(value: T | ((prev: T) => T)) {
      setFn(value)
    },
    invoke(nextValue: T, prevValue: T) {
      props().onChange?.(nextValue, prevValue)
    },
    hash(value: T) {
      return props().hash?.(value) ?? String(value)
    },
  }
}

useBindable.cleanup = (fn: VoidFunction) => {
  useEffect(() => fn, [])
}

useBindable.ref = <T>(defaultValue: T) => {
  const value = useRef(defaultValue)
  return {
    get: () => value.current,
    set: (next: T) => {
      value.current = next
    },
  }
}
