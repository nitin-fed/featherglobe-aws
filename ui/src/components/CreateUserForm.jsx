import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { createUser } from '../features/users/usersSlice'
import { CARD_INPUT_MAX_LENGTH, formatCardInput } from '../utils/cardNumber'

// Limits mirror EmployeeCreate in server/server.py.
const LIMITS = {
  nameMax: 100,
  emailMax: 100,
  ageMin: 0,
  ageMax: 150,
  cardMax: 32,
}

// Same pattern as EMAIL_PATTERN in server/server.py.
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

const EMPTY_FORM = {
  name: '',
  email: '',
  age: '',
  date_of_joining: '',
  credit_card_number: '',
}

function validate(form, existingEmployees) {
  const errors = {}
  const name = form.name.trim()
  const email = form.email.trim()

  if (!name) errors.name = 'Name is required'
  else if (name.length > LIMITS.nameMax) errors.name = `Max ${LIMITS.nameMax} characters`

  if (!email) errors.email = 'Email is required'
  else if (email.length > LIMITS.emailMax) errors.email = `Max ${LIMITS.emailMax} characters`
  else if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address'
  else if (existingEmployees.some((u) => u.email.toLowerCase() === email.toLowerCase()))
    errors.email = 'An employee with this email already exists'

  if (form.age !== '') {
    const age = Number(form.age)
    if (!Number.isInteger(age) || age < LIMITS.ageMin || age > LIMITS.ageMax)
      errors.age = `Whole number between ${LIMITS.ageMin} and ${LIMITS.ageMax}`
  }

  if (form.date_of_joining && !DATE_RE.test(form.date_of_joining))
    errors.date_of_joining = 'Use YYYY-MM-DD'

  if (form.credit_card_number.length > LIMITS.cardMax)
    errors.credit_card_number = `Max ${LIMITS.cardMax} characters`

  return errors
}

function CreateUserForm() {
  const dispatch = useDispatch()
  const existingEmployees = useSelector((state) => state.users.items)
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState(null)
  const [successMessage, setSuccessMessage] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    const next = name === 'credit_card_number' ? formatCardInput(value) : value
    setForm((prev) => ({ ...prev, [name]: next }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
    setSuccessMessage(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError(null)
    setSuccessMessage(null)

    const found = validate(form, existingEmployees)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      age: form.age === '' ? null : Number(form.age),
      // Blank date lets the server default to today.
      date_of_joining: form.date_of_joining || null,
      credit_card_number: form.credit_card_number.trim() || null,
    }

    setSubmitting(true)
    try {
      const created = await dispatch(createUser(payload)).unwrap()
      setSuccessMessage(`Employee ${created.name} created (ID ${created.id})`)
      setForm(EMPTY_FORM)
    } catch (err) {
      setServerError(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="create-user">
      <h2>Create employee</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <Field label="Name" name="name" value={form.name} onChange={handleChange} error={errors.name} maxLength={LIMITS.nameMax} required />
          <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} maxLength={LIMITS.emailMax} required />
          <Field label="Age" name="age" type="number" value={form.age} onChange={handleChange} error={errors.age} min={LIMITS.ageMin} max={LIMITS.ageMax} placeholder="Optional" />
          <Field label="Date of joining" name="date_of_joining" type="date" value={form.date_of_joining} onChange={handleChange} error={errors.date_of_joining} placeholder="Defaults to today" />
          <Field label="Credit card number" name="credit_card_number" value={form.credit_card_number} onChange={handleChange} error={errors.credit_card_number} maxLength={CARD_INPUT_MAX_LENGTH} inputMode="numeric" placeholder="xxxx-xxxx-xxxx-xxxx" />
        </div>

        {serverError && <p className="error">Error: {serverError}</p>}
        {successMessage && <p className="success">{successMessage}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Creating...' : 'Create employee'}
        </button>
      </form>
    </section>
  )
}

function Field({ label, name, error, options, ...inputProps }) {
  return (
    <div className="field">
      <label htmlFor={name}>
        {label}
        {inputProps.required && <span aria-hidden="true"> *</span>}
      </label>
      {options ? (
        <select id={name} name={name} {...inputProps}>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : (
        <input id={name} name={name} {...inputProps} />
      )}
      {error && <small className="error">{error}</small>}
    </div>
  )
}

export default CreateUserForm
