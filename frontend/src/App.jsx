import { useState, useEffect, useRef } from 'react'
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import './index.css'
import DropTimer from './components/DropTimer';

import Blockcraft from './Blockcraft'

// --- DYNAMIC API URL CONFIGURATION ---
const API_URL = import.meta.env.VITE_API_URL;

// --- CAROUSEL BACKGROUND IMAGES ---
const heroBackgrounds = [
  "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&q=80&w=2000", 
  "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=2000", 
  "https://images.unsplash.com/photo-1492288991661-058aa541ff43?auto=format&fit=crop&q=80&w=2000",
  "https://images.unsplash.com/photo-1511511450040-677116ff389e?auto=format&fit=crop&q=80&w=2000",
  "https://images.unsplash.com/photo-1509319117193-57bab727e09d?auto=format&fit=crop&q=80&w=2000", 
  "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&q=80&w=2000",
  "https://images.unsplash.com/photo-1489987707023-afc7e6054679?auto=format&fit=crop&q=80&w=2000",
  "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&q=80&w=2000" 
];

// --- SKELETON CARD LOADER COMPONENT ---
function SkeletonCard() {
  return (
    <li className="skeleton-card">
      <div className="skeleton-image"></div>
      <div className="skeleton-lines">
        <div className="skeleton-line short"></div>
        <div className="skeleton-line medium"></div>
        <div className="skeleton-line short"></div>
      </div>
    </li>
  )
}

function ProductCard({ product, handleAddToCart, handleOpenReviews, wishlist = [], handleToggleWishlist }) {
  const [imageIndex, setImageIndex] = useState(0)
  const [selectedSize, setSelectedSize] = useState(null)
  const images = product.images || []
  const isSaved = wishlist.includes(product.id)

  const nextImage = () => { setImageIndex((prev) => (prev + 1) % images.length) }
  const prevImage = () => { setImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1)) }

  const handleAdd = () => {
    if (product.sizes?.length > 0 && !selectedSize) {
      alert("PLEASE SELECT A SIZE")
      return
    }
    handleAddToCart(product.id, product.name, selectedSize)
  }

  return (
    <li className="product-card">
      <div className="product-image-box" style={{ position: 'relative' }}>
        <button
          onClick={(e) => { e.stopPropagation(); if(handleToggleWishlist) handleToggleWishlist(product.id); }}
          style={{ position: 'absolute', top: '10px', right: '10px', background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', zIndex: 10, color: isSaved ? 'var(--lime)' : 'var(--white)', textShadow: '0 0 5px rgba(0,0,0,0.8)' }}
        >
          {isSaved ? '♥' : '♡'}
        </button>

        {images.length > 0 ? (
          <>
            <img src={images[imageIndex].image_url} alt={product.name} className="product-image" loading="lazy" decoding="async" />
            {images.length > 1 && (
              <>
                <button className="slider-btn left" onClick={prevImage}>&lt;</button>
                <button className="slider-btn right" onClick={nextImage}>&gt;</button>
              </>
            )}
          </>
        ) : (
          <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', fontSize: '4rem' }}>👕</div>
        )}
      </div>

      <div className="card-details">
        <div className="mono" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--grey)', marginBottom: '8px', textTransform: 'uppercase' }}>
          <span>{product.brand?.name || `BRAND ${product.brand_id}`} // {product.category?.name || `CAT ${product.category_id}`}</span>
          <button onClick={() => handleOpenReviews(product)} style={{background:'none', border:'none', color:'var(--lime)', cursor:'pointer', textDecoration:'underline'}} className="mono">REVIEWS</button>
        </div>
        <h2 className="product-title">{product.name}</h2>
        <div className="product-price mono" style={{ marginBottom: '10px' }}>₹{product.price}</div>

        {product.sizes?.length > 0 && (
          <div style={{ display: 'flex', gap: '8px', marginBottom: '15px', flexWrap: 'wrap' }}>
            {product.sizes.map(s => (
              <button 
                key={s.id} 
                onClick={() => setSelectedSize(s.size_name)}
                style={{ 
                  padding: '5px 10px', 
                  background: selectedSize === s.size_name ? 'var(--lime)' : 'transparent', 
                  color: selectedSize === s.size_name ? 'var(--black)' : 'var(--white)',
                  border: '1px solid #232323',
                  cursor: s.stock > 0 ? 'pointer' : 'not-allowed',
                  opacity: s.stock > 0 ? 1 : 0.4,
                  fontFamily: 'JetBrains Mono',
                  fontSize: '11px'
                }}
                disabled={s.stock <= 0}
              >
                {s.size_name} {s.stock <= 0 && '(OUT)'}
              </button>
            ))}
          </div>
        )}

        <button className="add-to-cart-btn mono" onClick={handleAdd}>
          + Add to Bag
        </button>
      </div>
    </li>
  )
}

function AppContent() {
  const navigate = useNavigate()
  
  const [isLoading, setIsLoading] = useState(false)
  const [toastMessage, setToastMessage] = useState(null)

  const [token, setToken] = useState(localStorage.getItem('token'))
  const [currentUser, setCurrentUser] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  
  const [signupName, setSignupName] = useState('')
  const [signupEmail, setSignupEmail] = useState('')
  const [signupPassword, setSignupPassword] = useState('')
  const [signupMessage, setSignupMessage] = useState(null)

  const [cartCount, setCartCount] = useState(0)
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  
  const [campaignImages, setCampaignImages] = useState([])
  const [slideTick, setSlideTick] = useState(0)

  // --- CAROUSEL BACKGROUND STATE ---
  const [heroBgIndex, setHeroBgIndex] = useState(0);

  useEffect(() => {
    const bgInterval = setInterval(() => {
      setHeroBgIndex((prev) => {
        const nextIndex = (prev + 1) % heroBackgrounds.length;
        const img = new Image();
        img.src = heroBackgrounds[(nextIndex + 1) % heroBackgrounds.length];
        return nextIndex;
      });
    }, 4000); 
    
    return () => clearInterval(bgInterval);
  }, []);

  // AI Concierge Chat State
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [chatMessages, setChatMessages] = useState([
    { sender: 'bot', text: 'VOLT AI Concierge online. Looking for drop details, specific sizing, or styling advice?' }
  ])
  const [chatInput, setChatInput] = useState('')
  const [isChatLoading, setIsChatLoading] = useState(false)
  
  const loadingPhrases = ['[ UPLINK ESTABLISHED... ]', '[ QUERYING INVENTORY... ]', '[ ANALYZING CATALOG... ]', '[ DECODING DATA... ]']
  const [loadingTextIdx, setLoadingTextIdx] = useState(0)
  const chatBottomRef = useRef(null)

  const [selectedCategory, setSelectedCategory] = useState(null)
  const [selectedBrand, setSelectedBrand] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortOption, setSortOption] = useState('newest')

  const [isCartOpen, setIsCartOpen] = useState(false)
  const [cartItems, setCartItems] = useState([])
  const [orders, setOrders] = useState([])
  const [wishlist, setWishlist] = useState([])

  const [reviewModalOpen, setReviewModalOpen] = useState(false)
  const [activeReviewProduct, setActiveReviewProduct] = useState(null)
  const [productReviews, setProductReviews] = useState([])
  const [newReviewRating, setNewReviewRating] = useState(5)
  const [newReviewText, setNewReviewText] = useState('')

  const [newProdName, setNewProdName] = useState('')
  const [newProdPrice, setNewProdPrice] = useState('')
  const [newProdStock, setNewProdStock] = useState('')
  const [newProdCat, setNewProdCat] = useState('')
  const [newProdBrand, setNewProdBrand] = useState('')
  const [newProdSizes, setNewProdSizes] = useState([]) 
  const [tempSizeName, setTempSizeName] = useState('') 
  const [tempSizeStock, setTempSizeStock] = useState('') 

  const [addresses, setAddresses] = useState([])
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [newStreet, setNewStreet] = useState('')
  const [newCity, setNewCity] = useState('')
  const [newState, setNewState] = useState('')
  const [newPincode, setNewPincode] = useState('')

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3000)
  }

  useEffect(() => {
    if (isChatOpen) {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [chatMessages, isChatOpen])

  useEffect(() => {
    let ticker
    if (isChatLoading) {
      ticker = setInterval(() => {
        setLoadingTextIdx(prev => (prev + 1) % loadingPhrases.length)
      }, 600)
    } else {
      setLoadingTextIdx(0)
    }
    return () => clearInterval(ticker)
  }, [isChatLoading])

  useEffect(() => {
    if (token) {
      fetch(`${API_URL}/users/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        setCurrentUser(data)
      })
      .catch(err => console.error("Error fetching user profile:", err))

      fetchWishlist();
    } else {
      setCurrentUser(null)
      setWishlist([])
    }
  }, [token])

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/categories`).then(res => res.json()),
      fetch(`${API_URL}/brands`).then(res => res.json()),
      fetch(`${API_URL}/campaign-images`).then(res => res.json())
    ])
      .then(([cats, brs, imgs]) => {
        setCategories(cats)
        setBrands(brs)
        setCampaignImages(imgs)
      })
      .catch(err => console.error("Error loading initial data:", err))

    const interval = setInterval(() => {
      setSlideTick(prev => prev + 1)
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    setIsLoading(true)
    let url = new URL(`${API_URL}/products`)
    url.searchParams.append('limit', '50')
    if (selectedCategory) url.searchParams.append('category_id', selectedCategory)
    if (selectedBrand) url.searchParams.append('brand_id', selectedBrand)
    if (searchQuery.trim()) url.searchParams.append('search', searchQuery.trim())

    if (sortOption === 'newest') {
      url.searchParams.append('sort_by', 'id'); url.searchParams.append('order', 'desc')
    } else if (sortOption === 'price_asc') {
      url.searchParams.append('sort_by', 'price'); url.searchParams.append('order', 'asc')
    } else if (sortOption === 'price_desc') {
      url.searchParams.append('sort_by', 'price'); url.searchParams.append('order', 'desc')
    } else if (sortOption === 'name_asc') {
      url.searchParams.append('sort_by', 'name'); url.searchParams.append('order', 'asc')
    }

    fetch(url)
      .then(res => res.json())
      .then(data => {
        setProducts(data)
        setIsLoading(false)
      })
      .catch(() => setIsLoading(false))
  }, [selectedCategory, selectedBrand, searchQuery, sortOption])

  const handleLogin = async (e) => {
    e.preventDefault(); setError(''); setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/users/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      if (!response.ok) throw new Error("Invalid email or password")
      const data = await response.json()
      localStorage.setItem('token', data.access_token)
      setToken(data.access_token)
      
      const rawName = email.split('@')[0]
      const displayName = rawName.charAt(0).toUpperCase() + rawName.slice(1).replace(/[^a-zA-Z]/g, ' ')
      showToast(`WELCOME BACK, ${displayName} ⚡`)
      navigate('/'); // Send them to store once logged in
      
    } catch (err) { setError(err.message) }
    setIsLoading(false)
  }

  const handleLogout = () => { localStorage.removeItem('token'); setToken(null); setCurrentUser(null); setCartCount(0); setOrders([]); setWishlist([]); navigate('/'); }

  const handleSignup = async (e) => {
    e.preventDefault(); setSignupMessage("Processing..."); setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/users`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: signupName, email: signupEmail, password: signupPassword })
      })
      if (response.ok) {
        setSignupName(''); setSignupEmail(''); setSignupPassword('');
        showToast("ACCOUNT SECURED! PLEASE LOG IN.");
        navigate('/login'); // Send guest straight to login
      } else {
        const errorData = await response.json()
        setSignupMessage(`ERROR: ${errorData.detail}`)
      }
    } catch (err) { setSignupMessage("Network error.") }
    setIsLoading(false)
  }

  const handleSendMessage = async (customMessage = null) => {
    const textToSend = customMessage || chatInput
    if (!textToSend.trim()) return

    setChatMessages(prev => [...prev, { sender: 'user', text: textToSend }])
    if (!customMessage) setChatInput('')
    setIsChatLoading(true)

    const activeUserName = currentUser?.name || currentUser?.email?.split('@')[0] || null;

    try {
      const response = await fetch(`${API_URL}/chat/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend, user_name: activeUserName })
      })

      if (!response.ok) {
        setChatMessages(prev => [...prev, { sender: 'bot', text: "Signal lost. Check backend logs." }])
        setIsChatLoading(false)
        return
      }

      setIsChatLoading(false)
      setChatMessages(prev => [...prev, { sender: 'bot', text: "" }])
      
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let done = false
      let accumulatedText = ""

      while (!done) {
        const { value, done: readerDone } = await reader.read()
        done = readerDone
        if (value) {
          accumulatedText += decoder.decode(value, { stream: true })
          setChatMessages(prev => {
            const newMsgs = [...prev]
            newMsgs[newMsgs.length - 1].text = accumulatedText
            return newMsgs
          })
        }
      }
    } catch (err) {
      setChatMessages(prev => [...prev, { sender: 'bot', text: "Network connection error with AI server." }])
      setIsChatLoading(false)
    }
  }

  const fetchWishlist = async () => {
    try {
      const response = await fetch(`${API_URL}/wishlist`, { headers: { 'Authorization': `Bearer ${token}` }})
      if (response.ok) {
        const data = await response.json();
        setWishlist(data.map(item => item.product_id));
      }
    } catch (err) { console.error(err) }
  }

  // --- ACTION GATES (Intercept Guests) ---
  const handleToggleWishlist = async (productId) => {
    if (!token) {
      showToast("PLEASE LOG IN TO SAVE ITEMS");
      navigate('/login');
      return;
    }
    const isSaved = wishlist.includes(productId);
    setIsLoading(true);
    try {
      if (isSaved) {
        const res = await fetch(`${API_URL}/wishlist/${productId}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` }});
        if (res.ok) {
          setWishlist(prev => prev.filter(id => id !== productId));
          showToast("REMOVED FROM VAULT");
        }
      } else {
        const res = await fetch(`${API_URL}/wishlist`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ product_id: productId })
        });
        if (res.ok) {
          setWishlist(prev => [...prev, productId]);
          showToast("ADDED TO VAULT 🖤");
        }
      }
    } catch (err) { console.error(err) }
    setIsLoading(false);
  }

  const handleAddToCart = async (productId, productName, sizeName = null) => {
    if (!token) {
      showToast("PLEASE LOG IN TO SECURE ITEMS");
      navigate('/login');
      return;
    }
    setIsLoading(true)
    const response = await fetch(`${API_URL}/cart`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ product_id: productId, quantity: 1, size_name: sizeName }) 
    })
    if (response.ok) {
      setCartCount(prev => prev + 1); 
      showToast(`ADDED: ${productName} ${sizeName ? `[${sizeName}]` : ''}`);
      if (isCartOpen) fetchCartItems()
    } else {
      const errorData = await response.json(); alert(`Error: ${errorData.detail}`)
    }
    setIsLoading(false)
  }

  const openCartAndFetchItems = () => { 
    if (!token) {
      showToast("PLEASE LOG IN TO VIEW BAG");
      navigate('/login');
      return;
    }
    setIsCartOpen(true); 
    fetchCartItems(); 
  }

  const goToAccount = () => { 
    if (token) {
      Promise.all([fetchOrders(), fetchAddresses(), fetchWishlist()]);
      navigate('/account'); 
    } else {
      navigate('/login');
    }
  }

  // --- CORE DATA FETCHING ---
  const fetchCartItems = async () => {
    const response = await fetch(`${API_URL}/cart`, { headers: { 'Authorization': `Bearer ${token}` }})
    if (response.ok) setCartItems(await response.json())
  }

  const handleUpdateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) return
    const response = await fetch(`${API_URL}/cart/${productId}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ quantity: newQuantity })
    })
    if (response.ok) fetchCartItems()
  }

  const handleRemoveItem = async (productId) => {
    const response = await fetch(`${API_URL}/cart/${productId}`, {
      method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` }
    })
    if (response.ok) { fetchCartItems(); setCartCount(prev => Math.max(0, prev - 1)); }
  }

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;
    setIsLoading(true);

    try {
      const orderRes = await fetch(`${API_URL}/payments/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!orderRes.ok) {
        const err = await orderRes.json();
        throw new Error(err.detail || "Failed to create payment order");
      }

      const orderData = await orderRes.json();

      const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "VOLT LABEL",
        description: "Official Drop Order",
        order_id: orderData.razorpay_order_id,
        handler: async function (response) {
          setIsLoading(true);
          const verifyRes = await fetch(`${API_URL}/payments/verify`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            })
          });

          if (verifyRes.ok) {
            setCartItems([]);
            setCartCount(0);
            setIsCartOpen(false);
            showToast("PAYMENT SUCCESSFUL & ORDER SECURED! ⚡");
            fetchOrders();
          } else {
            const err = await verifyRes.json();
            alert(`Payment verification failed: ${err.detail}`);
          }
          setIsLoading(false);
        },
        prefill: {
          name: currentUser?.name || "Client",
          email: currentUser?.email || email,
        },
        theme: {
          color: "#000000"
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (err) {
      alert(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAddresses = async () => {
    try {
      const response = await fetch(`${API_URL}/addresses`, { headers: { 'Authorization': `Bearer ${token}` }})
      if (response.ok) setAddresses(await response.json())
    } catch (err) { console.error(err) }
  }

  const submitAddress = async (e) => {
    e.preventDefault(); setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/addresses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ 
          street_address: newStreet, 
          city: newCity, 
          state: newState, 
          pincode: newPincode,
          is_default: addresses.length === 0
        })
      });
      if (response.ok) {
        showToast("ADDRESS SECURED! ⚡");
        fetchAddresses();
        setShowAddressForm(false);
        setNewStreet(''); setNewCity(''); setNewState(''); setNewPincode('');
      } else {
        const err = await response.json(); alert(`Error: ${err.detail}`);
      }
    } catch(err) { console.error(err) }
    setIsLoading(false);
  }

  const fetchOrders = async () => {
    try {
      const response = await fetch(`${API_URL}/orders`, { headers: { 'Authorization': `Bearer ${token}` }})
      if (response.ok) setOrders(await response.json())
    } catch (err) { console.error(err) }
  }

  const handleOpenReviews = async (product) => {
    setActiveReviewProduct(product); setReviewModalOpen(true); setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/reviews/${product.id}`)
      if (response.ok) setProductReviews(await response.json())
    } catch (err) { console.error("Error fetching reviews", err) }
    setIsLoading(false)
  }

  const handleSubmitReview = async (e) => {
    e.preventDefault(); setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/reviews`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ product_id: activeReviewProduct.id, rating: newReviewRating, comment: newReviewText })
      })
      if (response.ok) {
        setNewReviewText(''); setNewReviewRating(5);
        handleOpenReviews(activeReviewProduct); 
        showToast("REVIEW POSTED! ⚡");
      } else {
        const err = await response.json(); alert(`Error: ${err.detail}`);
      }
    } catch (err) { console.error(err) }
    setIsLoading(false)
  }

  const handleCreateProduct = async (e) => {
    e.preventDefault(); setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          name: newProdName,
          price: parseInt(newProdPrice),
          stock: parseInt(newProdStock),
          category_id: parseInt(newProdCat),
          brand_id: parseInt(newProdBrand),
          sizes: newProdSizes
        })
      });
      if (response.ok) {
        showToast("PRODUCT ADDED TO DATABASE!");
        setNewProdName(''); setNewProdPrice(''); setNewProdStock(''); setNewProdCat(''); setNewProdBrand('');
        setNewProdSizes([]); 
        setSortOption('newest'); 
      } else {
        const err = await response.json(); alert(`Admin Error: ${err.detail}`);
      }
    } catch(err) { console.error(err) }
    setIsLoading(false);
  }

  return (
    <div>
      {isLoading && (
        <div className="mono" style={{ position: 'fixed', top: 0, left: 0, width: '100%', background: 'var(--lime)', color: 'var(--black)', textAlign: 'center', padding: '5px', zIndex: 10000, fontWeight: 'bold', fontSize: '12px' }}>
          [ PROCESSING NETWORK REQUEST... ]
        </div>
      )}

      <div className="marquee">
        <div className="marquee-track">
          <span>         </span><span>★ NEW DROP EVERY FRIDAY</span><span>★ FREE SHIPPING OVER ₹3,000</span><span>★ LIMITED RUN — RESTOCK NEVER GUARANTEED</span><span>★ NEW DROP EVERY FRIDAY</span><span>★ FREE SHIPPING OVER ₹3,000</span>
        </div>
      </div>

      <nav className="navbar">
        <div className="logo bebas" style={{cursor: 'pointer'}} onClick={() => navigate('/')}>
          VOLT<span style={{color: 'var(--lime)'}}>.</span>
        </div>
        <ul className="nav-links">
          <li onClick={() => navigate('/')}>Home</li>
          <li onClick={() => navigate('/shop')}>Shop</li>
          <li onClick={() => navigate('/blockcraft')} style={{color: 'var(--lime)', fontFamily: '"Press Start 2P", monospace', fontSize: '10px', cursor: 'pointer'}}>Blockcraft</li>
          {currentUser?.is_admin && (
            <li onClick={() => navigate('/admin')} style={{color: 'var(--lime)'}}>Command Center</li>
          )}
        </ul>
        <div className="nav-icons">
          {/* DYNAMIC NAVBAR BUTTONS */}
          <button className="link-btn" onClick={goToAccount}>{token ? 'Account' : 'Login'}</button>
          <button className="link-btn" style={{color: 'var(--lime)'}} onClick={openCartAndFetchItems}>Cart ({cartCount})</button>
        </div>
      </nav>

      <Routes>
        <Route path="/login" element={
          <div className="login-container" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="login-box">
              <h2 className="bebas" style={{fontSize: '3rem', color: 'var(--lime)', marginBottom: '10px'}}>VOLT.</h2>
              <p className="mono" style={{textAlign: 'center', marginBottom: '30px', color: 'var(--grey)'}}>PORTAL LOGIN</p>
              {error && <div className="error-msg">{error}</div>}
              <form onSubmit={handleLogin}>
                <div className="form-group"><label>Email</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
                <div className="form-group"><label>Password</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
                <button type="submit" className="hero-btn" style={{width: '100%'}} disabled={isLoading}>
                  {isLoading ? "PROCESSING..." : "ENTER PLATFORM"}
                </button>
              </form>
            </div>
          </div>
        } />

        <Route path="/" element={
          <>
            <section 
              className="hero" 
              style={{
                position: 'relative',
                padding: '100px 5%',
                minHeight: '70vh',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                borderBottom: '1px solid #232323',
                overflow: 'hidden'
              }}
            >
              {/* --- SMOOTH FADE BACKGROUND LAYERS --- */}
              {heroBackgrounds.map((bg, index) => (
                <div
                  key={index}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundImage: `linear-gradient(to bottom, rgba(13,13,13,0.6), rgba(13,13,13,0.95)), url(${bg})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    opacity: index === heroBgIndex ? 1 : 0,
                    transition: 'opacity 1.5s ease-in-out',
                    zIndex: 1
                  }}
                />
              ))}

              {/* --- HERO FOREGROUND CONTENT --- */}
              <div style={{ position: 'relative', zIndex: 2, width: '100%', textAlign: 'center' }}>
                <DropTimer targetDate="2026-10-31T21:00:00" />
                <h1 className="bebas" style={{ textShadow: '0 4px 20px rgba(0,0,0,0.8)' }}>
                  WEAR IT <span style={{color: 'transparent', WebkitTextStroke: '2px var(--white)'}}>LOUD</span>
                </h1>
                <p className="mono" style={{ margin: '0 auto', maxWidth: '600px', color: '#c9c9c2', fontSize: '13px', lineHeight: '1.6' }}>
                  Heavyweight fabrics, boxy fits, zero filler. Every drop is capped — once it's sold, it's gone for good.
                </p>
                <button className="hero-btn mono" onClick={() => navigate('/shop')} style={{ marginTop: '30px', boxShadow: '0 0 20px rgba(207, 255, 61, 0.2)' }}>
                  Shop The Drop
                </button>
              </div>
            </section>

            <div className="section-header">
              <h2 className="bebas" style={{margin: 0}}>NEW ARRIVALS</h2>
              <button className="view-all-btn mono" onClick={() => navigate('/shop')}>VIEW ALL</button>
            </div>
            <div className="horizontal-scroller hide-scroll">
              {isLoading ? (
                <>
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </>
              ) : (
                products.slice(20, 26).map(p => <ProductCard key={p.id} product={p} handleAddToCart={handleAddToCart} handleOpenReviews={handleOpenReviews} wishlist={wishlist} handleToggleWishlist={handleToggleWishlist} />)
              )}
            </div>

            <div className="section-header">
              <h2 className="bebas" style={{margin: 0}}>BEST SELLERS</h2>
              <button className="view-all-btn mono" onClick={() => navigate('/shop')}>VIEW ALL</button>
            </div>
            <div className="horizontal-scroller hide-scroll">
              {isLoading ? (
                <>
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </>
              ) : (
                products.slice(25, 30).map(p => <ProductCard key={p.id} product={p} handleAddToCart={handleAddToCart} handleOpenReviews={handleOpenReviews} wishlist={wishlist} handleToggleWishlist={handleToggleWishlist} />)
              )}
            </div>

            <div className="section-header" style={{ marginTop: '20px' }}>
              <h2 className="bebas" style={{ margin: 0 }}>SHOP BY CATEGORY</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', padding: '0 5% 40px' }}>
              {categories.map(cat => (
                <div 
                  key={cat.id} 
                  onClick={() => { setSelectedCategory(cat.id); navigate('/shop'); }} 
                  style={{ background: '#1c1c1c', padding: '50px 20px', textAlign: 'center', cursor: 'pointer', border: '1px solid #232323', transition: '0.3s' }} 
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--lime)'} 
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = '#232323'}
                >
                  <h3 className="bebas" style={{ fontSize: '35px', margin: 0, letterSpacing: '2px', color: 'var(--white)' }}>{cat.name}</h3>
                </div>
              ))}
            </div>

            <section className="gallery" style={{ borderTop: '1px solid #232323', paddingTop: '40px', marginTop: '40px' }}>
              <div className="section-header" style={{padding: '0 5% 20px 5%'}}>
                <h2 className="bebas" style={{ margin: 0, fontSize: '40px' }}>ON THE STREET</h2>
                <span className="mono" style={{color: 'var(--lime)', fontSize: '12px', fontWeight: 'bold'}}>#WEARVOLT</span>
              </div>
              
              <div className="gallery-grid">
                {Array.from({ length: 8 }).map((_, frameIndex) => {
                  const chunkSize = Math.floor(campaignImages.length / 8);
                  const myImages = campaignImages.slice(frameIndex * chunkSize, (frameIndex + 1) * chunkSize);
                  
                  if (myImages.length === 0) return null;
                  const activeIndex = slideTick % myImages.length;

                  return (
                    <div key={frameIndex} className={`campaign-frame g${frameIndex + 1}`}>
                      {myImages.map((imgUrl, imgIdx) => (
                        <img 
                          key={imgIdx} 
                          src={imgUrl} 
                          alt={`Volt Lifestyle ${frameIndex}-${imgIdx}`} 
                          className={imgIdx === activeIndex ? 'active' : ''} 
                          loading="lazy"
                          decoding="async"
                        />
                      ))}
                    </div>
                  );
                })}
              </div>
            </section>

            <div style={{ position: 'relative', width: '100%', height: '500px', backgroundColor: '#000', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <img src="https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&q=80&w=2000" alt="Editorial" loading="lazy" decoding="async" style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', opacity: '0.4' }} />
              <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: '20px' }}>
                <h2 className="bebas" style={{ fontSize: 'clamp(50px, 8vw, 90px)', margin: '0', letterSpacing: '2px', color: 'var(--white)' }}>THE MIDNIGHT EDITORIAL</h2>
                <p className="mono" style={{ color: 'var(--lime)', fontWeight: 'bold', fontSize: '14px', letterSpacing: '1px' }}>CURATED FITS. ZERO COMPROMISE.</p>
                <button className="hero-btn mono" style={{ marginTop: '30px' }} onClick={() => navigate('/shop')}>SHOP THE LOOK</button>
              </div>
            </div>

            <section className="values">
              <div className="values-grid">
                <div><h4>CAPPED RUNS</h4><p className="mono">Once a size sells out in a drop, it's gone. No restocks, no exceptions.</p></div>
                <div><h4>HEAVYWEIGHT ONLY</h4><p className="mono">Everything is built from fabric that can take a beating.</p></div>
                <div><h4>LIVE STOCK</h4><p className="mono">What you see here is what's actually on the shelf, in real time.</p></div>
              </div>
            </section>

            {/* --- SMART CULT SIGNUP (Hidden if logged in) --- */}
            {!token && (
              <div style={{ background: 'var(--black)', color: 'var(--white)', padding: '70px 5%', textAlign: 'center', borderBottom: '1px solid #232323' }}>
                <h2 className="bebas" style={{ fontSize: '60px', margin: '0 0 10px 0', letterSpacing: '1px' }}>JOIN THE CULT.</h2>
                <p className="mono" style={{ margin: '0 auto 30px auto', maxWidth: '450px', fontWeight: 'bold', fontSize: '13px', color: 'var(--grey)' }}>Create an account for early access to drops and exclusive archives.</p>
                {signupMessage && <div className="mono" style={{marginBottom: '20px', fontWeight: 'bold', background: 'var(--lime)', color: 'var(--black)', padding: '10px 20px', display: 'inline-block'}}>{signupMessage}</div>}
                <form onSubmit={handleSignup} style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', maxWidth: '800px', margin: '0 auto' }}>
                  <input type="text" placeholder="YOUR NAME" required value={signupName} onChange={e => setSignupName(e.target.value)} style={{ flex: 1, padding: '15px 20px', border: '2px solid #232323', background: 'transparent', color: 'var(--white)', fontFamily: 'JetBrains Mono', outline: 'none', minWidth: '150px' }} />
                  <input type="email" placeholder="EMAIL ADDRESS" required value={signupEmail} onChange={e => setSignupEmail(e.target.value)} style={{ flex: 1, padding: '15px 20px', border: '2px solid #232323', background: 'transparent', color: 'var(--white)', fontFamily: 'JetBrains Mono', outline: 'none', minWidth: '200px' }} />
                  <input type="password" placeholder="CREATE PASSWORD" required value={signupPassword} onChange={e => setSignupPassword(e.target.value)} style={{ flex: 1, padding: '15px 20px', border: '2px solid #232323', background: 'transparent', color: 'var(--white)', fontFamily: 'JetBrains Mono', outline: 'none', minWidth: '200px' }} />
                  <button type="submit" className="hero-btn" style={{ background: 'var(--lime)', color: 'var(--black)', border: 'none', padding: '15px 40px', fontWeight: 'bold', cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '1px', marginTop: 0 }} disabled={isLoading}>
                    {isLoading ? '...' : 'Sign Up'}
                  </button>
                </form>
              </div>
            )}
          </>
        } />

        <Route path="/shop" element={
          <section style={{padding: '40px 5%', maxWidth: '1320px', margin: '0 auto'}}>
            <h1 className="bebas" style={{fontSize: '50px', marginBottom: '20px'}}>ALL PRODUCTS</h1>
            <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', flexWrap: 'wrap' }}>
              <input type="text" placeholder="Search products..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ flex: 1, padding: '15px', borderRadius: '0', border: '1px solid #232323', backgroundColor: 'var(--panel)', color: 'var(--white)', fontSize: '1rem', outline: 'none', fontFamily: 'JetBrains Mono, monospace', minWidth: '220px' }} />
              <select className="sort-select" value={sortOption} onChange={(e) => setSortOption(e.target.value)}>
                <option value="name_asc">NAME: A-Z</option>
                <option value="newest">NEWEST LISTED</option>
                <option value="price_asc">PRICE: LOW TO HIGH</option>
                <option value="price_desc">PRICE: HIGH TO LOW</option>
              </select>
            </div>
            <div className="hide-scroll" style={{ display: 'flex', gap: '10px', paddingBottom: '10px', marginBottom: '10px' }}>
              <button onClick={() => setSelectedCategory(null)} style={{ padding: '8px 18px', border: '1px solid #232323', cursor: 'pointer', fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', textTransform: 'uppercase', backgroundColor: selectedCategory === null ? 'var(--lime)' : 'transparent', color: selectedCategory === null ? 'var(--black)' : 'var(--white)' }}>All</button>
              {categories.map(cat => <button key={cat.id} onClick={() => setSelectedCategory(cat.id)} style={{ padding: '8px 18px', border: '1px solid #232323', cursor: 'pointer', fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', textTransform: 'uppercase', backgroundColor: selectedCategory === cat.id ? 'var(--lime)' : 'transparent', color: selectedCategory === cat.id ? 'var(--black)' : 'var(--white)' }}>{cat.name}</button>)}
            </div>
            <div className="hide-scroll" style={{ display: 'flex', gap: '10px', paddingBottom: '20px', marginBottom: '20px' }}>
              <button onClick={() => setSelectedBrand(null)} style={{ padding: '8px 18px', border: '1px solid #232323', cursor: 'pointer', fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', textTransform: 'uppercase', backgroundColor: selectedBrand === null ? 'var(--lime)' : 'transparent', color: selectedBrand === null ? 'var(--black)' : 'var(--white)' }}>All Brands</button>
              {brands.map(brand => <button key={brand.id} onClick={() => setSelectedBrand(brand.id)} style={{ padding: '8px 18px', border: '1px solid #232323', cursor: 'pointer', fontFamily: 'JetBrains Mono, monospace', fontSize: '11px', textTransform: 'uppercase', backgroundColor: selectedBrand === brand.id ? 'var(--lime)' : 'transparent', color: selectedBrand === brand.id ? 'var(--black)' : 'var(--white)' }}>{brand.name}</button>)}
            </div>
            {isLoading ? (
              <ul className="product-grid">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </ul>
            ) : products.length === 0 ? (
              <p className="mono" style={{ textAlign: 'center', color: 'var(--grey)', margin: '40px 0' }}>No products match your selection.</p>
            ) : (
              <ul className="product-grid">
                {products.map(p => <ProductCard key={p.id} product={p} handleAddToCart={handleAddToCart} handleOpenReviews={handleOpenReviews} wishlist={wishlist} handleToggleWishlist={handleToggleWishlist} />)}
              </ul>
            )}
          </section>
        } />

        <Route path="/account" element={
          !token ? (
            <div style={{ padding: '100px 5%', textAlign: 'center', minHeight: '50vh' }}>
              <h2 className="bebas" style={{ fontSize: '40px' }}>PLEASE LOG IN</h2>
              <button className="hero-btn mono" onClick={() => navigate('/login')} style={{ marginTop: '20px' }}>GO TO LOGIN</button>
            </div>
          ) : (
            <section style={{padding: '40px 5%', maxWidth: '1320px', margin: '0 auto', minHeight: '60vh'}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '1px solid #232323', paddingBottom: '20px', marginBottom: '40px', flexWrap: 'wrap', gap: '20px'}}>
                <div>
                  <h1 className="bebas" style={{fontSize: '50px', margin: 0}}>COMMAND CENTER</h1>
                  <p className="mono" style={{color: 'var(--lime)', margin: '10px 0 0 0', fontSize: '13px', fontWeight: 'bold'}}>
                    WELCOME BACK, {currentUser?.name ? currentUser.name.toUpperCase() : (currentUser?.email ? currentUser.email.split('@')[0].toUpperCase() : 'USER')}
                  </p>
                </div>
                <button className="view-all-btn mono" onClick={handleLogout} style={{borderColor: '#ef4444', color: '#ef4444'}}>LOG OUT</button>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '40px' }}>
                
                <div>
                  <h3 className="bebas" style={{ fontSize: '24px', borderBottom: '1px solid #232323', paddingBottom: '10px', marginBottom: '20px' }}>PROFILE DETAILS</h3>
                  <div style={{ background: 'var(--panel)', padding: '20px', border: '1px solid #232323' }}>
                    <p className="mono" style={{ color: 'var(--grey)', fontSize: '11px', marginBottom: '5px' }}>REGISTERED NAME</p>
                    <p className="mono" style={{ fontSize: '14px', marginBottom: '15px' }}>{currentUser?.name || 'Not Provided'}</p>
                    <p className="mono" style={{ color: 'var(--grey)', fontSize: '11px', marginBottom: '5px' }}>ACCOUNT EMAIL</p>
                    <p className="mono" style={{ fontSize: '14px', marginBottom: '15px' }}>{currentUser?.email || email}</p>
                    <p className="mono" style={{ color: 'var(--grey)', fontSize: '11px', marginBottom: '5px' }}>ACCOUNT TYPE</p>
                    <p className="mono" style={{ fontSize: '14px', color: currentUser?.is_admin ? 'var(--lime)' : 'var(--white)' }}>
                      {currentUser?.is_admin ? 'ADMINISTRATOR' : 'STANDARD CLIENT'}
                    </p>
                  </div>
                  
                  <h3 className="bebas" style={{ fontSize: '24px', borderBottom: '1px solid #232323', paddingBottom: '10px', margin: '40px 0 20px' }}>SAVED ADDRESSES</h3>
                  <div style={{ background: 'var(--panel)', padding: '20px', border: '1px solid #232323' }}>
                    
                    {addresses.length === 0 && !showAddressForm ? (
                      <div style={{textAlign: 'center'}}>
                        <p className="mono" style={{ color: 'var(--grey)', fontSize: '13px' }}>No delivery coordinates saved.</p>
                        <button className="view-all-btn mono" style={{ marginTop: '10px' }} onClick={() => setShowAddressForm(true)}>+ ADD ADDRESS</button>
                      </div>
                    ) : (
                      <div style={{display: 'flex', flexDirection: 'column', gap: '15px'}}>
                        {addresses.map(addr => (
                          <div key={addr.id} style={{ border: '1px solid #232323', padding: '15px', position: 'relative' }}>
                            {addr.is_default && <span className="mono" style={{position: 'absolute', top: '15px', right: '15px', color: 'var(--black)', background: 'var(--lime)', padding: '2px 6px', fontSize: '10px', fontWeight: 'bold'}}>DEFAULT</span>}
                            <p className="mono" style={{ fontSize: '13px', margin: '0 0 5px 0', color: 'var(--white)' }}>{addr.street_address}</p>
                            <p className="mono" style={{ fontSize: '13px', color: 'var(--grey)', margin: '0' }}>{addr.city}, {addr.state} {addr.pincode}</p>
                          </div>
                        ))}
                        {!showAddressForm && (
                          <button className="view-all-btn mono" style={{ marginTop: '10px', width: 'fit-content' }} onClick={() => setShowAddressForm(true)}>+ ADD NEW</button>
                        )}
                      </div>
                    )}

                    {showAddressForm && (
                      <form onSubmit={submitAddress} style={{ marginTop: addresses.length > 0 ? '20px' : '0', borderTop: addresses.length > 0 ? '1px dashed #232323' : 'none', paddingTop: addresses.length > 0 ? '20px' : '0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <input type="text" placeholder="Street Address / Flat No." required value={newStreet} onChange={e => setNewStreet(e.target.value)} style={{ padding: '12px', background: 'var(--black)', color: 'white', border: '1px solid #232323', outline: 'none', fontFamily: 'JetBrains Mono' }} />
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <input type="text" placeholder="City (e.g. Nellore)" required value={newCity} onChange={e => setNewCity(e.target.value)} style={{ flex: 1, padding: '12px', background: 'var(--black)', color: 'white', border: '1px solid #232323', outline: 'none', fontFamily: 'JetBrains Mono' }} />
                          <input type="text" placeholder="State (e.g. Andhra Pradesh)" required value={newState} onChange={e => setNewState(e.target.value)} style={{ flex: 1, padding: '12px', background: 'var(--black)', color: 'white', border: '1px solid #232323', outline: 'none', fontFamily: 'JetBrains Mono' }} />
                        </div>
                        <input type="text" placeholder="Pincode (e.g. 524001)" required value={newPincode} onChange={e => setNewPincode(e.target.value)} style={{ padding: '12px', background: 'var(--black)', color: 'white', border: '1px solid #232323', outline: 'none', fontFamily: 'JetBrains Mono' }} />
                        <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                          <button type="submit" className="hero-btn" style={{ flex: 1, margin: 0, padding: '12px' }} disabled={isLoading}>
                            {isLoading ? 'SAVING...' : 'SAVE ADDRESS'}
                          </button>
                          <button type="button" className="view-all-btn mono" style={{ flex: 1, borderColor: '#ef4444', color: '#ef4444' }} onClick={() => setShowAddressForm(false)}>CANCEL</button>
                        </div>
                      </form>
                    )}
                  </div>

                  <h3 className="bebas" style={{ fontSize: '24px', borderBottom: '1px solid #232323', paddingBottom: '10px', margin: '40px 0 20px' }}>THE VAULT</h3>
                  <div style={{ background: 'var(--panel)', padding: '20px', border: '1px solid #232323' }}>
                    {wishlist.length === 0 ? (
                      <p className="mono" style={{ textAlign: 'center', color: 'var(--grey)', fontSize: '13px' }}>Your vault is empty.</p>
                    ) : (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '15px' }}>
                        {wishlist.map(pid => {
                          const rp = products.find(p => p.id === pid);
                          if (!rp) return null;
                          return (
                            <div key={pid} style={{ border: '1px solid #232323', padding: '10px', textAlign: 'center', position: 'relative' }}>
                              <img src={rp.images?.[0]?.image_url || 'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&q=80&w=200'} alt={rp.name} loading="lazy" decoding="async" style={{ width: '100%', height: '120px', objectFit: 'cover', marginBottom: '10px' }} />
                              <p className="mono" style={{ fontSize: '10px', color: 'var(--white)', margin: '0 0 5px 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{rp.name}</p>
                              <p className="mono" style={{ fontSize: '12px', color: 'var(--lime)', margin: '0 0 10px 0' }}>₹{rp.price}</p>
                              <button onClick={() => handleToggleWishlist(pid)} className="mono" style={{ fontSize: '9px', background: 'none', border: '1px solid #ef4444', color: '#ef4444', padding: '3px 8px', cursor: 'pointer' }}>REMOVE</button>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ gridColumn: 'span 2' }}>
                  <h3 className="bebas" style={{ fontSize: '24px', borderBottom: '1px solid #232323', paddingBottom: '10px', marginBottom: '20px' }}>ORDER ARCHIVES</h3>
                  {orders.length === 0 ? <p className="mono" style={{ textAlign: 'center', color: 'var(--grey)', margin: '40px 0' }}>No past drops secured yet.</p> : (
                    <div style={{display: 'flex', flexDirection: 'column', gap: '20px'}}>
                      {orders.map((order, index) => {
                        const orderTotal = (order.items || []).reduce((sum, item) => {
                          const rp = products.find(p => p.id === item.product_id)
                          return sum + (rp ? rp.price * item.quantity : 0)
                        }, 0)
                        return (
                          <div key={order.id || index} style={{background: 'var(--panel)', border: '1px solid #232323', padding: '25px'}}>
                            <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #232323', paddingBottom: '15px', marginBottom: '15px', flexWrap: 'wrap', gap: '10px'}}>
                              <div>
                                <span className="bebas" style={{color: 'var(--white)', fontSize: '26px', letterSpacing: '1px'}}>ORDER #{order.id}</span>
                                <div className="mono" style={{color: 'var(--grey)', fontSize: '11px', marginTop: '5px'}}>{new Date(order.created_at || Date.now()).toLocaleString()}</div>
                              </div>
                              <div className="mono" style={{ color: 'var(--black)', background: 'var(--lime)', padding: '4px 10px', fontSize: '11px', fontWeight: 'bold', height: 'fit-content' }}>
                                STATUS: PROCESSING
                              </div>
                            </div>
                            <div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
                              {(order.items || []).map(item => {
                                const rp = products.find(p => p.id === item.product_id)
                                return (
                                  <div key={item.id} style={{display: 'flex', justifyContent: 'space-between'}} className="mono">
                                    <span style={{fontSize: '14px', color: 'var(--grey)'}}>
                                      {item.quantity}x {rp ? rp.name : `Product ID ${item.product_id}`} {item.size_name && <span style={{color: 'var(--lime)'}}> [{item.size_name}]</span>}
                                    </span>
                                    <span style={{color: 'var(--white)'}}>₹{rp ? rp.price * item.quantity : 0}</span>
                                  </div>
                                )
                              })}
                            </div>
                            <div className="bebas" style={{textAlign: 'right', marginTop: '20px', paddingTop: '15px', borderTop: '1px dashed #232323', fontSize: '28px'}}>
                              TOTAL: <span style={{color: 'var(--lime)', marginLeft: '15px'}}>₹{orderTotal}</span>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )
        } />

        <Route path="/admin" element={
          (!token || !currentUser?.is_admin) ? (
            <div style={{ padding: '100px 5%', textAlign: 'center', minHeight: '50vh' }}>
              <h2 className="bebas" style={{ color: '#ef4444', fontSize: '50px' }}>ACCESS DENIED</h2>
              <p className="mono" style={{ color: 'var(--grey)' }}>You do not have clearance for this terminal.</p>
            </div>
          ) : (
            <section style={{padding: '40px 5%', maxWidth: '1320px', margin: '0 auto', minHeight: '60vh'}}>
              <div style={{borderBottom: '1px solid #232323', paddingBottom: '20px', marginBottom: '40px'}}>
                <h1 className="bebas" style={{fontSize: '50px', margin: 0, color: 'var(--lime)'}}>COMMAND CENTER</h1>
                <p className="mono" style={{color: 'var(--grey)', margin: '10px 0 0 0', fontSize: '13px'}}>SECURE STORE MANAGEMENT</p>
              </div>

              <div style={{ background: 'var(--panel)', border: '1px solid #232323', padding: '30px', maxWidth: '600px' }}>
                <h2 className="bebas" style={{ fontSize: '30px', marginBottom: '20px' }}>ADD NEW PRODUCT</h2>
                <form onSubmit={handleCreateProduct} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div style={{display: 'flex', flexDirection: 'column', gap: '5px'}}>
                    <label className="mono" style={{fontSize: '11px', color: 'var(--grey)'}}>PRODUCT NAME</label>
                    <input type="text" required value={newProdName} onChange={e => setNewProdName(e.target.value)} style={{ padding: '12px', background: 'var(--black)', color: 'white', border: '1px solid #232323', outline: 'none', fontFamily: 'JetBrains Mono' }} />
                  </div>
                  
                  <div style={{display: 'flex', gap: '15px'}}>
                    <div style={{display: 'flex', flexDirection: 'column', gap: '5px', flex: 1}}>
                      <label className="mono" style={{fontSize: '11px', color: 'var(--grey)'}}>PRICE (₹)</label>
                      <input type="number" required value={newProdPrice} onChange={e => setNewProdPrice(e.target.value)} style={{ padding: '12px', background: 'var(--black)', color: 'white', border: '1px solid #232323', outline: 'none', fontFamily: 'JetBrains Mono' }} />
                    </div>
                    <div style={{display: 'flex', flexDirection: 'column', gap: '5px', flex: 1}}>
                      <label className="mono" style={{fontSize: '11px', color: 'var(--grey)'}}>INITIAL STOCK</label>
                      <input type="number" required value={newProdStock} onChange={e => setNewProdStock(e.target.value)} style={{ padding: '12px', background: 'var(--black)', color: 'white', border: '1px solid #232323', outline: 'none', fontFamily: 'JetBrains Mono' }} />
                    </div>
                  </div>

                  <div style={{display: 'flex', gap: '15px'}}>
                    <div style={{display: 'flex', flexDirection: 'column', gap: '5px', flex: 1}}>
                      <label className="mono" style={{fontSize: '11px', color: 'var(--grey)'}}>CATEGORY</label>
                      <select required value={newProdCat} onChange={e => setNewProdCat(e.target.value)} style={{ padding: '12px', background: 'var(--black)', color: 'white', border: '1px solid #232323', outline: 'none', fontFamily: 'JetBrains Mono' }}>
                        <option value="">SELECT...</option>
                        {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                      </select>
                    </div>
                    <div style={{display: 'flex', flexDirection: 'column', gap: '5px', flex: 1}}>
                      <label className="mono" style={{fontSize: '11px', color: 'var(--grey)'}}>BRAND</label>
                      <select required value={newProdBrand} onChange={e => setNewProdBrand(e.target.value)} style={{ padding: '12px', background: 'var(--black)', color: 'white', border: '1px solid #232323', outline: 'none', fontFamily: 'JetBrains Mono' }}>
                        <option value="">SELECT...</option>
                        {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                      </select>
                    </div>
                  </div>

                  <div style={{ border: '1px dashed #232323', padding: '15px', marginTop: '10px' }}>
                    <label className="mono" style={{fontSize: '11px', color: 'var(--lime)', display: 'block', marginBottom: '10px'}}>ADD SIZES (OPTIONAL)</label>
                    
                    {newProdSizes.length > 0 && (
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '15px' }}>
                        {newProdSizes.map((s, idx) => (
                          <div key={idx} className="mono" style={{ background: '#111', border: '1px solid #333', padding: '5px 10px', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span>{s.size_name}: {s.stock}</span>
                            <button type="button" onClick={() => setNewProdSizes(prev => prev.filter((_, i) => i !== idx))} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}>✕</button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: '10px' }}>
                      <input type="text" placeholder="Size (e.g. XL)" value={tempSizeName} onChange={e => setTempSizeName(e.target.value)} style={{ padding: '8px', background: 'var(--black)', color: 'white', border: '1px solid #232323', outline: 'none', fontFamily: 'JetBrains Mono', width: '100px' }} />
                      <input type="number" placeholder="Stock" value={tempSizeStock} onChange={e => setTempSizeStock(e.target.value)} style={{ padding: '8px', background: 'var(--black)', color: 'white', border: '1px solid #232323', outline: 'none', fontFamily: 'JetBrains Mono', width: '100px' }} />
                      <button type="button" onClick={() => {
                        if (tempSizeName && tempSizeStock) {
                          setNewProdSizes(prev => [...prev, { size_name: tempSizeName.toUpperCase(), stock: parseInt(tempSizeStock) }]);
                          setTempSizeName(''); setTempSizeStock('');
                        }
                      }} style={{ background: '#232323', color: 'white', border: 'none', padding: '0 15px', fontFamily: 'JetBrains Mono', cursor: 'pointer' }}>ADD</button>
                    </div>
                  </div>

                  <button type="submit" className="hero-btn" style={{ marginTop: '20px' }} disabled={isLoading}>
                    {isLoading ? 'PROCESSING...' : 'PUBLISH TO STORE'}
                  </button>
                </form>
              </div>
            </section>
          )
        } />

        <Route path="/blockcraft" element={<Blockcraft />} />

      </Routes>

      <button 
        className="chat-widget-btn" 
        onClick={() => setIsChatOpen(!isChatOpen)}
        title="AI Concierge"
      >
        {isChatOpen ? '✕' : '⚡'}
      </button>

      {isChatOpen && (
        <div className="chat-modal-window">
          <div className="chat-modal-header">
            <div>
              <span className="bebas" style={{ fontSize: '20px', color: 'var(--lime)', letterSpacing: '1px' }}>VOLT CONCIERGE</span>
              <div className="mono" style={{ fontSize: '9px', color: 'var(--grey)' }}>AI STYLIST & INVENTORY TERMINAL</div>
            </div>
            <button onClick={() => setIsChatOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--white)', fontSize: '16px', cursor: 'pointer' }}>✕</button>
          </div>

          <div className="chat-messages-area hide-scroll">
            {chatMessages.map((msg, idx) => {
              if (msg.sender === 'bot' && msg.text === '' && isChatLoading) return null;
              
              return (
                <div key={idx} className={`chat-bubble mono ${msg.sender}`}>
                  {msg.sender === 'bot' ? (
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                  ) : (
                    msg.text
                  )}
                </div>
              )
            })}
            {isChatLoading && (
              <div className="chat-bubble bot mono" style={{ color: 'var(--lime)' }}>
                {loadingPhrases[loadingTextIdx]}
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          <div className="chat-chips-container hide-scroll">
            <button className="chat-chip mono" onClick={() => handleSendMessage("What are your best oversized shirts?")}>Oversized Tees</button>
            <button className="chat-chip mono" onClick={() => handleSendMessage("What is your shipping policy?")}>Shipping Policy</button>
            <button className="chat-chip mono" onClick={() => handleSendMessage("Recommend an outfit under ₹2000")}>Under ₹2000</button>
          </div>

          <form className="chat-input-row" onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}>
            <input 
              type="text" 
              placeholder="Ask about fits, stock, drops..." 
              value={chatInput} 
              onChange={(e) => setChatInput(e.target.value)}
              className="mono"
            />
            <button type="submit" className="mono" disabled={isChatLoading}>SEND</button>
          </form>
        </div>
      )}

      <footer>
        <div className="footer-grid">
          <div><div className="logo bebas" style={{fontSize: '30px', color: 'var(--white)', marginBottom: '16px'}}>VOLT<span style={{color: 'var(--lime)'}}>.</span></div><p className="mono">Independent streetwear label. Small runs, loud statements, no restocks.</p></div>
          <div className="footer-col"><h5>Shop</h5><ul className="mono"><li onClick={() => navigate('/shop')}>Shirts</li><li onClick={() => navigate('/shop')}>Pants</li><li onClick={() => navigate('/shop')}>Innerwear</li><li onClick={() => navigate('/shop')}>Accessories</li></ul></div>
          <div className="footer-col"><h5>Info</h5><ul className="mono"><li>Size Guide</li><li>Shipping</li><li>Returns</li></ul></div>
          <div className="footer-col"><h5>Follow</h5><ul className="mono"><li>Instagram</li><li>Discord</li></ul></div>
        </div>
        <div className="footer-bottom"><span>&copy; {new Date().getFullYear()} VOLT LABEL</span><span>PRIVACY / TERMS</span></div>
      </footer>

      {isCartOpen && (
        <>
          <div onClick={() => setIsCartOpen(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 9998 }} />
          <div style={{ position: 'fixed', top: 0, right: 0, width: '380px', height: '100vh', background: 'var(--black)', zIndex: 9999, borderLeft: '1px solid #232323', padding: '30px', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #232323', paddingBottom: '15px', marginBottom: '20px' }}>
              <h2 className="bebas" style={{ margin: 0, fontSize: '30px' }}>YOUR BAG</h2>
              <button onClick={() => setIsCartOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--white)' }}>✕</button>
            </div>
            {cartItems.length === 0 ? <p className="mono" style={{ textAlign: 'center', color: 'var(--grey)', marginTop: '50px' }}>Your bag is empty.</p> : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {cartItems.map((item, index) => {
                  const rp = products.find(p => p.id === item.product_id)
                  const displayPrice = rp ? rp.price * item.quantity : 0
                  return (
                    <div key={index} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #232323', paddingBottom: '15px' }}>
                      <div>
                        <strong style={{fontSize: '14px'}}>
                          {rp ? rp.name : `ID: ${item.product_id}`}
                          {item.size_name && <span style={{ color: 'var(--lime)', marginLeft: '8px' }}>[{item.size_name}]</span>}
                        </strong>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
                          <button onClick={() => handleUpdateQuantity(item.product_id, item.quantity - 1)} style={{ padding: '2px 8px', border: '1px solid #232323', background: 'var(--panel)', color: 'var(--white)', cursor: 'pointer' }}>-</button>
                          <span className="mono" style={{ fontSize: '12px' }}>{item.quantity}</span>
                          <button onClick={() => handleUpdateQuantity(item.product_id, item.quantity + 1)} style={{ padding: '2px 8px', border: '1px solid #232323', background: 'var(--panel)', color: 'var(--white)', cursor: 'pointer' }}>+</button>
                          <button onClick={() => handleRemoveItem(item.product_id)} className="mono" style={{ marginLeft: '10px', fontSize: '10px', color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>REMOVE</button>
                        </div>
                      </div>
                      <div className="mono" style={{ fontWeight: 'bold', color: 'var(--lime)' }}>₹{displayPrice}</div>
                    </div>
                  )
                })}
                <div className="bebas" style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '15px', marginTop: '10px', fontSize: '24px', letterSpacing: '1px' }}>
                  <span>SUBTOTAL</span><span style={{color: 'var(--lime)'}}>₹{cartItems.reduce((total, item) => { const rp = products.find(p => p.id === item.product_id); return total + (rp ? rp.price * item.quantity : 0) }, 0)}</span>
                </div>
                <button className="hero-btn" onClick={handleCheckout} style={{ marginTop: '15px', width: '100%' }}>Proceed to Checkout</button>
              </div>
            )}
          </div>
        </>
      )}

      {reviewModalOpen && activeReviewProduct && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 9998, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'var(--panel)', border: '1px solid var(--lime)', width: '90%', maxWidth: '500px', padding: '30px', maxHeight: '80vh', overflowY: 'auto', position: 'relative' }}>
            <button onClick={() => setReviewModalOpen(false)} style={{ position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', color: 'white', fontSize: '20px', cursor: 'pointer' }}>✕</button>
            <h2 className="bebas" style={{ fontSize: '30px', color: 'var(--lime)', margin: '0 0 5px 0' }}>REVIEWS</h2>
            <p className="mono" style={{ color: 'var(--grey)', fontSize: '12px', margin: '0 0 20px 0', textTransform: 'uppercase' }}>{activeReviewProduct.name}</p>
            
            <div style={{ marginBottom: '30px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
              {productReviews.length === 0 ? (
                <p className="mono" style={{ color: 'var(--grey)' }}>No reviews yet. Be the first to drop one.</p>
              ) : (
                productReviews.map(rev => (
                  <div key={rev.id} style={{ borderBottom: '1px solid #232323', paddingBottom: '10px' }}>
                    <div style={{ color: 'var(--lime)', letterSpacing: '2px' }}>
                      {"★".repeat(rev.rating)}{"☆".repeat(5 - rev.rating)}
                    </div>
                    <p className="mono" style={{ fontSize: '13px', margin: '8px 0 0 0', lineHeight: '1.5' }}>"{rev.comment}"</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSubmitReview} style={{ display: 'flex', flexDirection: 'column', gap: '10px', borderTop: '1px solid #232323', paddingTop: '20px' }}>
              <h3 className="bebas" style={{ fontSize: '24px', margin: '0 0 5px 0' }}>DROP A REVIEW</h3>
              <select 
                value={newReviewRating} 
                onChange={e => setNewReviewRating(Number(e.target.value))} 
                style={{ padding: '12px', background: 'var(--black)', color: 'white', border: '1px solid #232323', fontFamily: 'JetBrains Mono', outline: 'none' }}
              >
                <option value={5}>5 STARS - FLAWLESS</option>
                <option value={4}>4 STARS - SOLID</option>
                <option value={3}>3 STARS - MID</option>
                <option value={2}>2 STARS - NEEDS WORK</option>
                <option value={1}>1 STAR - TRASH</option>
              </select>
              <textarea 
                required 
                placeholder="YOUR THOUGHTS..." 
                value={newReviewText} 
                onChange={e => setNewReviewText(e.target.value)} 
                style={{ padding: '12px', background: 'var(--black)', color: 'white', border: '1px solid #232323', fontFamily: 'JetBrains Mono', minHeight: '80px', resize: 'none', outline: 'none' }}
              />
              <button type="submit" className="hero-btn" style={{ marginTop: '5px', width: '100%' }} disabled={isLoading}>
                {isLoading ? 'PROCESSING...' : 'SUBMIT REVIEW'}
              </button>
            </form>
          </div>
        </div>
      )}

      {toastMessage && <div className="toast-container">{toastMessage}</div>}
    </div>
  )
}

export default function AppWrapper() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}