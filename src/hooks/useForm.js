import { useState } from 'react'

// Tiny form-state helper: const { values, bind, set, reset } = useForm({ title: '' })
// <Input {...bind('title')} />
export function useForm(initial) {
  const [values, setValues] = useState(initial)
  const set = (name, value) => setValues((v) => ({ ...v, [name]: value }))
  const bind = (name) => ({ id: name, name, value: values[name] ?? '', onChange: (e) => set(name, e.target.value) })
  const reset = (next = initial) => setValues(next)
  return { values, set, bind, reset }
}
