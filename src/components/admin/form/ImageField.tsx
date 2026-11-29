import { useId, useRef } from 'react'
import { TrashIcon } from '@phosphor-icons/react'

type ImageFieldProps = {
  label: string
  value: string
  onChange: (value: string) => void
  help?: string
  required?: boolean
}

export function ImageField({
  label,
  value,
  onChange,
  help,
  required,
}: ImageFieldProps) {
  const id = useId()
  const helpId = `${id}-help`
  const inputRef = useRef<HTMLInputElement>(null)

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => onChange(String(reader.result))
    reader.readAsDataURL(file)
  }

  function handleRemove() {
    onChange('')
    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-strong">
        {label}
        {required && (
          <span aria-hidden="true" className="text-pink-0">
            {' '}
            *
          </span>
        )}
      </label>

      {value && (
        <img
          src={value}
          alt="Prévia da foto escolhida"
          className="h-40 w-full rounded-xl border border-gray-2 object-cover"
        />
      )}

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/*"
        aria-describedby={help ? helpId : undefined}
        onChange={handleFileChange}
        className="text-small file:mr-3 file:cursor-pointer file:rounded-full file:border file:border-blue-1 file:bg-white file:px-4 file:py-2 file:text-button file:text-blue-1 file:transition hover:file:bg-background"
      />

      {value && (
        <button
          type="button"
          onClick={handleRemove}
          className="inline-flex cursor-pointer items-center gap-2 self-start rounded-full px-3 py-1 text-small font-bold text-pink-0 transition hover:bg-pink-4"
        >
          <TrashIcon size={18} aria-hidden="true" />
          Remover foto
        </button>
      )}

      {help && (
        <p id={helpId} className="text-small text-blue-4">
          {help}
        </p>
      )}
    </div>
  )
}
