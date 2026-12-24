import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, Box, ClipboardList, Eye, EyeOff, Package, Plus, Search, ShoppingBag, Store, TrendingUp, Users, Wallet, Pencil, Trash2, ShieldCheck, ImagePlus } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { EmptyState, PageTitle, StatusPill } from '../components/Layout'
import { formatPrice } from '../components/ProductCard'

const PRODUCT_CATEGORIES = ['Tiêu dùng', 'Thời trang', 'Mỹ phẩm', 'Điện tử', 'Xe cộ']
const MAX_SOURCE_PNG_BYTES = 8 * 1024 * 1024
const MAX_STORED_PNG_BYTES = 1024 * 1024
const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10]

// Frontend-only defense in depth: check extension/MIME/signature, decode, then
// redraw to a fresh PNG so arbitrary trailing chunks/metadata are not retained.
// The backend must repeat validation and re-encode the uploaded bytes itself.
async function sanitizePngForDemo(file) {
  if (!file) throw new Error('Hãy chọn một ảnh PNG.')
  if (file.type !== 'image/png' || !/\.png$/i.test(file.name)) {
    throw new Error('Chỉ chấp nhận tệp ảnh PNG có đuôi .png.')
  }
  if (file.size <= 0 || file.size > MAX_SOURCE_PNG_BYTES) {
    throw new Error('Ảnh nguồn phải có dung lượng nhỏ hơn hoặc bằng 8 MB.')
  }

  if (file.size < 24) throw new Error('Tệp quá ngắn để là một ảnh PNG hợp lệ.')
  const pngHeader = new DataView(await file.slice(0, 24).arrayBuffer())
  const signature = new Uint8Array(pngHeader.buffer.slice(0, 8))
  if (!PNG_SIGNATURE.every((byte, index) => signature[index] === byte)) {
    throw new Error('Nội dung tệp không có chữ ký PNG hợp lệ.')
  }
  // Read IHDR dimensions before decoding to reduce the risk of huge-image memory use.
  const sourceWidth = pngHeader.getUint32(16, false)
  const sourceHeight = pngHeader.getUint32(20, false)
  if (!sourceWidth || !sourceHeight || sourceWidth > 8000 || sourceHeight > 8000 || sourceWidth * sourceHeight > 20_000_000) {
    throw new Error('Ảnh vượt giới hạn kích thước 8000 × 8000 px hoặc 20 megapixel.')
  }

  let bitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error('Trình duyệt không đọc được ảnh PNG này. Hãy chọn ảnh PNG hợp lệ khác.')
  }

  try {
    const maxEdge = 1200
    const scale = Math.min(1, maxEdge / bitmap.width, maxEdge / bitmap.height)
    const width = Math.max(1, Math.round(bitmap.width * scale))
    const height = Math.max(1, Math.round(bitmap.height * scale))
    if (width * height > 8_000_000) {
      throw new Error('Ảnh có kích thước quá lớn. Hãy chọn ảnh nhỏ hơn.')
    }

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Không thể xử lý ảnh trong trình duyệt này.')
    context.drawImage(bitmap, 0, 0, width, height)

    const cleanPng = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!cleanPng) throw new Error('Không thể chuẩn hóa ảnh PNG.')
    if (cleanPng.size > MAX_STORED_PNG_BYTES) {
      throw new Error('Ảnh sau xử lý vẫn lớn hơn 1 MB. Hãy chọn ảnh PNG nhẹ hơn.')
    }

    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = () => reject(new Error('Không thể đọc ảnh đã xử lý.'))
      reader.readAsDataURL(cleanPng)
    })
    return { dataUrl, width, height }
  } finally {
    bitmap.close?.()
  }
}

function SellerShell({ children, active }) {
  return <div className="container page-container"><div className="seller-heading"><div className="seller-title-icon"><Store size={24} /></div><div><span className="eyebrow">SELLER CENTER</span><h1>Kênh người bán</h1><p>Quản lý gian hàng, sản phẩm và đơn hàng của bạn.</p></div></div><div className="seller-layout"><aside className="seller-sidebar"><div className="seller-sidebar-shop"><span className="avatar">S</span><div><strong>Gian hàng</strong><small>Quản lý kinh doanh</small></div></div><Link className={active === 'overview' ? 'active' : ''} to="/seller"><TrendingUp size={17} /> Tổng quan</Link><Link className={active === 'products' ? 'active' : ''} to="/seller/products"><Package size={17} /> Sản phẩm</Link><Link className={active === 'orders' ? 'active' : ''} to="/seller/orders"><ClipboardList size={17} /> Đơn hàng</Link><Link to="/profile"><Store size={17} /> Thiết lập gian hàng</Link></aside><div className="seller-main">{children}</div></div></div>
}

export function SellerDashboardPage() {
  const { currentUser, products, orders } = useStore()
  const mine = products.filter((p) => p.sellerId === currentUser.id)
  const myOrders = orders.filter((order) => order.items.some((item) => item.sellerId === currentUser.id))
  const revenue = myOrders.filter((order) => order.status !== 'Đã hủy').reduce((sum, order) => sum + order.items.filter((item) => item.sellerId === currentUser.id).reduce((s, item) => s + item.unitPrice * item.quantity, 0), 0)
  return <SellerShell active="overview"><div className="seller-welcome"><div><h2>Xin chào, {currentUser.shop?.name || currentUser.name} 👋</h2><p>Đây là tình hình hoạt động của gian hàng hôm nay.</p></div><Link className="button button-primary" to="/seller/products?create=1"><Plus size={16} /> Thêm sản phẩm</Link></div><div className="stat-grid"><div className="stat-card"><span className="stat-icon purple"><Package size={19} /></span><small>Tổng sản phẩm</small><strong>{mine.length}</strong><span>Trong gian hàng</span></div><div className="stat-card"><span className="stat-icon orange"><ClipboardList size={19} /></span><small>Đơn hàng</small><strong>{myOrders.length}</strong><span>Tất cả trạng thái</span></div><div className="stat-card"><span className="stat-icon green"><Wallet size={19} /></span><small>Doanh thu dự kiến</small><strong>{formatPrice(revenue)}</strong><span>Đơn không bị hủy</span></div><div className="stat-card"><span className="stat-icon blue"><Box size={19} /></span><small>Sản phẩm đang bán</small><strong>{mine.filter((p) => p.status === 'active').length}</strong><span>Đang hiển thị</span></div></div><div className="seller-overview-grid"><section className="content-card"><div className="content-card-heading"><div><h3>Sản phẩm gần đây</h3><p>Theo dõi nhanh tình trạng sản phẩm.</p></div><Link to="/seller/products" className="text-link">Quản lý <ArrowRight size={15} /></Link></div>{mine.length ? <div className="mini-product-list">{mine.slice(0, 4).map((p) => <div key={p.id}><img src={p.image} alt={p.name} /><span><strong>{p.name}</strong><small>{p.stock} trong kho · Đã bán {p.sold}</small></span><b>{formatPrice(p.price)}</b></div>)}</div> : <p className="muted-text">Bạn chưa đăng sản phẩm nào.</p>}</section><section className="content-card seller-tip-card"><span className="tip-icon"><SparklesIcon /></span><h3>Mẹo vận hành gian hàng</h3><p>Giữ thông tin sản phẩm rõ ràng, cập nhật tồn kho và xử lý đơn hàng đúng trạng thái.</p><Link to="/seller/products" className="text-link">Bắt đầu quản lý <ArrowRight size={15} /></Link></section></div><section className="content-card"><div className="content-card-heading"><div><h3>Đơn hàng mới nhất</h3><p>Các đơn có chứa sản phẩm của gian hàng.</p></div><Link to="/seller/orders" className="text-link">Xem tất cả <ArrowRight size={15} /></Link></div>{myOrders.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Mã đơn</th><th>Người nhận</th><th>Ngày đặt</th><th>Giá trị đơn</th><th>Trạng thái</th></tr></thead><tbody>{myOrders.slice(0, 5).map((order) => <tr key={order.id}><td><b>{order.id}</b></td><td>{order.customerName}</td><td>{new Date(order.createdAt).toLocaleDateString('vi-VN')}</td><td>{formatPrice(order.items.filter((i) => i.sellerId === currentUser.id).reduce((s, i) => s + i.unitPrice * i.quantity, 0))}</td><td><StatusPill status={order.status} /></td></tr>)}</tbody></table></div> : <p className="muted-text">Chưa có đơn hàng mới.</p>}</section></SellerShell>
}

function SparklesIcon() { return <span className="sparkles-character">✳</span> }

export function SellerProductsPage() {
  const { currentUser, products, saveProduct, deleteProduct, toggleProductStatus } = useStore()
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const [imageFileName, setImageFileName] = useState('')
  const [isProcessingImage, setIsProcessingImage] = useState(false)
  const imageInputRef = useRef(null)
  const emptyForm = { name: '', category: 'Tiêu dùng', price: '', stock: '', image: '', description: '', status: 'active' }
  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    if (searchParams.get('create') === '1') { setShowForm(true); setSearchParams({}, { replace: true }) }
  }, [searchParams, setSearchParams])

  const mine = products.filter((p) => p.sellerId === currentUser.id && `${p.name} ${p.category}`.toLowerCase().includes(search.toLowerCase()))
  const resetImagePicker = () => {
    setImageFileName('')
    if (imageInputRef.current) imageInputRef.current.value = ''
  }
  const startCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setError('')
    resetImagePicker()
    setShowForm(true)
  }
  const startEdit = (product) => {
    setEditing(product.id)
    setForm({ ...product, price: String(product.price), stock: String(product.stock) })
    setError('')
    resetImagePicker()
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const handleImageChange = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setError('')
    setIsProcessingImage(true)
    try {
      const cleanImage = await sanitizePngForDemo(file)
      setForm((current) => ({ ...current, image: cleanImage.dataUrl }))
      setImageFileName(`${file.name} · ${cleanImage.width} × ${cleanImage.height}px · PNG đã chuẩn hóa`)
    } catch (uploadError) {
      setError(uploadError.message || 'Không thể sử dụng ảnh này.')
    } finally {
      setIsProcessingImage(false)
      // Clear the native input so selecting the same file again fires onChange.
      event.target.value = ''
    }
  }
  const closeForm = () => {
    setShowForm(false)
    setError('')
    setIsProcessingImage(false)
    resetImagePicker()
  }
  const submit = (event) => {
    event.preventDefault()
    setError('')
    if (!form.name.trim() || Number(form.price) <= 0 || Number(form.stock) < 0) {
      setError('Tên sản phẩm hợp lệ, giá phải lớn hơn 0 và tồn kho không được âm.')
      return
    }
    if (!PRODUCT_CATEGORIES.includes(form.category)) {
      setError('Danh mục sản phẩm không hợp lệ.')
      return
    }
    if (!editing && !form.image) {
      setError('Hãy tải lên ảnh PNG cho sản phẩm.')
      return
    }
    if (isProcessingImage) {
      setError('Vui lòng đợi ảnh được xử lý xong.')
      return
    }

    const result = saveProduct(form, editing)
    if (!result.ok) { setError(result.message); return }
    setShowForm(false)
    setEditing(null)
    setForm(emptyForm)
    resetImagePicker()
  }

  return <SellerShell active="products">
    <div className="seller-welcome"><div><h2>Quản lý sản phẩm</h2><p>Thêm, chỉnh sửa hoặc ẩn sản phẩm khỏi cửa hàng.</p></div><button className="button button-primary" onClick={startCreate}><Plus size={16} /> Thêm sản phẩm</button></div>
    {showForm && <section className="content-card product-edit-form">
      <div className="content-card-heading"><div><h3>{editing ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}</h3><p>Điền các thông tin cơ bản để đăng bán.</p></div><button type="button" className="plain-close" onClick={closeForm}>Đóng ×</button></div>
      <form className="form-grid" onSubmit={submit}>
        <label className="field field-full"><span>Tên sản phẩm *</span><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
        <label className="field"><span>Danh mục *</span><select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required>{PRODUCT_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}</select></label>
        <label className="field"><span>Giá bán (VND) *</span><input type="number" min="1" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required /></label>
        <label className="field"><span>Số lượng tồn kho *</span><input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} required /></label>
        <div className="field field-full image-upload-field">
          <label className="field" htmlFor="product-png-upload"><span>Ảnh sản phẩm {editing ? '(có thể thay ảnh)' : '*'}</span></label>
          <div className="image-upload-control">
            <label className="button button-secondary image-upload-button" htmlFor="product-png-upload"><ImagePlus size={16} /> Chọn ảnh PNG từ máy</label>
            <input ref={imageInputRef} id="product-png-upload" className="image-file-input" type="file" accept="image/png,.png" onChange={handleImageChange} disabled={isProcessingImage} />
            <span className="image-upload-status">{isProcessingImage ? 'Đang kiểm tra và xử lý ảnh…' : imageFileName || (form.image ? 'Đang dùng ảnh hiện tại' : 'Chưa chọn ảnh')}</span>
          </div>
          <small className="image-upload-help">Chỉ nhận PNG. File nguồn tối đa 8 MB; ảnh sẽ được chuẩn hóa và lưu tối đa 1 MB trong bản demo.</small>
          {form.image && <div className="image-upload-preview"><img src={form.image} alt="Xem trước ảnh sản phẩm" /><span>Ảnh xem trước</span></div>}
        </div>
        <label className="field field-full"><span>Mô tả sản phẩm</span><textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        {error && <div className="field-full alert alert-error" role="alert">{error}</div>}
        <div className="field-full form-actions"><button className="button button-primary" disabled={isProcessingImage}>{editing ? 'Lưu thay đổi' : 'Đăng sản phẩm'}</button><button type="button" className="button button-secondary" onClick={closeForm}>Hủy</button></div>
      </form>
    </section>}
    <section className="content-card"><div className="content-card-heading"><div><h3>Danh sách sản phẩm</h3><p>{mine.length} sản phẩm trong gian hàng.</p></div><div className="table-search"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm sản phẩm..." /></div></div>{mine.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Sản phẩm</th><th>Giá</th><th>Kho</th><th>Đã bán</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>{mine.map((p) => <tr key={p.id}><td><div className="table-product"><img src={p.image} alt={p.name} /><span><b>{p.name}</b><small>{p.category}</small></span></div></td><td>{formatPrice(p.price)}</td><td>{p.stock}</td><td>{p.sold}</td><td><span className={`status-pill ${p.status === 'active' ? 'success' : 'muted'}`}>{p.status === 'active' ? 'Đang bán' : 'Đã ẩn'}</span></td><td><div className="table-actions"><button title="Chỉnh sửa" onClick={() => startEdit(p)}><Pencil size={15} /></button><button title={p.status === 'active' ? 'Ẩn sản phẩm' : 'Hiện sản phẩm'} onClick={() => toggleProductStatus(p.id)}>{p.status === 'active' ? <EyeOff size={15} /> : <Eye size={15} />}</button><button title="Xóa (ẩn) sản phẩm" onClick={() => { if (window.confirm('Ẩn sản phẩm này khỏi cửa hàng?')) deleteProduct(p.id) }}><Trash2 size={15} /></button></div></td></tr>)}</tbody></table></div> : <EmptyState title="Chưa có sản phẩm" description="Thêm sản phẩm đầu tiên để bắt đầu bán hàng." action={<button className="button button-primary" onClick={startCreate}>Thêm sản phẩm</button>} />}</section>
  </SellerShell>
}

export function SellerOrdersPage() {
  const { currentUser, orders, updateOrderStatus } = useStore()
  const [filter, setFilter] = useState('Tất cả')
  const mine = orders.filter((order) => order.items.some((item) => item.sellerId === currentUser.id))
  const filtered = filter === 'Tất cả' ? mine : mine.filter((order) => order.status === filter)
  return <SellerShell active="orders"><div className="seller-welcome"><div><h2>Quản lý đơn hàng</h2><p>Xem và cập nhật trạng thái đơn có sản phẩm từ cửa hàng của bạn.</p></div></div><div className="order-filter-row"><div>{['Tất cả', 'Chờ xác nhận', 'Đang giao', 'Hoàn thành', 'Đã hủy'].map((s) => <button key={s} className={filter === s ? 'filter-tab active' : 'filter-tab'} onClick={() => setFilter(s)}>{s}</button>)}</div><span>{filtered.length} đơn hàng</span></div>{filtered.length ? <div className="seller-order-list">{filtered.map((order) => { const items = order.items.filter((item) => item.sellerId === currentUser.id); const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0); return <article className="content-card seller-order-card" key={order.id}><div className="seller-order-head"><div><b>{order.id}</b><small>{new Date(order.createdAt).toLocaleString('vi-VN')}</small></div><StatusPill status={order.status} /></div><div className="seller-order-customer"><span><b>{order.customerName}</b> · {order.customerPhone}</span><small>{order.address}</small></div><div className="order-products">{items.map((item) => <div className="order-product-row" key={item.productId}><img src={item.image} alt={item.productName} /><span><strong>{item.productName}</strong><small>Số lượng: {item.quantity}</small></span><b>{formatPrice(item.unitPrice * item.quantity)}</b></div>)}</div><div className="seller-order-foot"><strong>{formatPrice(subtotal)}</strong><div>{order.status === 'Chờ xác nhận' && <button className="button button-secondary button-small" onClick={() => updateOrderStatus(order.id, 'Đã hủy')}>Hủy đơn</button>}{order.status === 'Chờ xác nhận' && <button className="button button-primary button-small" onClick={() => updateOrderStatus(order.id, 'Đang giao')}>Xác nhận đơn</button>}{order.status === 'Đang giao' && <button className="button button-primary button-small" onClick={() => updateOrderStatus(order.id, 'Hoàn thành')}>Đánh dấu hoàn thành</button>}</div></div></article> })}</div> : <EmptyState icon={ClipboardList} title="Chưa có đơn hàng" description="Đơn hàng có sản phẩm của bạn sẽ hiển thị ở đây." />}</SellerShell>
}

export function AdminDashboardPage() {
  const { currentUser, users, products, orders, adminCreateUser, adminDeleteUser, updateOrderStatus } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const [tab, setTab] = useState('orders')
  const members = users.filter((user) => user.role !== 'admin')
  const revenue = orders.filter((order) => order.status !== 'Đã hủy').reduce((sum, order) => sum + order.total, 0)
  const submit = (e) => { e.preventDefault(); setError(''); if (form.password.length < 8) { setError('Mật khẩu cần ít nhất 8 ký tự.'); return } const result = adminCreateUser(form); if (!result.ok) setError(result.message); else { setShowForm(false); setForm({ name: '', email: '', phone: '', password: '' }) } }
  const remove = (user) => { if (user.id === currentUser.id) return; if (window.confirm(`Xóa tài khoản ${user.email}? Hành động này không thể hoàn tác trong bản demo.`)) adminDeleteUser(user.id) }
  return <div className="container page-container admin-page"><div className="admin-heading"><div className="admin-heading-icon"><ShieldCheck size={25} /></div><div><span className="eyebrow">ADMIN CONTROL PANEL</span><h1>Quản trị hệ thống</h1><p>Quản lý thành viên, sản phẩm và đơn hàng trên Chợ Mây.</p></div><span className="admin-only-badge">ADMIN ONLY</span></div><div className="stat-grid admin-stat-grid"><div className="stat-card"><span className="stat-icon purple"><Users size={19} /></span><small>Thành viên</small><strong>{members.length}</strong><span>Không bao gồm admin</span></div><div className="stat-card"><span className="stat-icon orange"><Store size={19} /></span><small>Gian hàng</small><strong>{members.filter((u) => u.isSeller).length}</strong><span>Đã kích hoạt</span></div><div className="stat-card"><span className="stat-icon blue"><Package size={19} /></span><small>Sản phẩm</small><strong>{products.length}</strong><span>Toàn hệ thống</span></div><div className="stat-card"><span className="stat-icon green"><Wallet size={19} /></span><small>Tổng giá trị đơn</small><strong>{formatPrice(revenue)}</strong><span>Loại trừ đơn đã hủy</span></div></div><div className="admin-tabs"><button className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}><ClipboardList size={16} /> Đơn hàng ({orders.length})</button><button className={tab === 'members' ? 'active' : ''} onClick={() => setTab('members')}><Users size={16} /> Thành viên ({members.length})</button><button className={tab === 'products' ? 'active' : ''} onClick={() => setTab('products')}><Package size={16} /> Sản phẩm ({products.length})</button></div>
    {tab === 'orders' && <section className="content-card"><div className="content-card-heading"><div><h3>Tất cả đơn hàng</h3><p>Admin có thể xem đơn hàng từ mọi gian hàng.</p></div></div>{orders.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Mã đơn</th><th>Khách hàng</th><th>Sản phẩm</th><th>Ngày đặt</th><th>Tổng tiền</th><th>Trạng thái</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td><b>{order.id}</b></td><td>{order.customerName}<small className="table-subline">{order.customerPhone}</small></td><td>{order.items.map((i) => `${i.productName} ×${i.quantity}`).join(', ')}</td><td>{new Date(order.createdAt).toLocaleDateString('vi-VN')}</td><td><b>{formatPrice(order.total)}</b></td><td><select className="status-select" value={order.status} onChange={(e) => updateOrderStatus(order.id, e.target.value)}><option>Chờ xác nhận</option><option>Đang giao</option><option>Hoàn thành</option><option>Đã hủy</option></select></td></tr>)}</tbody></table></div> : <EmptyState icon={ClipboardList} title="Chưa có đơn hàng" description="Đơn hàng mới sẽ xuất hiện tại đây." />}</section>}
    {tab === 'members' && <section className="content-card"><div className="content-card-heading"><div><h3>Quản lý tài khoản thành viên</h3><p>Admin có thể tạo tài khoản người mua và xóa tài khoản thành viên.</p></div><button className="button button-primary" onClick={() => { setShowForm(!showForm); setError('') }}><Plus size={16} /> Tạo thành viên</button></div>{showForm && <form className="admin-create-form" onSubmit={submit}><label className="field"><span>Họ và tên</span><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label><label className="field"><span>Email</span><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label><label className="field"><span>Số điện thoại</span><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required /></label><label className="field"><span>Mật khẩu tạm</span><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength="8" /></label>{error && <div className="field-full alert alert-error">{error}</div>}<div className="field-full"><button className="button button-primary">Tạo tài khoản người mua</button></div><small className="field-full muted-text">Tài khoản được tạo luôn có role user; admin không được cấp qua biểu mẫu này.</small></form>}<div className="table-wrap"><table className="data-table"><thead><tr><th>Thành viên</th><th>Số điện thoại</th><th>Vai trò</th><th>Ngày tham gia</th><th>Thao tác</th></tr></thead><tbody>{members.map((user) => <tr key={user.id}><td><div className="member-cell"><span className="avatar avatar-small">{user.name.slice(0, 1)}</span><span><b>{user.name}</b><small>{user.email}</small></span></div></td><td>{user.phone || '—'}</td><td>{user.isSeller ? <span className="role-chip seller-chip"><Store size={13} /> Người bán</span> : <span className="role-chip"><UserRoundIcon /> Người mua</span>}</td><td>{new Date(user.createdAt).toLocaleDateString('vi-VN')}</td><td><button className="table-delete-button" onClick={() => remove(user)}><Trash2 size={15} /> Xóa</button></td></tr>)}</tbody></table></div></section>}
    {tab === 'products' && <section className="content-card"><div className="content-card-heading"><div><h3>Toàn bộ sản phẩm</h3><p>Danh sách sản phẩm thuộc tất cả gian hàng.</p></div></div><div className="table-wrap"><table className="data-table"><thead><tr><th>Sản phẩm</th><th>Người bán</th><th>Giá</th><th>Tồn kho</th><th>Trạng thái</th></tr></thead><tbody>{products.map((p) => <tr key={p.id}><td><div className="table-product"><img src={p.image} alt={p.name} /><span><b>{p.name}</b><small>{p.category}</small></span></div></td><td>{users.find((u) => u.id === p.sellerId)?.shop?.name || users.find((u) => u.id === p.sellerId)?.name || 'Tài khoản đã xóa'}</td><td>{formatPrice(p.price)}</td><td>{p.stock}</td><td><span className={`status-pill ${p.status === 'active' ? 'success' : 'muted'}`}>{p.status === 'active' ? 'Đang bán' : 'Đã ẩn'}</span></td></tr>)}</tbody></table></div></section>}
    <div className="admin-security-note"><ShieldCheck size={17} /><span><b>Lưu ý bảo mật:</b> đây mới là giao diện demo. Backend phải kiểm tra role admin ở mọi endpoint quản trị; không được xem việc ẩn trang hoặc nút trên frontend là cơ chế phân quyền.</span></div>
  </div>
}

function UserRoundIcon() { return <Users size={13} /> }

export function ForbiddenPage() { return <div className="container page-container"><EmptyState icon={ShieldCheck} title="Bạn không có quyền truy cập" description="Trang này chỉ dành cho tài khoản có quyền phù hợp." action={<Link className="button button-primary" to="/">Về trang chủ</Link>} /></div> }
