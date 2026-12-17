import { useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useState, type ReactNode } from 'react'
import { submitGetInvolved } from '@/api/getInvolved'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

/** Profession choices (review, 16 Dec 2026). "Other" opens a second list. */
export const PROFESSIONS = [
  'Doctor',
  'Clinical Officer / Medical Assistant',
  'Dentist / Oral Health Professional',
  'Nurse / Midwife',
  'Pharmacist / Pharmacy Professional',
  'Homeopathy',
  'Physiotherapist / Rehabilitation Therapist',
  'Allied Health Professional',
  'Mental Health Professional',
  'Lab / Diagnostic Technologist',
  'Public / Community Health Worker',
  'Healthcare Student / Intern',
  'Other Healthcare Professional',
] as const
const OTHER_PROFESSION = 'Other Healthcare Professional'
export const OTHER_PROFESSIONS = [
  'Optometrist',
  'Nutritionist / Dietitian',
  'Radiographer / Imaging',
  'Paramedic / Emergency Medical Technician',
  'Occupational / Speech Therapist',
  'Healthcare Chaplain',
  'Healthcare Administrator / Manager',
  'Other (please specify)',
] as const
const SPECIFY = 'Other (please specify)'
const INTERESTS = ['Participate in training', 'Volunteer', 'Mentor / facilitator', 'Prayer partner', 'Partner as a church or organization', 'Other'] as const
const PROGRAMS = [
  ['kingdom-of-god', 'Discover the Kingdom of God'],
  ['missional-training', 'Missional Healthcare Courses'],
  ['care-for-the-caregiver', 'Care for the Caregiver'],
  ['missional-church-healthcare', 'The Church and Missional Healthcare'],
] as const

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Valid email required'),
  phone: z.string().optional(),
  country: z.string().min(2, 'Country is required'),
  profession: z.string().min(1, 'Select your profession'),
  professionOther: z.string().optional(),
  professionDetail: z.string().optional(),
  organization: z.string().optional(),
  role: z.string().optional(),
  programInterest: z.string().optional(),
  preferredContact: z.enum(['email', 'whatsapp', 'both']),
  pathway: z.enum(['pray', 'register', 'participate', 'partner']),
  message: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.preferredContact !== 'email' && !data.phone?.trim()) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Enter a WhatsApp number for WhatsApp replies', path: ['phone'] })
  }
  if (data.profession === OTHER_PROFESSION && !data.professionOther) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Select the profession that fits best', path: ['professionOther'] })
  }
  if (data.profession === OTHER_PROFESSION && data.professionOther === SPECIFY && !data.professionDetail?.trim()) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Tell us your profession', path: ['professionDetail'] })
  }
  if (data.pathway !== 'pray' && !data.role) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Select an area of interest', path: ['role'] })
  }
  if (data.pathway === 'register' && !data.programInterest) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Select the program you want to register for', path: ['programInterest'] })
  }
})

type FormData = z.infer<typeof schema>

/** The profession as one line, e.g. "Other Healthcare Professional: Optometrist". */
function professionText(data: FormData) {
  if (data.profession !== OTHER_PROFESSION) return data.profession
  const detail = data.professionOther === SPECIFY ? data.professionDetail?.trim() : data.professionOther
  return detail ? `${OTHER_PROFESSION}: ${detail}` : OTHER_PROFESSION
}

function Field({ n, id, label, required, error, wide, children }: { n: number; id: string; label: string; required?: boolean; error?: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={wide ? 'gi-field gi-wide' : 'gi-field'}>
      <label htmlFor={id} className="gi-label">
        <span className="gi-number" aria-hidden="true">{n}</span>
        <span>{label}{required ? <span className="text-red-500"> *</span> : <span className="gi-optional"> (optional)</span>}</span>
      </label>
      {children}
      {error ? <p className="mt-1 text-sm text-red-600" role="alert">{error}</p> : null}
    </div>
  )
}

/**
 * Get Involved form (review, 16 Dec 2026): numbered fields in the order the client set —
 * Name, Email, WhatsApp Number, Country, Profession (a list), Organization / Church,
 * Area of Interest (was "Role"), Program and Preferred Means of Communication. The Course
 * field is gone; students choose "Healthcare Student / Intern" as their profession.
 */
export function GetInvolvedForm({ defaultPathway, submitLabel = 'Join the Movement' }: { defaultPathway?: FormData['pathway']; submitLabel?: string }) {
  const [params] = useSearchParams()
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null)
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { pathway: defaultPathway ?? (params.get('program') ? 'register' : 'participate'), preferredContact: 'email', profession: '', programInterest: params.get('program') || '' },
  })
  const pathway = watch('pathway')
  const profession = watch('profession')
  const professionOther = watch('professionOther')

  const onSubmit = async (data: FormData) => {
    setStatus(null)
    const { professionOther: _other, professionDetail: _detail, ...rest } = data
    const result = await submitGetInvolved({ ...rest, profession: professionText(data) })
    setStatus({ ok: result.success, text: result.message })
    if (result.success) reset({ pathway: data.pathway, preferredContact: 'email', profession: '' })
  }

  const fieldClass = (hasError: boolean) =>
    cn(
      'w-full rounded-md border bg-white px-4 py-3 text-ink focus:outline-none focus:ring-2 focus:ring-gold',
      hasError ? 'border-red-400' : 'border-mist-dark',
    )

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="gi-form" noValidate>
      <div className="gi-pathway-field">
        <label htmlFor="gi-pathway" className="gi-pathway-label">I would like to</label>
        <select id="gi-pathway" {...register('pathway')} className={fieldClass(!!errors.pathway)}>
          <option value="participate">Volunteer or get involved</option>
          <option value="register">Register for a program</option>
          <option value="pray">Pray with our global community</option>
          <option value="partner">Partner as a church or organization</option>
        </select>
      </div>

      <fieldset className="gi-group">
      <legend className="gi-legend">About you</legend>
      <div className="gi-grid">
        <Field n={1} id="gi-name" label="Name" required error={errors.name?.message}>
          <input id="gi-name" autoComplete="name" className={fieldClass(!!errors.name)} {...register('name')} />
        </Field>
        <Field n={2} id="gi-email" label="Email" required error={errors.email?.message}>
          <input id="gi-email" type="email" autoComplete="email" className={fieldClass(!!errors.email)} {...register('email')} />
        </Field>
        <Field n={3} id="gi-phone" label="WhatsApp Number" error={errors.phone?.message}>
          <input id="gi-phone" type="tel" autoComplete="tel" placeholder="With country code, e.g. +254…" className={fieldClass(!!errors.phone)} {...register('phone')} />
        </Field>
        <Field n={4} id="gi-country" label="Country" required error={errors.country?.message}>
          <input id="gi-country" autoComplete="country-name" className={fieldClass(!!errors.country)} {...register('country')} />
        </Field>
      </div>
      </fieldset>

      <fieldset className="gi-group">
      <legend className="gi-legend">Your work</legend>
      <div className="gi-grid">
      <Field wide n={5} id="gi-profession" label="Profession" required error={errors.profession?.message}>
        <select id="gi-profession" className={fieldClass(!!errors.profession)} {...register('profession')}>
          <option value="">Select your profession</option>
          {PROFESSIONS.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </Field>
      {profession === OTHER_PROFESSION ? (
        <div className="gi-sub gi-wide grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="gi-profession-other" className="mb-1 block text-sm font-medium text-ink">Which profession? <span className="text-red-500">*</span></label>
            <select id="gi-profession-other" className={fieldClass(!!errors.professionOther)} {...register('professionOther')}>
              <option value="">Select one</option>
              {OTHER_PROFESSIONS.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            {errors.professionOther && <p className="mt-1 text-sm text-red-600" role="alert">{errors.professionOther.message}</p>}
          </div>
          {professionOther === SPECIFY ? (
            <div>
              <label htmlFor="gi-profession-detail" className="mb-1 block text-sm font-medium text-ink">Your profession <span className="text-red-500">*</span></label>
              <input id="gi-profession-detail" className={fieldClass(!!errors.professionDetail)} {...register('professionDetail')} />
              {errors.professionDetail && <p className="mt-1 text-sm text-red-600" role="alert">{errors.professionDetail.message}</p>}
            </div>
          ) : null}
        </div>
      ) : null}
        <Field wide n={6} id="gi-organization" label="Organization / Church">
          <input id="gi-organization" autoComplete="organization" className={fieldClass(false)} {...register('organization')} />
        </Field>
      </div>
      </fieldset>

      <fieldset className="gi-group">
      <legend className="gi-legend">How you would like to be involved</legend>
      <div className="gi-grid">
        <Field n={7} id="gi-interest" label="Area of Interest" required={pathway !== 'pray'} error={errors.role?.message}>
          <select id="gi-interest" className={fieldClass(!!errors.role)} {...register('role')}>
            <option value="">Select an area</option>
            {INTERESTS.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </Field>
        <Field n={8} id="gi-program" label="Program" required={pathway === 'register'} error={errors.programInterest?.message}>
          <select id="gi-program" className={fieldClass(!!errors.programInterest)} {...register('programInterest')}>
            <option value="">Select a program</option>
            {PROGRAMS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </Field>
        <Field wide n={9} id="gi-contact" label="Preferred Means of Communication" required>
          <select id="gi-contact" className={fieldClass(false)} {...register('preferredContact')}>
            <option value="email">Email</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="both">Both</option>
          </select>
        </Field>
      </div>
      </fieldset>

      <div className="gi-field">
        <label htmlFor="gi-message" className="mb-1 block text-sm font-medium text-ink">Anything else you would like to tell us? <span className="gi-optional">(optional)</span></label>
        <textarea id="gi-message" rows={3} className={fieldClass(false)} {...register('message')} />
      </div>

      {status && (
        <p className={`rounded-md p-3 text-sm ${status.ok ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`} role="status">
          {status.text}
        </p>
      )}

      <Button type="submit" size="lg" disabled={isSubmitting} className="gi-submit">
        {isSubmitting ? 'Submitting…' : submitLabel}
      </Button>
    </form>
  )
}
