import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Search, ShoppingBag, UserRound, Store, LayoutDashboard, LogOut, Package, ChevronDown, Menu, X, ShieldCheck } from 'lucide-react'
import { useStore } from '../context/StoreContext'

export function Layout({ children }) {
  const { currentUser, logout, cartCount } = useStore()
  const [search, setSearch] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const submitSearch = (event) => {
    event.preventDefault()
    navigate(`/products?q=${encodeURIComponent(search.trim())}`)
    setMenuOpen(false)
  }

  const handleLogout = () => {
    logout()
    setAccountOpen(false)
    navigate('/')
  }

  return (
    <div className="app-shell">
      <div className="top-strip">
        <div className="container top-strip-inner">
          <span>Mua sắm dễ dàng · Kinh doanh chủ động</span>
          <span className="top-strip-right">Nền tảng demo dành cho học tập và thực hành bảo mật</span>
        </div>
      </div>
      <header className="site-header">
        <div className="container header-main">
          <button className="mobile-menu-button icon-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Mở menu">
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
            <span className="brand-mark"><ShoppingBag size={21} strokeWidth={2.5} /></span>
            <span><strong>chợ mây</strong><small>marketplace</small></span>
          </Link>
          <form className="search-box" onSubmit={submitSearch}>
            <Search size={19} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm sản phẩm, thương hiệu..." aria-label="Tìm kiếm sản phẩm" />
            <button type="submit">Tìm kiếm</button>
          </form>
          <div className="header-actions">
            <Link to="/cart" className="cart-link" aria-label="Giỏ hàng">
              <span className="cart-icon-wrap"><ShoppingBag size={22} /><b>{cartCount}</b></span>
              <span>Giỏ hàng</span>
            </Link>
            {currentUser ? (
              <div className="account-wrap">
                <button className="account-trigger" onClick={() => setAccountOpen(!accountOpen)}>
                  <span className="avatar avatar-small">{currentUser.name.slice(0, 1).toUpperCase()}</span>
                  <span className="account-trigger-name">{currentUser.name.split(' ').slice(-1)[0]}</span>
                  <ChevronDown size={15} />
                </button>
                {accountOpen && <div className="account-menu">
                  <div className="account-menu-head"><strong>{currentUser.name}</strong><small>{currentUser.email}</small></div>
                  {currentUser.role === 'admin' ? <Link to="/admin" onClick={() => setAccountOpen(false)}><ShieldCheck size={16} /> Quản trị hệ thống</Link> : <Link to="/profile" onClick={() => setAccountOpen(false)}><UserRound size={16} /> Hồ sơ của tôi</Link>}
                  {currentUser.isSeller && <Link to="/seller" onClick={() => setAccountOpen(false)}><Store size={16} /> Kênh người bán</Link>}
                  {currentUser.role !== 'admin' && <Link to="/orders" onClick={() => setAccountOpen(false)}><Package size={16} /> Đơn mua của tôi</Link>}
                  <button onClick={handleLogout}><LogOut size={16} /> Đăng xuất</button>
                </div>}
              </div>
            ) : <Link className="login-header-link" to="/login">Đăng nhập</Link>}
          </div>
        </div>
        <div className={`nav-row ${menuOpen ? 'nav-row-open' : ''}`}>
          <div className="container nav-inner">
            <NavLink to="/products" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'} onClick={() => setMenuOpen(false)}>Khám phá</NavLink>
            <NavLink to="/products?category=Tiêu%20d%C3%B9ng" className="nav-item" onClick={() => setMenuOpen(false)}>Tiêu dùng</NavLink>
            <NavLink to="/products?category=Th%E1%BB%9Di%20trang" className="nav-item" onClick={() => setMenuOpen(false)}>Thời trang</NavLink>
            <NavLink to="/products?category=M%E1%BB%B9%20ph%E1%BA%A9m" className="nav-item" onClick={() => setMenuOpen(false)}>Mỹ phẩm</NavLink>
            <NavLink to="/products?category=%C4%90i%E1%BB%87n%20t%E1%BB%AD" className="nav-item" onClick={() => setMenuOpen(false)}>Điện tử</NavLink>
            <NavLink to="/products?category=Xe%20c%E1%BB%99" className="nav-item" onClick={() => setMenuOpen(false)}>Xe cộ</NavLink>
            <span className="nav-spacer" />
            {currentUser?.isSeller && <Link to="/seller" className="seller-quick-link"><Store size={15} /> Quản lý cửa hàng</Link>}
            {currentUser?.role === 'admin' && <Link to="/admin" className="seller-quick-link"><LayoutDashboard size={15} /> Admin</Link>}
          </div>
        </div>
      </header>
      <main className="main-content" key={location.pathname}>{children}</main>
      <footer className="site-footer">
        <div className="container footer-main">
          <div className="footer-brand"><Link to="/" className="brand"><span className="brand-mark"><ShoppingBag size={20} /></span><span><strong>chợ mây</strong><small>marketplace</small></span></Link><p>Một không gian mua sắm và kinh doanh trực tuyến dành cho mọi người.</p></div>
          <div><strong>Khám phá</strong><Link to="/products">Tất cả sản phẩm</Link><Link to="/cart">Giỏ hàng</Link><Link to="/orders">Đơn hàng</Link></div>
          <div><strong>Tài khoản</strong><Link to="/profile">Hồ sơ cá nhân</Link><Link to="/register">Tạo tài khoản</Link><Link to="/login">Đăng nhập</Link></div>
          <div><strong>Thông tin</strong><span>Website phục vụ bài thực hành Security Club.</span><span>Chưa tích hợp thanh toán thật.</span></div>
        </div>
        <div className="footer-bottom"><div className="container">© 2026 Chợ Mây. Giao diện demo phục vụ học tập.</div></div>
      </footer>
    </div>
  )
}

export function PageTitle({ eyebrow, title, description, action }) {
  return <div className="page-title-row"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>
}

export function EmptyState({ icon: Icon = ShoppingBag, title, description, action }) {
  return <div className="empty-state"><span className="empty-icon"><Icon size={27} /></span><h3>{title}</h3><p>{description}</p>{action}</div>
}

export function StatusPill({ status }) {
  const cls = status === 'Hoàn thành' ? 'success' : status === 'Đã hủy' ? 'danger' : status === 'Đang giao' ? 'info' : 'warning'
  return <span className={`status-pill ${cls}`}>{status}</span>
}
