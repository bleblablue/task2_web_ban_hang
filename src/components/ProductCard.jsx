import { Link } from 'react-router-dom'
import { Heart, ShoppingBag, Star } from 'lucide-react'
import { useStore } from '../context/StoreContext'

export function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)
}

export default function ProductCard({ product }) {
  const { addToCart } = useStore()
  const add = () => {
    const result = addToCart(product.id, 1)
    if (!result.ok) window.alert(result.message)
    else window.alert('Đã thêm sản phẩm vào giỏ hàng!')
  }
  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="product-image-wrap">
        <img src={product.image} alt={product.name} loading="lazy" />
        {product.stock < 5 && product.stock > 0 && <span className="product-tag">Sắp hết</span>}
        {product.stock === 0 && <span className="product-tag muted-tag">Hết hàng</span>}
        <button className="favorite-button" aria-label="Yêu thích" onClick={(e) => { e.preventDefault(); window.alert('Tính năng yêu thích sẽ được bổ sung sau.') }}><Heart size={17} /></button>
      </Link>
      <div className="product-info">
        <span className="product-category">{product.category}</span>
        <Link to={`/products/${product.id}`} className="product-name">{product.name}</Link>
        <div className="product-price-row"><strong>{formatPrice(product.price)}</strong><span><Star size={12} fill="currentColor" /> 4.9</span></div>
        <div className="product-bottom"><small>Đã bán {product.sold}</small><button className="quick-add" onClick={add} disabled={product.stock === 0} aria-label="Thêm vào giỏ"><ShoppingBag size={16} /></button></div>
      </div>
    </article>
  )
}
