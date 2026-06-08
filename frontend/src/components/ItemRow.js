import React from 'react';
import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/price';

const ItemRow = React.memo(({ item }) => {
  if (!item) return null;

  return (
    <div className="item-row">
      <Link to={`/items/${item.id}`} className="item-link">
        <span className="item-name">{item.name}</span>
        <span className="item-category">{item.category || '—'}</span>
        <span className="item-price">{formatPrice(item.price)}</span>
        <span className="item-chevron" aria-hidden="true">›</span>
      </Link>
    </div>
  );
});

ItemRow.displayName = 'ItemRow';

export default ItemRow;
