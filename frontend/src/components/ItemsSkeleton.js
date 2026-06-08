function ItemsSkeleton({ count = 5 }) {
  return (
    <div className="items-card items-card--loading" aria-hidden="true">
      <div className="items-list-header">
        <span>Name</span>
        <span>Category</span>
        <span>Price</span>
        <span />
      </div>
      <div className="skeleton-container">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="skeleton-row" />
        ))}
      </div>
    </div>
  );
}

export default ItemsSkeleton;
