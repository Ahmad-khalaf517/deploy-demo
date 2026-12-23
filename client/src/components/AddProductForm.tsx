// Form state lives in react-hook-form: no useState per field.
import { useForm, type SubmitHandler } from 'react-hook-form'
import { ApiError } from '../api'
import { useCreateProduct } from '../queries'
import type { NewProduct } from '../types'

const FIELDS = ['name', 'price', 'category', 'stock'] as const

export default function AddProductForm() {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<NewProduct>({ defaultValues: { name: '', category: 'home', stock: 0 } })
  const createProduct = useCreateProduct()

  const onSubmit: SubmitHandler<NewProduct> = async (values) => {
    try {
      await createProduct.mutateAsync(values)
      reset()
    } catch (err) {
      // Show the API's validation messages next to their fields.
      const fieldErrors = err instanceof ApiError ? err.fieldErrors : {}
      const known = FIELDS.filter((field) => fieldErrors[field])
      known.forEach((field) => setError(field, { message: fieldErrors[field] }))
      if (!known.length) {
        setError('root', { message: err instanceof Error ? err.message : String(err) })
      }
    }
  }

  // These rules mirror the server. The server still validates: never trust the client.
  return (
    <form className="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <input
        placeholder="Name"
        aria-label="Name"
        {...register('name', {
          validate: (v) => v.trim() !== '' || 'name is required',
          maxLength: { value: 60, message: 'name must be 60 characters or fewer' },
        })}
      />
      <input
        placeholder="Price"
        aria-label="Price"
        type="number"
        step="0.01"
        {...register('price', {
          valueAsNumber: true,
          required: 'price is required',
          min: { value: 0, message: 'price must be 0 or more' },
        })}
      />
      <select aria-label="Category" {...register('category')}>
        <option value="stationery">stationery</option>
        <option value="home">home</option>
        <option value="audio">audio</option>
      </select>
      <input
        placeholder="Stock"
        aria-label="Stock"
        type="number"
        {...register('stock', {
          valueAsNumber: true,
          required: 'stock is required',
          min: { value: 0, message: 'stock must be 0 or more' },
          validate: (v) => Number.isInteger(v) || 'stock must be a whole number',
        })}
      />
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Adding…' : 'Add'}
      </button>
      {[...FIELDS.map((field) => errors[field]), errors.root].map(
        (error) => error && <p className="error" key={error.message}>{error.message}</p>,
      )}
    </form>
  )
}
