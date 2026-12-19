import { createContext, useContext, useEffect, useState } from 'react'

const CartCtx = createContext(null)
const KEY = 'sandresine-cart'

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] }
  })
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(items)) }, [items])

  const add = (item) => setItems((list) => {
    const sig = JSON.stringify([item.product_id, item.price_id, item.options])
    const found = list.find((i) => i.sig === sig)
    if (found) return list.map((i) => (i.sig === sig ? { ...i, quantity: Math.min(99, i.quantity + item.quantity) } : i))
    return [...list, { ...item, sig, key: crypto.randomUUID() }]
  })
  const setQty = (key, q) => setItems((l) => l.map((i) => (i.key === key ? { ...i, quantity: Math.max(1, Math.min(99, q)) } : i)))
  const remove = (key) => setItems((l) => l.filter((i) => i.key !== key))
  const clear = () => setItems([])
  const count = items.reduce((s, i) => s + i.quantity, 0)
  const total = items.reduce((s, i) => s + i.unit_price * i.quantity, 0)

  return <CartCtx.Provider value={{ items, add, setQty, remove, clear, count, total }}>{children}</CartCtx.Provider>
}

export const useCart = () => useContext(CartCtx)
