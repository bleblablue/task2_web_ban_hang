import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, BadgeCheck, LockKeyhole, ShieldCheck, Store, UserRound, Package, ShoppingBag, CircleCheck } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { EmptyState, PageTitle, StatusPill } from '../components/Layout'
import { formatPrice } from '../components/ProductCard'

export function LoginPage() {
  const { login } = useStore()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const submit = (e) => {
    e.preventDefault(); setError('')
    const result = login(form.email, form.password)
    if (!result.ok) { setError(result.message); return }
    navigate(result.user.role === 'admin' ? '/admin' : result.user.isSeller ? '/seller' : '/')
  }
  const fill = (email, password) => setForm({ email, password })
  return <div className="auth-page"><div className="auth-card"><div className="auth-brand"><span className="brand-mark"><ShoppingBag size={21} /></span><span><strong>chợ mây</strong><small>marketplace</small></span></div><span className="eyebrow">CHÀO MỪNG TRỞ LẠI</span><h1>Đăng nhập</h1><p className="auth-lead">Đăng nhập để tiếp tục mua sắm và quản lý cửa hàng của bạn.</p><form onSubmit={submit} className="auth-form"><label className="field"><span>Email</span><input type="email" autoComplete="username" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label><label className="field"><span>Mật khẩu</span><input type="password" autoComplete="current-password" placeholder="Nhập mật khẩu" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></label>{error && <div className="alert alert-error">{error}</div>}<button className="button button-primary button-full" type="submit">Đăng nhập <ArrowRight size={17} /></button></form><div className="auth-switch">Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link></div><div className="demo-account-box"><div className="demo-title"><ShieldCheck size={16} /> Tài khoản demo để xem giao diện</div><button onClick={() => fill('buyer@chomay.local', 'Buyer123!')}><span><UserRound size={15} /><b>Người mua</b></span><small>buyer@chomay.local</small></button><button onClick={() => fill('seller@chomay.local', 'Seller123!')}><span><Store size={15} /><b>Người bán</b></span><small>seller@chomay.local</small></button><button onClick={() => fill('admin@chomay.local', 'Admin123!')}><span><LockKeyhole size={15} /><b>Quản trị viên</b></span><small>admin@chomay.local</small></button><p>Mật khẩu demo được ghi trong README. Đây là dữ liệu giả lập phía trình duyệt, không dùng cho môi trường thật.</p></div></div><div className="auth-side-note"><div className="auth-side-art">✳</div><span>YOUR LITTLE<br /><b>MARKETPLACE</b></span><p>Mỗi gian hàng là một câu chuyện nhỏ.</p></div></div>
}

export function RegisterPage() {
  const { register } = useStore()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const submit = (e) => {
    e.preventDefault(); setError('')
    if (form.password.length < 8) { setError('Mật khẩu demo cần có ít nhất 8 ký tự.'); return }
    if (form.password !== form.confirm) { setError('Mật khẩu nhập lại chưa khớp.'); return }
    if (!/^0[0-9]{9}$/.test(form.phone)) { setError('Số điện thoại cần gồm 10 chữ số và bắt đầu bằng 0.'); return }
    const result = register(form)
    if (!result.ok) { setError(result.message); return }
    navigate('/profile')
  }
  const update = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  return <div className="auth-page register-page"><div className="auth-card"><div className="auth-brand"><span className="brand-mark"><ShoppingBag size={21} /></span><span><strong>chợ mây</strong><small>marketplace</small></span></div><span className="eyebrow">TẠO TÀI KHOẢN MỚI</span><h1>Bắt đầu hành trình</h1><p className="auth-lead">Đăng ký miễn phí để mua sắm. Bạn có thể kích hoạt gian hàng bất cứ lúc nào trong hồ sơ.</p><form onSubmit={submit} className="auth-form"><label className="field"><span>Họ và tên</span><input name="name" value={form.name} onChange={update} placeholder="Tên của bạn" required minLength="2" /></label><label className="field"><span>Email</span><input name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" required /></label><label className="field"><span>Số điện thoại</span><input name="phone" value={form.phone} onChange={update} placeholder="09xxxxxxxx" inputMode="numeric" required /></label><label className="field"><span>Mật khẩu</span><input name="password" type="password" value={form.password} onChange={update} placeholder="Ít nhất 8 ký tự" autoComplete="new-password" required /></label><label className="field"><span>Nhập lại mật khẩu</span><input name="confirm" type="password" value={form.confirm} onChange={update} placeholder="Nhập lại mật khẩu" autoComplete="new-password" required /></label>{error && <div className="alert alert-error">{error}</div>}<div className="register-role-note"><CircleCheck size={17} /><span><b>Tài khoản người mua</b><small>Mọi tài khoản mới đều bắt đầu với quyền người mua. Không thể tự đăng ký admin.</small></span></div><button className="button button-primary button-full" type="submit">Tạo tài khoản <ArrowRight size={17} /></button></form><div className="auth-switch">Đã có tài khoản? <Link to="/login">Đăng nhập</Link></div></div><div className="auth-side-note"><div className="auth-side-art">♡</div><span>OPEN YOUR<br /><b>OWN STORY</b></span><p>Mua món mình thích. Bán điều mình làm.</p></div></div>
}

export function ProfilePage() {
  const { currentUser, updateProfile, activateShop } = useStore()
  const [profile, setProfile] = useState({ name: currentUser?.name ?? '', phone: currentUser?.phone ?? '' })
  const [shop, setShop] = useState({ name: '', description: '' })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const save = (e) => { e.preventDefault(); const result = updateProfile(profile); setError(result.ok ? '' : result.message); setMessage(result.ok ? 'Đã cập nhật hồ sơ.' : '') }
  const activate = (e) => { e.preventDefault(); setError(''); setMessage(''); if (shop.name.trim().length < 3) { setError('Tên cửa hàng cần có ít nhất 3 ký tự.'); return } const result = activateShop(shop); if (!result.ok) setError(result.message); else setMessage('Kích hoạt gian hàng thành công! Bạn đã có thể vào Kênh người bán.') }
  if (!currentUser) return <div className="container page-container"><EmptyState title="Bạn chưa đăng nhập" description="Đăng nhập để quản lý hồ sơ cá nhân." action={<Link className="button button-primary" to="/login">Đăng nhập</Link>} /></div>
  return <div className="container page-container"><PageTitle eyebrow="TÀI KHOẢN CỦA BẠN" title="Hồ sơ cá nhân" description="Quản lý thông tin và thiết lập gian hàng của bạn." /><div className="profile-layout"><aside className="profile-side"><div className="profile-avatar">{currentUser.name.slice(0, 1).toUpperCase()}</div><h3>{currentUser.name}</h3><p>{currentUser.email}</p><span className="role-chip"><UserRound size={14} /> Người mua</span><div className="profile-menu"><span className="selected"><UserRound size={16} /> Thông tin cá nhân</span><Link to="/orders"><Package size={16} /> Đơn mua của tôi</Link>{currentUser.isSeller && <Link to="/seller"><Store size={16} /> Kênh người bán</Link>}</div></aside><div className="profile-content"><section className="content-card"><div className="content-card-heading"><div><h3>Thông tin cơ bản</h3><p>Thông tin liên hệ của tài khoản.</p></div><BadgeCheck size={19} /></div><form onSubmit={save} className="form-grid"><label className="field"><span>Họ và tên</span><input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} required /></label><label className="field"><span>Email</span><input value={currentUser.email} disabled /></label><label className="field"><span>Số điện thoại</span><input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} required /></label><div className="field"><span>Loại tài khoản</span><div className="read-only-field">Người mua mặc định</div></div><div className="field-full form-actions"><button className="button button-primary">Lưu thay đổi</button></div></form></section>
      <section className="content-card shop-activation-card"><div className="content-card-heading"><div><span className="eyebrow">SELLER CENTER</span><h3>{currentUser.isSeller ? 'Gian hàng của bạn đã sẵn sàng' : 'Bạn muốn trở thành người bán?'}</h3><p>{currentUser.isSeller ? 'Bạn có thể đăng sản phẩm và quản lý đơn hàng ngay bây giờ.' : 'Kích hoạt gian hàng để bắt đầu đăng bán sản phẩm trên Chợ Mây.'}</p></div><span className="shop-activation-icon"><Store size={23} /></span></div>{currentUser.isSeller ? <div className="activated-shop"><div><strong>{currentUser.shop?.name}</strong><p>{currentUser.shop?.description}</p></div><Link to="/seller" className="button button-primary">Đi tới cửa hàng <ArrowRight size={16} /></Link></div> : <form onSubmit={activate} className="form-grid"><label className="field field-full"><span>Tên cửa hàng *</span><input value={shop.name} onChange={(e) => setShop({ ...shop, name: e.target.value })} placeholder="Ví dụ: Nhà Hân Studio" required minLength="3" /></label><label className="field field-full"><span>Mô tả cửa hàng</span><textarea rows="3" value={shop.description} onChange={(e) => setShop({ ...shop, description: e.target.value })} placeholder="Giới thiệu ngắn về sản phẩm của bạn..." /></label><div className="field-full"><button className="button button-primary">Kích hoạt gian hàng <ArrowRight size={16} /></button></div></form>}</section>{message && <div className="alert alert-success">{message}</div>}{error && <div className="alert alert-error">{error}</div>}</div></div></div>
}

export function OrdersPage() {
  const { currentUser, orders, products } = useStore()
  const [params] = useSearchParams()
  if (!currentUser) return <div className="container page-container"><EmptyState title="Bạn chưa đăng nhập" description="Đăng nhập để theo dõi đơn hàng." action={<Link to="/login" className="button button-primary">Đăng nhập</Link>} /></div>
  const mine = orders.filter((order) => order.userId === currentUser.id)
  const created = params.get('created')
  return <div className="container page-container"><PageTitle eyebrow="THEO DÕI MUA SẮM" title="Đơn mua của tôi" description="Theo dõi trạng thái các đơn hàng bạn đã tạo." />{created && <div className="alert alert-success"><CircleCheck size={18} /> Đã tạo đơn hàng {created} thành công trong bản demo.</div>}{mine.length ? <div className="orders-list">{mine.map((order) => <article className="order-card" key={order.id}><div className="order-card-head"><span><Package size={16} /> Mã đơn: <b>{order.id}</b></span><StatusPill status={order.status} /></div><div className="order-products">{order.items.map((item) => <div className="order-product-row" key={item.productId}><img src={item.image || products.find((p) => p.id === item.productId)?.image} alt={item.productName} /><span><strong>{item.productName}</strong><small>Số lượng: {item.quantity} · {formatPrice(item.unitPrice)}</small></span><b>{formatPrice(item.unitPrice * item.quantity)}</b></div>)}</div><div className="order-card-foot"><span>{new Date(order.createdAt).toLocaleString('vi-VN')} · {order.address}</span><strong>Tổng: {formatPrice(order.total)}</strong></div></article>)}</div> : <EmptyState icon={Package} title="Bạn chưa có đơn hàng nào" description="Đơn hàng bạn đặt sẽ xuất hiện tại đây." action={<Link to="/products" className="button button-primary">Khám phá sản phẩm</Link>} />}</div>
}
