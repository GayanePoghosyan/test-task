import React, { useState } from 'react';
import { createItem } from '../services/items';

const EMPTY_FORM = { name: '', category: '', price: '' };

function validate({ name, category, price }) {
  if (!name.trim() || !category.trim() || price === '') {
    return 'Name, category, and price are required.';
  }

  const numericPrice = Number(price);
  if (Number.isNaN(numericPrice)) {
    return 'Price must be a number.';
  }

  if (numericPrice <= 0) {
    return 'Price must be greater than 0.';
  }

  return null;
}

function AddItemForm({ onCreated }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError(null);
    setSuccess(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationError = validate(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const item = await createItem({
        name: form.name.trim(),
        category: form.category.trim(),
        price: Number(form.price),
      });

      setForm(EMPTY_FORM);
      setSuccess(`"${item.name}" added successfully.`);
      onCreated?.(item);
    } catch (err) {
      setError(err.message || 'Failed to create item.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="add-item-form" aria-label="Add item form">
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <label htmlFor="item-name">Name</label>
          <input
            id="item-name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            disabled={submitting}
            autoComplete="off"
          />
        </div>

        <div className="form-row">
          <label htmlFor="item-category">Category</label>
          <input
            id="item-category"
            name="category"
            type="text"
            value={form.category}
            onChange={handleChange}
            disabled={submitting}
            autoComplete="off"
          />
        </div>

        <div className="form-row">
          <label htmlFor="item-price">Price</label>
          <input
            id="item-price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={handleChange}
            disabled={submitting}
          />
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p className="form-success" role="status">
            {success}
          </p>
        )}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Adding...' : 'Add item'}
        </button>
      </form>
    </section>
  );
}

export default AddItemForm;
