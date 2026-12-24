import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, BadgeCheck, ChevronRight, Headphones, Home as HomeIcon, PackageCheck, Search, ShieldCheck, ShoppingBag, Sparkles, Truck, Wallet, Minus, Plus } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { EmptyState, PageTitle } from '../components/Layout'
import ProductCard, { formatPrice } from '../components/ProductCard'

const categories = [
  { name: 'Tiêu dùng', icon: '◈', text: 'Thiết yếu mỗi ngày', tone: 'lavender' },
  { name: 'Thời trang', icon: '✦', text: 'Phong cách mỗi ngày', tone: 'peach' },
  { name: 'Mỹ phẩm', icon: '✧', text: 'Chăm sóc và làm đẹp', tone: 'mint' },
  { name: 'Điện tử', icon: '▣', text: 'Thiết bị và phụ kiện', tone: 'blue' },
  { name: 'Xe cộ', icon: '◉', text: 'Đồ dùng cho hành trình', tone: 'lavender' },
]

export function HomePage() {
  const { products } = useStore()
  const featured = products.filter((product) => product.status === 'active' && product.stock > 0).slice(0, 4)
  const [keyword, setKeyword] = useState('')
  const navigate = useNavigate()
  return <>
    <section className="hero-section"><div className="container hero-grid">
      <div className="hero-copy"><span className="hero-kicker"><Sparkles size={15} /> GÓC NHỎ MUA SẮM, NIỀM VUI TO</span><h1>Tìm món bạn thích.<br /><em>Trao điều bạn yêu.</em></h1><p>Khám phá những sản phẩm thú vị từ các cửa hàng độc lập. Mua sắm đơn giản, bắt đầu kinh doanh cũng thật dễ dàng.</p>
        <form className="hero-search" onSubmit={(e) => { e.preventDefault(); navigate(`/products?q=${encodeURIComponent(keyword)}`) }}><Search size={19} /><input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="Hôm nay bạn tìm gì?" /><button>Tìm ngay <ArrowRight size={16} /></button></form>
        <div className="hero-trust"><span><BadgeCheck size={15} /> Cửa hàng đa dạng</span><span><PackageCheck size={15} /> Theo dõi đơn hàng</span></div>
      </div>
      <div className="hero-art"><div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" /><div className="hero-product-card card-one"><span>NEW ARRIVAL</span><div className="hero-product-emoji">👜</div><strong>Everyday tote</strong><small>Phong cách tối giản</small></div><div className="hero-product-card card-two"><div className="hero-product-emoji">☕</div><strong>Little moments</strong><small>Những điều dễ thương</small></div><div className="hero-sticker">made with<br /><b>♡</b></div><div className="hero-sparkle sparkle-a">✳</div><div className="hero-sparkle sparkle-b">✦</div></div>
    </div></section>
    <section className="container service-strip"><div><span className="service-icon"><Truck size={21} /></span><span><strong>Mua sắm thuận tiện</strong><small>Đặt hàng chỉ với vài bước</small></span></div><div><span className="service-icon"><ShieldCheck size={21} /></span><span><strong>Trải nghiệm an tâm</strong><small>Thông tin đơn hàng rõ ràng</small></span></div><div><span className="service-icon"><Wallet size={21} /></span><span><strong>Thanh toán giả lập</strong><small>Không phát sinh giao dịch thật</small></span></div><div><span className="service-icon"><Headphones size={21} /></span><span><strong>Hỗ trợ dễ dàng</strong><small>Quản lý tài khoản tập trung</small></span></div></section>
    <section className="container section-block"><div className="section-heading"><div><span className="eyebrow">BẮT ĐẦU TỪ ĐÂU?</span><h2>Khám phá theo danh mục</h2><p>Một chút cảm hứng cho mỗi góc nhỏ trong cuộc sống.</p></div><Link to="/products" className="text-link">Tất cả danh mục <ArrowUpRight size={16} /></Link></div><div className="category-grid">{categories.map((category) => <Link key={category.name} to={`/products?category=${encodeURIComponent(category.name)}`} className={`category-tile ${category.tone}`}><span className="category-symbol">{category.icon}</span><span><strong>{category.name}</strong><small>{category.text}</small></span><ArrowUpRight size={18} /></Link>)}</div></section>
    <section className="featured-section"><div className="container section-block"><div className="section-heading"><div><span className="eyebrow">ĐƯỢC YÊU THÍCH</span><h2>Gợi ý dành cho bạn</h2><p>Những sản phẩm đang chờ bạn khám phá.</p></div><Link to="/products" className="text-link">Xem tất cả <ArrowUpRight size={16} /></Link></div>{featured.length ? <div className="product-grid">{featured.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <EmptyState title="Chưa có sản phẩm" description="Các sản phẩm mới sẽ xuất hiện tại đây." />}</div></section>
    <section className="container seller-banner"><div className="seller-banner-copy"><span className="eyebrow">DÀNH CHO NGƯỜI BÁN</span><h2>Ý tưởng của bạn<br />xứng đáng được nhìn thấy.</h2><p>Mở gian hàng riêng, đăng sản phẩm và quản lý đơn hàng ngay trên Chợ Mây.</p><Link to="/profile" className="button button-light">Bắt đầu bán hàng <ArrowRight size={16} /></Link></div><div className="seller-banner-visual"><div className="seller-circle">🛍️</div><span className="seller-note note-one">Your little shop</span><span className="seller-note note-two">Create · Share · Grow</span><span className="seller-star">✳</span></div></section>
  </>
}

export function ProductsPage() {
  const { products } = useStore()
  const [params, setParams] = useSearchParams()
  const [sort, setSort] = useState('featured')
  const query = params.get('q') ?? ''
  const category = params.get('category') ?? ''
  const [input, setInput] = useState(query)
  const filtered = useMemo(() => {
    let rows = products.filter((p) => p.status === 'active' && p.stock > 0)
    if (query) rows = rows.filter((p) => `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(query.toLowerCase()))
    if (category) rows = rows.filter((p) => p.category === category)
    if (sort === 'price-asc') rows.sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') rows.sort((a, b) => b.price - a.price)
    if (sort === 'sold') rows.sort((a, b) => b.sold - a.sold)
    return rows
  }, [products, query, category, sort])
  return <div className="container page-container"><PageTitle eyebrow="CỬA HÀNG CHỢ MÂY" title={category || 'Khám phá sản phẩm'} description="Chọn món đồ phù hợp với bạn từ những gian hàng trên Chợ Mây." />
    <div className="catalog-toolbar"><form className="catalog-search" onSubmit={(e) => { e.preventDefault(); setParams(input ? { q: input } : {}) }}><Search size={17} /><input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Tìm trong cửa hàng..." /><button>Tìm</button></form><div className="catalog-sort"><span>{filtered.length} sản phẩm</span><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="featured">Nổi bật</option><option value="sold">Bán chạy</option><option value="price-asc">Giá thấp đến cao</option><option value="price-desc">Giá cao đến thấp</option></select></div></div>
    <div className="catalog-layout"><aside className="filter-panel"><strong>Danh mục</strong><button className={!category ? 'filter-choice selected' : 'filter-choice'} onClick={() => setParams(query ? { q: query } : {})}>Tất cả sản phẩm</button>{categories.map((cat) => <button key={cat.name} className={category === cat.name ? 'filter-choice selected' : 'filter-choice'} onClick={() => setParams({ ...(query ? { q: query } : {}), category: cat.name })}>{cat.name}<ChevronRight size={14} /></button>)}<div className="filter-note"><Sparkles size={17} /><p>Mẹo nhỏ: thử tìm kiếm bằng tên sản phẩm hoặc danh mục.</p></div></aside>
      <div className="catalog-results">{filtered.length ? <div className="product-grid">{filtered.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <EmptyState icon={Search} title="Không tìm thấy sản phẩm phù hợp" description="Thử một từ khóa khác hoặc bỏ bộ lọc danh mục nhé." action={<button className="button button-secondary" onClick={() => { setInput(''); setParams({}) }}>Xóa bộ lọc</button>} />}</div></div>
  </div>
}

export function ProductDetailPage() {
  const { id } = useParams()
  const { products, users, addToCart } = useStore()
  const product = products.find((item) => item.id === id && item.status === 'active')
  const seller = product ? users.find((user) => user.id === product.sellerId) : null
  const [quantity, setQuantity] = useState(1)
  const navigate = useNavigate()
  if (!product) return <div className="container page-container"><EmptyState title="Không tìm thấy sản phẩm" description="Sản phẩm có thể đã bị ẩn hoặc không còn tồn tại." action={<Link className="button button-primary" to="/products">Quay lại cửa hàng</Link>} /></div>
  const add = () => { const result = addToCart(product.id, quantity); if (!result.ok) window.alert(result.message); else { window.alert('Đã thêm vào giỏ hàng.'); navigate('/cart') } }
  return <div className="container page-container"><div className="breadcrumbs"><Link to="/">Trang chủ</Link><ChevronRight size={14} /><Link to="/products">Sản phẩm</Link><ChevronRight size={14} /><span>{product.name}</span></div><div className="detail-layout"><div className="detail-image"><img src={product.image} alt={product.name} /></div><div className="detail-content"><span className="eyebrow">{product.category.toUpperCase()}</span><h1>{product.name}</h1><div className="detail-rating">★ 4.9 <span>·</span> Đã bán {product.sold} <span>·</span> Còn {product.stock} sản phẩm</div><div className="detail-price">{formatPrice(product.price)}</div><p className="detail-description">{product.description}</p><div className="detail-shop"><span className="avatar">{seller?.name?.slice(0, 1) ?? 'C'}</span><span><strong>{seller?.shop?.name ?? 'Cửa hàng Chợ Mây'}</strong><small>Người bán trên Chợ Mây</small></span><BadgeCheck size={17} /></div><div className="detail-buy-row"><span>Số lượng</span><div className="quantity-control"><button onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={14} /></button><b>{quantity}</b><button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}><Plus size={14} /></button></div><small>{product.stock} sản phẩm có sẵn</small></div><div className="detail-actions"><button className="button button-secondary" onClick={add} disabled={product.stock < 1}><ShoppingBag size={17} /> Thêm vào giỏ</button><button className="button button-primary" onClick={() => { const result = addToCart(product.id, quantity); if (!result.ok) window.alert(result.message); else navigate('/cart') }} disabled={product.stock < 1}>Mua ngay <ArrowRight size={17} /></button></div><div className="detail-safe"><ShieldCheck size={16} /> Đơn hàng trong phiên bản demo, chưa phát sinh thanh toán thật.</div></div></div></div>
}

export function CartPage() {
  const { currentUser, cartItems, cartTotal, setCartQuantity } = useStore()
  if (!currentUser) return <div className="container page-container"><EmptyState icon={ShoppingBag} title="Đăng nhập để xem giỏ hàng" description="Giỏ hàng được lưu riêng theo từng tài khoản." action={<Link to="/login" className="button button-primary">Đăng nhập</Link>} /></div>
  return <div className="container page-container"><PageTitle eyebrow="MUA SẮM CỦA BẠN" title="Giỏ hàng" description="Kiểm tra lại sản phẩm và số lượng trước khi đặt hàng." />{cartItems.length ? <div className="cart-layout"><div className="cart-list"><div className="cart-list-head"><span>Sản phẩm</span><span>Đơn giá</span><span>Số lượng</span><span>Tạm tính</span></div>{cartItems.map(({ product, quantity }) => <div className="cart-row" key={product.id}><div className="cart-product"><img src={product.image} alt={product.name} /><div><Link to={`/products/${product.id}`}><strong>{product.name}</strong></Link><small>{product.category}</small></div></div><strong className="cart-unit-price">{formatPrice(product.price)}</strong><div className="quantity-control"><button onClick={() => setCartQuantity(product.id, quantity - 1)}><Minus size={13} /></button><b>{quantity}</b><button onClick={() => setCartQuantity(product.id, quantity + 1)}><Plus size={13} /></button></div><strong>{formatPrice(product.price * quantity)}</strong></div>)}</div><aside className="summary-card"><h3>Tóm tắt đơn hàng</h3><div><span>Tạm tính</span><strong>{formatPrice(cartTotal)}</strong></div><div><span>Phí vận chuyển</span><span className="free-shipping">Tính sau</span></div><div className="summary-total"><span>Tổng cộng</span><strong>{formatPrice(cartTotal)}</strong></div><Link to="/checkout" className="button button-primary button-full">Tiến hành đặt hàng <ArrowRight size={17} /></Link><Link to="/products" className="continue-shopping">Tiếp tục mua sắm</Link><small className="summary-note">Giá và tồn kho trong bản demo được kiểm tra tại thời điểm tạo đơn ở phía frontend. Backend thật phải tự tính lại.</small></aside></div> : <EmptyState icon={ShoppingBag} title="Giỏ hàng đang trống" description="Hãy tìm vài món đồ thú vị và thêm vào giỏ hàng nhé." action={<Link to="/products" className="button button-primary">Khám phá sản phẩm</Link>} />}</div>
}

export function CheckoutPage() {
  const { currentUser, cartItems, cartTotal, createOrder } = useStore()
  const navigate = useNavigate()
  const [form, setForm] = useState({ receiver: currentUser?.name ?? '', phone: currentUser?.phone ?? '', address: '', note: '' })
  const [error, setError] = useState('')
  if (!currentUser) return <div className="container page-container"><EmptyState title="Bạn chưa đăng nhập" description="Vui lòng đăng nhập trước khi đặt hàng." action={<Link className="button button-primary" to="/login">Đăng nhập</Link>} /></div>
  if (!cartItems.length) return <div className="container page-container"><EmptyState title="Chưa có sản phẩm để đặt" description="Thêm sản phẩm vào giỏ hàng trước nhé." action={<Link className="button button-primary" to="/products">Đi mua sắm</Link>} /></div>
  const update = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  const submit = (e) => {
    e.preventDefault(); setError('')
    if (!form.receiver.trim() || !/^0[0-9]{9}$/.test(form.phone.trim()) || !form.address.trim()) { setError('Vui lòng nhập họ tên, số điện thoại hợp lệ (10 số) và địa chỉ nhận hàng.'); return }
    const result = createOrder(form)
    if (!result.ok) { setError(result.message); return }
    navigate(`/orders?created=${result.order.id}`)
  }
  return <div className="container page-container"><PageTitle eyebrow="BƯỚC CUỐI" title="Xác nhận đặt hàng" description="Đây là đơn hàng giả lập để kiểm tra luồng xử lý của website." /><form className="checkout-layout" onSubmit={submit}><div className="checkout-form-card"><h3>Thông tin nhận hàng</h3><div className="form-grid"><label className="field"><span>Họ và tên người nhận *</span><input name="receiver" value={form.receiver} onChange={update} required /></label><label className="field"><span>Số điện thoại *</span><input name="phone" value={form.phone} onChange={update} required inputMode="numeric" /></label><label className="field field-full"><span>Địa chỉ nhận hàng *</span><input name="address" value={form.address} onChange={update} placeholder="Số nhà, đường, phường/xã, quận/huyện..." required /></label><label className="field field-full"><span>Ghi chú cho người bán</span><textarea name="note" value={form.note} onChange={update} rows="3" placeholder="Không bắt buộc" /></label></div><div className="payment-placeholder"><span className="payment-icon"><Wallet size={19} /></span><span><strong>Thanh toán khi nhận hàng (giả lập)</strong><small>Không kết nối cổng thanh toán và không thu tiền thật.</small></span><BadgeCheck size={18} /></div>{error && <div className="alert alert-error">{error}</div>}</div><aside className="summary-card"><h3>Đơn hàng của bạn</h3>{cartItems.map(({ product, quantity }) => <div className="checkout-item" key={product.id}><img src={product.image} alt={product.name} /><span><strong>{product.name}</strong><small>x{quantity}</small></span><b>{formatPrice(product.price * quantity)}</b></div>)}<div className="summary-total"><span>Tổng thanh toán</span><strong>{formatPrice(cartTotal)}</strong></div><button className="button button-primary button-full" type="submit">Tạo đơn hàng <ArrowRight size={17} /></button><small className="summary-note">Bản backend sau này cần tính lại giá, tồn kho và người đặt từ dữ liệu đáng tin cậy phía server.</small></aside></form></div>
}
