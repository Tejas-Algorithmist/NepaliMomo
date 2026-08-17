import { useMemo, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { MapPin, Instagram, ShoppingBag, Plus, Minus, X, ChevronRight } from 'lucide-react';
import { Login } from '@/pages/Login';
import type { AuthStep } from '@/lib/auth';

type Category = 'Steamed Momos' | 'Fried & Pan Fried' | 'Signature Saucy Momos' | 'KFC & Crispy' | 'Platters';
type MenuItem = { id: string; name: string; category: Category; price: number };
type OrderType = 'Dine in' | 'Take away' | 'Delivery';

const menu: MenuItem[] = [
  { id: 'chicken-steamed', name: 'Chicken Steamed Momos', category: 'Steamed Momos', price: 49 },
  { id: 'paneer-steamed', name: 'Paneer Steamed Momos', category: 'Steamed Momos', price: 49 },
  { id: 'veg-steamed', name: 'Veg Steamed Momos', category: 'Steamed Momos', price: 39 },
  { id: 'chicken-fried', name: 'Chicken Fried Momos', category: 'Fried & Pan Fried', price: 69 },
  { id: 'chicken-pan-fried', name: 'Chicken Pan Fried Momos', category: 'Fried & Pan Fried', price: 79 },
  { id: 'paneer-fried', name: 'Paneer Fried Momos', category: 'Fried & Pan Fried', price: 69 },
  { id: 'paneer-pan-fried', name: 'Paneer Pan Fried Momos', category: 'Fried & Pan Fried', price: 79 },
  { id: 'veg-fried', name: 'Veg Fried Momos', category: 'Fried & Pan Fried', price: 59 },
  { id: 'veg-pan-fried', name: 'Veg Pan Fried Momos', category: 'Fried & Pan Fried', price: 69 },
  { id: 'chicken-afghani', name: 'Chicken Afghani Momos', category: 'Signature Saucy Momos', price: 109 },
  { id: 'paneer-afghani', name: 'Paneer Afghani Momos', category: 'Signature Saucy Momos', price: 109 },
  { id: 'veg-afghani', name: 'Veg Afghani Momos', category: 'Signature Saucy Momos', price: 99 },
  { id: 'chicken-butter-masala', name: 'Chicken Butter Masala Momos', category: 'Signature Saucy Momos', price: 109 },
  { id: 'paneer-butter-masala', name: 'Paneer Butter Masala Momos', category: 'Signature Saucy Momos', price: 109 },
  { id: 'veg-butter-masala', name: 'Veg Butter Masala Momos', category: 'Signature Saucy Momos', price: 99 },
  { id: 'chicken-kfc', name: 'Chicken KFC Style Momos', category: 'KFC & Crispy', price: 89 },
  { id: 'paneer-kfc', name: 'Paneer KFC Style Momos', category: 'KFC & Crispy', price: 89 },
  { id: 'veg-kfc', name: 'Veg KFC Style Momos', category: 'KFC & Crispy', price: 79 },
  { id: 'chicken-crispy', name: 'Chicken Crispy Momos', category: 'KFC & Crispy', price: 79 },
  { id: 'paneer-crispy', name: 'Paneer Crispy Momos', category: 'KFC & Crispy', price: 79 },
  { id: 'veg-crispy', name: 'Veg Crispy Momos', category: 'KFC & Crispy', price: 69 },
  { id: 'chicken-platter-jumbo', name: 'Chicken Momo Platter Jumbo', category: 'Platters', price: 199 },
  { id: 'chicken-platter-mini', name: 'Chicken Momo Platter Mini', category: 'Platters', price: 109 },
  { id: 'paneer-platter-jumbo', name: 'Paneer Momo Platter Jumbo', category: 'Platters', price: 199 },
  { id: 'paneer-platter-mini', name: 'Paneer Momo Platter Mini', category: 'Platters', price: 109 },
  { id: 'veg-platter-jumbo', name: 'Veg Momo Platter Jumbo', category: 'Platters', price: 189 },
  { id: 'veg-platter-mini', name: 'Veg Momo Platter Mini', category: 'Platters', price: 99 },
];

const categories: Category[] = ['Steamed Momos', 'Fried & Pan Fried', 'Signature Saucy Momos', 'KFC & Crispy', 'Platters'];
const queryClient = new QueryClient();

function OrderContents({ cart, updateQuantity, orderType, setOrderType, onPlace }: {
  cart: Record<string, number>;
  updateQuantity: (id: string, amount: number) => void;
  orderType: OrderType;
  setOrderType: (type: OrderType) => void;
  onPlace: () => void;
}) {
  const selected = menu.filter((item) => cart[item.id]);
  const subtotal = selected.reduce((sum, item) => sum + item.price * cart[item.id], 0);
  return (
    <>
      {selected.length === 0 ? (
        <div className="empty-order" data-testid="empty-order">
          <div className="empty-bowl" aria-hidden="true" />
          <strong>Your order is waiting</strong>
          <p>Add a plate of momos to get started.<br />We steam them fresh, just for you.</p>
        </div>
      ) : (
        <div className="order-lines" data-testid="order-lines">
          {selected.map((item) => (
            <div className="order-line pop" key={item.id} data-testid={`order-line-${item.id}`}>
              <div>
                <div className="order-line-name">{item.name}</div>
                <div className="order-line-sub">{cart[item.id]} × ₹{item.price}</div>
              </div>
              <div className="order-line-total">₹{item.price * cart[item.id]}</div>
            </div>
          ))}
        </div>
      )}
      <span className="type-label">How are you eating?</span>
      <div className="type-options">
        {(['Dine in', 'Take away', 'Delivery'] as OrderType[]).map((type) => (
          <button type="button" className={orderType === type ? 'active' : ''} onClick={() => setOrderType(type)} key={type} data-testid={`button-order-type-${type.toLowerCase().replace(' ', '-')}`}>{type}</button>
        ))}
      </div>
      <div className="total-row"><span>Subtotal</span><strong data-testid="text-subtotal">₹{subtotal}</strong></div>
      <button type="button" className="place-order" disabled={!selected.length} onClick={onPlace} data-testid="button-place-order">Place order <ChevronRight size={17} /></button>
    </>
  );
}

function Home({ onLogout, onRequireAuth, isAuthenticated }: {
  onLogout: () => void;
  onRequireAuth: () => void;
  isAuthenticated: boolean;
}) {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');
  const [orderType, setOrderType] = useState<OrderType>('Take away');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [message, setMessage] = useState('');
  const selectedCount = Object.values(cart).reduce((sum, value) => sum + value, 0);
  const subtotal = useMemo(() => menu.reduce((sum, item) => sum + item.price * (cart[item.id] || 0), 0), [cart]);

  const updateQuantity = (id: string, amount: number) => {
    setMessage('');
    setCart((current) => {
      const next = Math.max(0, (current[id] || 0) + amount);
      const copy = { ...current };
      if (next === 0) delete copy[id]; else copy[id] = next;
      return copy;
    });
  };
  const visibleCategories = activeCategory === 'All' ? categories : [activeCategory];
  const placeOrder = () => {
    if (!selectedCount) return;

    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }

    setMessage(`Order noted for ${orderType.toLowerCase()}. Please confirm at the counter.`);
  };

  return (
    <main className="momo-page">
      <div className="shell">
        <header className="topbar">
          <a href="#top" className="brand" data-testid="link-brand">
            <div className="brand-mark" aria-label="Real Nepali Momos logo"><span aria-hidden="true">M</span></div>
            <div className="brand-copy"><strong>Real Nepali Momos</strong><small>Familiar food. Properly made.</small></div>
          </a>
          <nav className="nav-links" aria-label="Main navigation">
            <a href="#menu" data-testid="link-menu">Menu</a>
            <a href="#visit" data-testid="link-visit">Find us</a>
            <a href="https://www.instagram.com/realnepalimomos/?hl=en" target="_blank" rel="noreferrer" data-testid="link-instagram-nav"><Instagram size={17} /></a>
          </nav>
          <div className="header-actions">
            <button type="button" className="header-signout" onClick={onLogout} data-testid="button-logout">Logout</button>
            <button type="button" className="header-order" onClick={() => setDrawerOpen(true)} data-testid="button-open-order-header"><ShoppingBag size={16} /> Order <span className="count-pill" data-testid="text-cart-count">{selectedCount}</span></button>
          </div>
        </header>

        <section className="hero" id="top">
          <div>
            <div className="eyebrow">NIT Point · Fakirtilla · Silchar</div>
            <h1>Good momos.<br /><em>No guesswork.</em></h1>
            <p className="hero-lede">Steamed, fried, and served hot — the kind of Nepali comfort food you know exactly when you need it.</p>
            <div className="hero-actions">
              <a className="primary-cta" href="#menu" data-testid="link-browse-menu">Browse the menu <ChevronRight size={17} /></a>
              <a className="ghost-cta" href="#visit" data-testid="link-find-counter"><MapPin size={16} /> Find the counter</a>
            </div>
            <div className="location-line"><MapPin size={15} /> Open daily · NIT Point, Fakirtilla</div>
          </div>
          <div className="hero-art" aria-label="Steamed momos in a bamboo steamer">
            <div className="steamer">
              <div className="steam steam-a" aria-hidden="true" />
              <div className="steam steam-b" aria-hidden="true" />
              <div className="steam steam-c" aria-hidden="true" />
              <div className="momo-ring">{[1, 2, 3, 4, 5].map((n) => <div className="dumpling" key={n} />)}</div>
              <div className="sauce" aria-label="Chilli dip" />
              <div className="steamer-rim" aria-hidden="true" />
            </div>
            <div className="hero-note">Steamed fresh<br />when you order</div>
          </div>
        </section>

        <section className="menu-layout" id="menu">
          <div className="menu-column">
            <div className="section-heading"><div><div className="eyebrow">The counter menu</div><h2>Choose your comfort.</h2></div><p>Start with the classic. Add a little fried if today calls for it.</p></div>
            <div className="category-nav" role="tablist" aria-label="Menu categories">
              <button type="button" className={activeCategory === 'All' ? 'active' : ''} onClick={() => setActiveCategory('All')} data-testid="button-category-all">All</button>
              {categories.map((category) => <button type="button" key={category} className={activeCategory === category ? 'active' : ''} onClick={() => setActiveCategory(category)} data-testid={`button-category-${category.toLowerCase().replace(/\s+/g, '-')}`}>{category}</button>)}
            </div>
            {visibleCategories.map((category) => (
              <div className="category-block" key={category}>
                <h3 className="category-title">{category}</h3>
                <div className="menu-list">
                  {menu.filter((item) => item.category === category).map((item) => (
                    <article className="menu-item" key={item.id} data-testid={`card-menu-item-${item.id}`}>
                      <div><h4 className="dish-name">{item.name}</h4></div>
                      <div><div className="dish-price">₹{item.price}</div>{cart[item.id] ? <div className="quantity" data-testid={`quantity-control-${item.id}`}><button type="button" onClick={() => updateQuantity(item.id, -1)} aria-label={`Remove one ${item.name}`} data-testid={`button-minus-${item.id}`}><Minus size={14} /></button><span data-testid={`text-quantity-${item.id}`}>{cart[item.id]}</span><button type="button" onClick={() => updateQuantity(item.id, 1)} aria-label={`Add one ${item.name}`} data-testid={`button-plus-${item.id}`}><Plus size={14} /></button></div> : <button type="button" className="add-button" onClick={() => updateQuantity(item.id, 1)} data-testid={`button-add-${item.id}`}>Add</button>}</div>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <aside className="order-card desktop-order" aria-label="Your order" data-testid="order-panel">
            <h2>Your order</h2><div className="order-kicker">{selectedCount ? `${selectedCount} item${selectedCount === 1 ? '' : 's'} selected` : 'Nothing selected yet'}</div>
            <OrderContents cart={cart} updateQuantity={updateQuantity} orderType={orderType} setOrderType={setOrderType} onPlace={placeOrder} />
            {message && <p className="order-message" data-testid="status-order-message">{message}</p>}
          </aside>
        </section>
      </div>

      <section className="details-band" id="visit">
        <div className="shell details-grid">
          <div><h2 className="detail-heading">Come hungry. Leave sorted.</h2><p className="detail-copy">No fancy rules here. Pick your plate, tell us how you want it, and we’ll get the steamer going.</p></div>
          <div><div className="detail-label">Visit the counter</div><a className="detail-link" href="https://maps.google.com/?q=NIT+Point+Fakirtilla+Silchar+Assam" target="_blank" rel="noreferrer" data-testid="link-location"><MapPin size={15} /> <span>NIT Point, Fakirtilla<br />Silchar, Assam</span></a></div>
          <div><div className="detail-label">See what’s cooking</div><a className="detail-link" href="https://www.instagram.com/realnepalimomos/?hl=en" target="_blank" rel="noreferrer" data-testid="link-instagram"><Instagram size={15} /> @realnepalimomos</a></div>
        </div>
      </section>
      <div className="shell footer"><span>Real Nepali Momos · Silchar</span><span>Made for the hungry locals</span></div>

      <button type="button" className="mobile-order" onClick={() => setDrawerOpen(true)} data-testid="button-open-order-mobile"><span><ShoppingBag size={16} /> Your order</span><strong>₹{subtotal} · {selectedCount}</strong></button>
      <div className={`overlay ${drawerOpen ? 'open' : ''}`} onClick={() => setDrawerOpen(false)} aria-hidden="true" />
      <aside className={`drawer ${drawerOpen ? 'open' : ''}`} aria-label="Your order drawer" data-testid="order-drawer">
        <div className="drawer-head"><div><h2 className="order-card h2">Your order</h2><div className="order-kicker">{selectedCount ? `${selectedCount} item${selectedCount === 1 ? '' : 's'} selected` : 'Nothing selected yet'}</div></div><button type="button" className="close-drawer" onClick={() => setDrawerOpen(false)} aria-label="Close order" data-testid="button-close-order"><X size={18} /></button></div>
        <div className="order-card"><OrderContents cart={cart} updateQuantity={updateQuantity} orderType={orderType} setOrderType={setOrderType} onPlace={placeOrder} />{message && <p className="order-message" data-testid="status-drawer-message">{message}</p>}</div>
      </aside>
    </main>
  );
}

function Router({ onLogout, onRequireAuth, isAuthenticated }: {
  onLogout: () => void;
  onRequireAuth: () => void;
  isAuthenticated: boolean;
}) {
  return <ErrorBoundary resetKey="/"><Home onLogout={onLogout} onRequireAuth={onRequireAuth} isAuthenticated={isAuthenticated} /></ErrorBoundary>;
}

function App() {
  const [authState, setAuthState] = useState<AuthStep>('AUTHENTICATION_REQUIRED');
  const [userPhone, setUserPhone] = useState('');
  const [showLogin, setShowLogin] = useState(false);

  const handleAuthenticated = (phoneNumber: string) => {
    setUserPhone(phoneNumber);
    setAuthState('AUTHENTICATED');
    setShowLogin(false);
  };

  const handleLogout = () => {
    setUserPhone('');
    setAuthState('AUTHENTICATION_REQUIRED');
    setShowLogin(false);
  };

  const handleRequireAuth = () => {
    setAuthState('AUTHENTICATION_REQUIRED');
    setShowLogin(true);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        {showLogin ? (
          <Login onAuthenticated={handleAuthenticated} />
        ) : (
          <Router onLogout={handleLogout} onRequireAuth={handleRequireAuth} isAuthenticated={authState === 'AUTHENTICATED'} />
        )}
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;