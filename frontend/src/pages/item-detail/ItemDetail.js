import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { fetchItemById } from '../../services/items';
import { formatPrice } from '../../utils/price';
import './ItemDetail.css';

function ItemDetail() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError(null);

    fetchItemById(id)
      .then((data) => {
        if (active) {
          setItem(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setError('Could not load item details.');
          setLoading(false);
          navigate('/', { replace: true });
        }
      });

    return () => {
      active = false;
    };
  }, [id, navigate]);

  if (loading) return <p className="detail-status-message">Loading item details...</p>;
  if (error || !item) {
    return <p className="detail-error-message" role="alert">{error || 'Item not found.'}</p>;
  }

  return (
    <main className="detail-page">
      <Link to="/" className="detail-back">← Back to items</Link>

      <header className="detail-header">
        <h1 className="detail-title">{item.name}</h1>
        <span className="detail-category">{item.category}</span>
      </header>

      <article className="detail-card">
        <p className="detail-field">
          <strong>Price</strong>
          <span className="detail-price">{formatPrice(item.price)}</span>
        </p>
      </article>
    </main>
  );
}

export default ItemDetail;
