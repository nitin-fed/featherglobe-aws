import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { createUser } from '../features/users/usersSlice'

// Limits mirror server/schemas/user.py and the users table in server/db.py.
const LIMITS = {
  nameMax: 50,
  emailMax: 100, // VARCHAR(100) in the DB
  passwordMin: 8,
  passwordMax: 128,
  ageMin: 0,
  ageMax: 150,
}

// Simple format check; the server (EmailStr) is the final authority.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const EMPTY_FORM = {
  first_name: '',
  last_name: '',
  email: '',
  password: '',
  confirm_password: '',
  age: '',
  is_active: true,
  role: 'User',
}

// Keep in sync with UserRole in server/schemas/user.py.
const ROLE_OPTIONS = ['Admin', 'Manager', 'Developer', 'Guest', 'User'].map((r) => ({ value: r, label: r }))

function validate(form, existingUsers) {
  const errors = {}
  const name = form.first_name.trim()
  const surname = form.last_name.trim()
  const email = form.email.trim()

  if (!name) errors.first_name = 'First name is required'
  else if (name.length > LIMITS.nameMax) errors.first_name = `Max ${LIMITS.nameMax} characters`

  if (!surname) errors.last_name = 'Last name is required'
  else if (surname.length > LIMITS.nameMax) errors.last_name = `Max ${LIMITS.nameMax} characters`

  if (!email) errors.email = 'Email is required'
  else if (email.length > LIMITS.emailMax) errors.email = `Max ${LIMITS.emailMax} characters`
  else if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address'
  else if (existingUsers.some((u) => u.email.toLowerCase() === email.toLowerCase()))
    errors.email = 'A user with this email already exists'

  if (form.password.length < LIMITS.passwordMin)
    errors.password = `At least ${LIMITS.passwordMin} characters`
  else if (form.password.length > LIMITS.passwordMax)
    errors.password = `Max ${LIMITS.passwordMax} characters`

  if (form.confirm_password !== form.password) errors.confirm_password = 'Passwords do not match'

  if (form.age !== '') {
    const age = Number(form.age)
    if (!Number.isInteger(age) || age < LIMITS.ageMin || age > LIMITS.ageMax)
      errors.age = `Whole number between ${LIMITS.ageMin} and ${LIMITS.ageMax}`
  }

  return errors
}

function CreateUserForm() {
  const dispatch = useDispatch()
  const existingUsers = useSelector((state) => state.users.items)
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState(null)
  const [successMessage, setSuccessMessage] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => {
    const { name, type, checked, value } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
    setSuccessMessage(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setServerError(null)
    setSuccessMessage(null)

    const found = validate(form, existingUsers)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    const payload = {
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      email: form.email.trim(),
      password: form.password,
      age: form.age === '' ? null : Number(form.age),
      is_active: form.is_active,
      role: form.role,
    }

    setSubmitting(true)
    try {
      const created = await dispatch(createUser(payload)).unwrap()
      setSuccessMessage(`User ${created.first_name} ${created.last_name} created (ID ${created.id})`)
      setForm(EMPTY_FORM)
    } catch (err) {
      setServerError(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="create-user">
      <h2>Create user</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <Field label="First name" name="first_name" value={form.first_name} onChange={handleChange} error={errors.first_name} maxLength={LIMITS.nameMax} required />
          <Field label="Last name" name="last_name" value={form.last_name} onChange={handleChange} error={errors.last_name} maxLength={LIMITS.nameMax} required />
          <Field label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} maxLength={LIMITS.emailMax} required />
          <Field label="Age" name="age" type="number" value={form.age} onChange={handleChange} error={errors.age} min={LIMITS.ageMin} max={LIMITS.ageMax} placeholder="Optional" />
          <Field label="Password" name="password" type="password" value={form.password} onChange={handleChange} error={errors.password} minLength={LIMITS.passwordMin} maxLength={LIMITS.passwordMax} required autoComplete="new-password" />
          <Field label="Confirm password" name="confirm_password" type="password" value={form.confirm_password} onChange={handleChange} error={errors.confirm_password} required autoComplete="new-password" />
          <Field label="Role" name="role" options={ROLE_OPTIONS} value={form.role} onChange={handleChange} error={errors.role} />
        </div>

        <label className="checkbox">
          <input type="checkbox" name="is_active" checked={form.is_active} onChange={handleChange} />
          Active
        </label>

        {serverError && <p className="error">Error: {serverError}</p>}
        {successMessage && <p className="success">{successMessage}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Creating...' : 'Create user'}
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
