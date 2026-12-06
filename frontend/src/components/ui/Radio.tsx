import type { ChangeEvent, FocusEvent, InputHTMLAttributes, ReactNode } from 'react'
import { FieldError, useFormContext } from '@/components/ui/Form'

type RadioProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
   children?: ReactNode
   labelClassName?: string
}

export function Radio({
   className = '',
   name,
   value,
   checked,
   onChange,
   onBlur,
   children,
   labelClassName = 'flex items-center gap-2',
   ...props
}: RadioProps) {
   const form = useFormContext()
   const bound = Boolean(form && name)
   const fieldError = bound && name ? form?.error(name) : undefined

   function handleChange(event: ChangeEvent<HTMLInputElement>) {
      if (bound && name && event.target.checked) {
         form?.setValue(name, event.target.value)
      }
      onChange?.(event)
   }

   function handleBlur(event: FocusEvent<HTMLInputElement>) {
      if (bound && name) {
         form?.touch(name)
      }
      onBlur?.(event)
   }

   return (
      <label className={labelClassName}>
         <span className="flex items-center gap-2">
            <input
               type="radio"
               name={name}
               value={value}
               className={['border-stone-300 text-teal-900 focus:ring-teal-900/20 aria-invalid:border-rose-800', className].filter(Boolean).join(' ')}
               aria-invalid={fieldError ? true : undefined}
               checked={bound && name ? form?.values[name] === value : checked}
               onChange={handleChange}
               onBlur={handleBlur}
               {...props}
            />
            {children}
         </span>
         {bound ? <FieldError message={fieldError} /> : null}
      </label>
   )
}
