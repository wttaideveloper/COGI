import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useState } from 'react'
import { submitContactForm } from '@/api/contact'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email required'),
  phone: z.string().optional(),
  subject: z.string().optional(),
  message: z.string().min(10, 'Please provide at least 10 characters'),
  type: z.string().optional(),
})

type FormData = z.infer<typeof schema>

export function ContactForm({ defaultType, submitLabel = 'Send Message' }: { defaultType?: string; submitLabel?: string }) {
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { type: defaultType },
  })

  const onSubmit = async (data: FormData) => {
    setStatus(null)
    try {
      const result = await submitContactForm(data)
      setStatus({ type: 'success', message: result.message })
      reset()
    } catch {
      setStatus({ type: 'error', message: 'Something went wrong. Please try again.' })
    }
  }

  const fieldClass = (hasError: boolean) =>
    cn(
      'w-full rounded-md border px-4 py-3 text-ink focus:outline-none focus:ring-2 focus:ring-gold',
      hasError ? 'border-red-400' : 'border-mist-dark',
    )

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="gi-form contact-form" noValidate>
      <div className="gi-grid">
        <div className="gi-field">
          <label htmlFor="contact-name" className="gi-label">
            Name <span className="text-red-500">*</span>
          </label>
          <input id="contact-name" className={fieldClass(!!errors.name)} {...register('name')} />
          {errors.name && <p className="mt-1 text-sm text-red-600" role="alert">{errors.name.message}</p>}
        </div>
        <div className="gi-field">
          <label htmlFor="contact-email" className="gi-label">
            Email <span className="text-red-500">*</span>
          </label>
          <input id="contact-email" type="email" className={fieldClass(!!errors.email)} {...register('email')} />
          {errors.email && <p className="mt-1 text-sm text-red-600" role="alert">{errors.email.message}</p>}
        </div>
      </div>
      <div className="gi-grid">
        <div className="gi-field">
          <label htmlFor="contact-phone" className="gi-label">Phone <span className="gi-optional">(optional)</span></label>
          <input id="contact-phone" type="tel" placeholder="With country code, e.g. +1 208…" className={fieldClass(false)} {...register('phone')} />
        </div>
        <div className="gi-field">
          <label htmlFor="contact-subject" className="gi-label">Subject <span className="gi-optional">(optional)</span></label>
          <input id="contact-subject" className={fieldClass(false)} {...register('subject')} />
        </div>
      </div>
      <div className="gi-field">
        <label htmlFor="contact-message" className="gi-label">
          Message <span className="text-red-500">*</span>
        </label>
        <textarea
          id="contact-message"
          rows={5}
          className={fieldClass(!!errors.message)}
          {...register('message')}
        />
        {errors.message && <p className="mt-1 text-sm text-red-600" role="alert">{errors.message.message}</p>}
      </div>
      {status && (
        <p className={cn('rounded-md p-3 text-sm', status.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800')} role="status">
          {status.message}
        </p>
      )}
      <Button type="submit" size="lg" disabled={isSubmitting} className="gi-submit">
        {isSubmitting ? 'Sending…' : submitLabel}
      </Button>
    </form>
  )
}
