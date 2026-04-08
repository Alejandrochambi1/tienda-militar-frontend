import React from 'react';
import './Card.css';

const Card = ({
  image,
  title,
  marca,
  talla,
  color,
  price,
  stock,
  stockCritico = 5,
  actions,
  isPublic = false,
  onClick,
  badge,
  description
}) => {
  const isCritical = stock !== undefined && stock <= stockCritico;
  const isOutOfStock = stock !== undefined && stock === 0;

  return (
    <div className={`tm-card ${onClick ? 'tm-card-clickable' : ''}`} onClick={onClick}>
      {badge && <span className="tm-card-badge">{badge}</span>}
      {image && <img src={image} alt={title} className="tm-card-image" loading="lazy" />}
      <div className="tm-card-content">
        <h3 className="tm-card-title">{title}</h3>
        {description && <p className="tm-card-description">{description}</p>}
        <div className="tm-card-details">
          {marca && <span className="tm-card-detail">🏷️ {marca}</span>}
          {talla && <span className="tm-card-detail">📏 {talla}</span>}
          {color && <span className="tm-card-detail">🎨 {color}</span>}
        </div>
        
        {!isPublic && stock !== undefined && (
          <div className={`tm-card-status ${isOutOfStock ? 'status-out' : isCritical ? 'status-critical' : 'status-ok'}`}>
            {isOutOfStock ? 'AGOTADO' : `Stock: ${stock} unidades ${isCritical ? '(Crítico)' : ''}`}
          </div>
        )}

        {price !== undefined && (
          <div className="tm-card-price">
            <span className="tm-card-price-amount">{price.toLocaleString()} Bs.</span>
          </div>
        )}

        {actions && (
          <div className="tm-card-actions" onClick={(e) => e.stopPropagation()}>
            {actions}
          </div>
        )}
      </div>
    </div>
  );
};

export default Card;