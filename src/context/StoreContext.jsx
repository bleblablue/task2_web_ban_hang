import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { initialData, STORAGE_KEY } from '../data/seed'

const StoreContext = createContext(null)

function readInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialData
    const parsed = JSON.parse(raw)
    return {
      users: Array.isArray(parsed.users) ? parsed.users : initialData.users,
      products: Array.isArray(parsed.products) ? parsed.products.map((product) => {
        // Migrate category names from the first frontend version.
        let category = product.category
        if (category === 'Nhà cửa' || category === 'Văn phòng phẩm') category = 'Tiêu dùng'
        if (category === 'Phụ kiện') category = 'Điện tử'
        if (/mỹ phẩm/i.test(product.name || '')) category = 'Mỹ phẩm'
        return { ...product, category }
      }) : initialData.products,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      carts: parsed.carts && typeof parsed.carts === 'object' ? parsed.carts : {},
      currentUserId: parsed.currentUserId ?? null,
    }
  } catch {
    return initialData
  }
}

const makeId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`

export function StoreProvider({ children }) {
  const [state, setState] = useState(readInitialState)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const currentUser = state.users.find((user) => user.id === state.currentUserId) ?? null
  const cart = currentUser ? (state.carts[currentUser.id] ?? {}) : {}
  const cartItems = Object.entries(cart)
    .map(([productId, quantity]) => ({
      product: state.products.find((product) => product.id === productId),
      quantity,
    }))
    .filter((item) => item.product && item.quantity > 0)
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)
  const cartTotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

  const login = (email, password) => {
    const user = state.users.find((item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password)
    if (!user) return { ok: false, message: 'Email hoặc mật khẩu chưa chính xác.' }
    setState((prev) => ({ ...prev, currentUserId: user.id }))
    return { ok: true, user }
  }

  const register = ({ name, email, password, phone }) => {
    if (state.users.some((user) => user.email.toLowerCase() === email.trim().toLowerCase())) {
      return { ok: false, message: 'Email này đã được sử dụng.' }
    }
    const user = {
      id: makeId('user'), name: name.trim(), email: email.trim().toLowerCase(), password,
      phone: phone.trim(), role: 'user', isSeller: false, shop: null, createdAt: new Date().toISOString(),
    }
    setState((prev) => ({ ...prev, users: [...prev.users, user], currentUserId: user.id }))
    return { ok: true, user }
  }

  const logout = () => setState((prev) => ({ ...prev, currentUserId: null }))

  const updateProfile = (values) => {
    if (!currentUser) return { ok: false, message: 'Bạn cần đăng nhập.' }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((user) => user.id === currentUser.id
        ? { ...user, name: values.name.trim(), phone: values.phone.trim() }
        : user),
    }))
    return { ok: true }
  }

  const activateShop = ({ name, description }) => {
    if (!currentUser || currentUser.role !== 'user') return { ok: false, message: 'Không thể kích hoạt gian hàng.' }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((user) => user.id === currentUser.id
        ? { ...user, isSeller: true, shop: { name: name.trim(), description: description.trim(), createdAt: new Date().toISOString() } }
        : user),
    }))
    return { ok: true }
  }

  const addToCart = (productId, quantity = 1) => {
    if (!currentUser) return { ok: false, message: 'Đăng nhập để thêm sản phẩm vào giỏ hàng.' }
    const product = state.products.find((item) => item.id === productId)
    if (!product || product.status !== 'active') return { ok: false, message: 'Sản phẩm hiện không khả dụng.' }
    const currentQty = cart[productId] ?? 0
    if (currentQty + quantity > product.stock) return { ok: false, message: 'Số lượng vượt quá tồn kho hiện tại.' }
    setState((prev) => ({
      ...prev,
      carts: {
        ...prev.carts,
        [currentUser.id]: { ...(prev.carts[currentUser.id] ?? {}), [productId]: currentQty + quantity },
      },
    }))
    return { ok: true }
  }

  const setCartQuantity = (productId, quantity) => {
    if (!currentUser) return
    setState((prev) => {
      const nextCart = { ...(prev.carts[currentUser.id] ?? {}) }
      if (quantity <= 0) delete nextCart[productId]
      else nextCart[productId] = Math.min(quantity, prev.products.find((p) => p.id === productId)?.stock ?? quantity)
      return { ...prev, carts: { ...prev.carts, [currentUser.id]: nextCart } }
    })
  }

  const createOrder = ({ receiver, phone, address, note }) => {
    if (!currentUser) return { ok: false, message: 'Bạn cần đăng nhập để đặt hàng.' }
    const currentCart = state.carts[currentUser.id] ?? {}
    const items = Object.entries(currentCart).map(([productId, quantity]) => {
      const product = state.products.find((item) => item.id === productId)
      return product ? {
        productId: product.id, productName: product.name, image: product.image,
        sellerId: product.sellerId, quantity, unitPrice: product.price,
      } : null
    }).filter(Boolean)
    if (!items.length) return { ok: false, message: 'Giỏ hàng đang trống.' }
    for (const item of items) {
      const product = state.products.find((p) => p.id === item.productId)
      if (!product || product.status !== 'active' || product.stock < item.quantity) {
        return { ok: false, message: `Sản phẩm "${item.productName}" không đủ tồn kho. Hãy cập nhật giỏ hàng.` }
      }
    }
    const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
    const order = {
      id: `CM${Date.now().toString().slice(-9)}`,
      userId: currentUser.id,
      customerName: receiver.trim(), customerPhone: phone.trim(), address: address.trim(), note: note.trim(),
      items, total, status: 'Chờ xác nhận', createdAt: new Date().toISOString(),
    }
    setState((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
      products: prev.products.map((product) => {
        const ordered = items.find((item) => item.productId === product.id)
        return ordered ? { ...product, stock: product.stock - ordered.quantity, sold: product.sold + ordered.quantity } : product
      }),
      carts: { ...prev.carts, [currentUser.id]: {} },
    }))
    return { ok: true, order }
  }

  const updateOrderStatus = (orderId, status) => {
    if (!currentUser) return
    const allowed = ['Chờ xác nhận', 'Đang giao', 'Hoàn thành', 'Đã hủy']
    if (!allowed.includes(status)) return
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((order) => order.id === orderId ? { ...order, status } : order),
    }))
  }

  const saveProduct = (values, productId = null) => {
    if (!currentUser?.isSeller) return { ok: false, message: 'Bạn chưa có quyền quản lý sản phẩm.' }
    const product = {
      id: productId ?? makeId('p'), sellerId: currentUser.id,
      name: values.name.trim(), category: values.category, price: Number(values.price),
      stock: Number(values.stock), status: values.status ?? 'active',
      image: values.image.trim() || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85',
      description: values.description.trim(), sold: 0,
    }
    setState((prev) => ({
      ...prev,
      products: productId
        ? prev.products.map((item) => item.id === productId && item.sellerId === currentUser.id ? { ...item, ...product, sold: item.sold } : item)
        : [product, ...prev.products],
    }))
    return { ok: true }
  }

  const deleteProduct = (productId) => {
    if (!currentUser?.isSeller) return
    setState((prev) => ({
      ...prev,
      products: prev.products.map((product) => product.id === productId && product.sellerId === currentUser.id
        ? { ...product, status: 'hidden' } : product),
    }))
  }

  const toggleProductStatus = (productId) => {
    if (!currentUser?.isSeller) return
    setState((prev) => ({
      ...prev,
      products: prev.products.map((product) => product.id === productId && product.sellerId === currentUser.id
        ? { ...product, status: product.status === 'active' ? 'hidden' : 'active' } : product),
    }))
  }

  const adminCreateUser = ({ name, email, phone, password }) => {
    if (currentUser?.role !== 'admin') return { ok: false, message: 'Không có quyền thực hiện.' }
    if (state.users.some((user) => user.email.toLowerCase() === email.trim().toLowerCase())) return { ok: false, message: 'Email đã tồn tại.' }
    const user = {
      id: makeId('user'), name: name.trim(), email: email.trim().toLowerCase(), phone: phone.trim(), password,
      role: 'user', isSeller: false, shop: null, createdAt: new Date().toISOString(),
    }
    setState((prev) => ({ ...prev, users: [...prev.users, user] }))
    return { ok: true }
  }

  const adminDeleteUser = (userId) => {
    if (currentUser?.role !== 'admin') return { ok: false, message: 'Không có quyền thực hiện.' }
    const target = state.users.find((user) => user.id === userId)
    if (!target || target.role === 'admin') return { ok: false, message: 'Không thể xóa tài khoản này.' }
    setState((prev) => ({
      ...prev,
      users: prev.users.filter((user) => user.id !== userId),
      products: prev.products.map((product) => product.sellerId === userId ? { ...product, status: 'hidden' } : product),
      carts: Object.fromEntries(Object.entries(prev.carts).filter(([id]) => id !== userId)),
    }))
    return { ok: true }
  }

  const value = useMemo(() => ({
    users: state.users, products: state.products, orders: state.orders,
    currentUser, cartItems, cartCount, cartTotal,
    login, register, logout, updateProfile, activateShop,
    addToCart, setCartQuantity, createOrder, updateOrderStatus,
    saveProduct, deleteProduct, toggleProductStatus, adminCreateUser, adminDeleteUser,
  }), [state, currentUser, cartItems, cartCount, cartTotal])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore phải được sử dụng bên trong StoreProvider')
  return context
}
