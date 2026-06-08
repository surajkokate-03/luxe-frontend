import { useState, useEffect, useRef, useCallback } from "react";

// ─── API CONFIG ───────────────────────────────────────────────────────────────
const API = "http://localhost:5000/api";

function authHeaders() {
  const token = localStorage.getItem("luxe_token");
  return token ? { "Authorization": `Bearer ${token}`, "Content-Type": "application/json" } : { "Content-Type": "application/json" };
}

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API}${path}`, { ...options, headers: { ...authHeaders(), ...(options.headers || {}) } });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}

const COLORS = { bg:"#FAFAF8", dark:"#1a1a1a", mid:"#888", light:"#e8e8e0", sand:"#C4B9A8", cream:"#F5F3EE" };

// Placeholder image component using colored SVG gradients
function Img({ src, alt, style, className }) {
  const [loaded, setLoaded] = useState(false);
  const [err, setErr] = useState(false);
  const seed = (alt||"x").split("").reduce((a,c)=>a+c.charCodeAt(0),0);
  const hues = [200,30,160,280,50,10,320,180];
  const hue = hues[seed % hues.length];
  const fallback = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='800' height='1000'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='hsl(${hue},15%,88%)'/><stop offset='100%' stop-color='hsl(${hue},20%,72%)'/></linearGradient></defs><rect width='800' height='1000' fill='url(#g)'/><text x='400' y='480' font-family='serif' font-size='28' fill='hsl(${hue},15%,50%)' text-anchor='middle' dominant-baseline='middle' opacity='0.6'>${alt||""}</text></svg>`)}`;
  return (
    <img
      src={err ? fallback : src}
      alt={alt}
      style={style}
      className={className}
      onLoad={() => setLoaded(true)}
      onError={() => setErr(true)}
    />
  );
}

// Static product data kept as fallback; real data loaded from API
const FALLBACK_PRODUCTS = [
  { id:1, name:"Merino Wool Overcoat", price:485, originalPrice:620, category:"Outerwear", colors:["#1a1a1a","#8B7355","#C4B9A8"], sizes:["XS","S","M","L","XL"], rating:4.9, reviews:312, tag:"Bestseller",
    image:"https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600&q=80",
    gallery:["https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600&q=80","https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600&q=80","https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80"],
    desc:"Crafted from 100% extra-fine merino wool. A timeless silhouette built to last a lifetime." },
  { id:2, name:"Relaxed Linen Blazer", price:295, originalPrice:null, category:"Blazers", colors:["#E8DFD0","#1a1a1a","#6B8E8E"], sizes:["XS","S","M","L"], rating:4.7, reviews:198, tag:"New",
    image:"https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&q=80",
    gallery:["https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&q=80","https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?w=600&q=80","https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=600&q=80"],
    desc:"Lightweight linen construction, unlined for breathability with a relaxed modern drape." },
  { id:3, name:"Cashmere Turtleneck", price:195, originalPrice:240, category:"Knitwear", colors:["#C4B9A8","#1a1a1a","#8B7355","#E8DFD0"], sizes:["XS","S","M","L","XL"], rating:4.8, reviews:445, tag:"Bestseller",
    image:"https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&q=80",
    gallery:["https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&q=80","https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&q=80","https://images.unsplash.com/photo-1512327536842-5aa37d1ba3e3?w=600&q=80"],
    desc:"Pure Grade-A cashmere from Mongolia. Naturally soft, temperature-regulating, and built to endure." },
  { id:4, name:"Straight Leg Trousers", price:175, originalPrice:null, category:"Trousers", colors:["#1a1a1a","#C4B9A8","#4A4A4A"], sizes:["28","30","32","34","36"], rating:4.6, reviews:267, tag:"New",
    image:"https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&q=80",
    gallery:["https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&q=80","https://images.unsplash.com/photo-1542272454315-4c01d7abdf4a?w=600&q=80","https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&q=80"],
    desc:"Impeccably cut in a premium wool-blend. A tailored fit with contemporary proportions." },
  { id:5, name:"Silk Slip Dress", price:345, originalPrice:420, category:"Dresses", colors:["#C4B9A8","#1a1a1a","#8B7355"], sizes:["XS","S","M","L"], rating:4.9, reviews:189, tag:"Limited",
    image:"https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80",
    gallery:["https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80","https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600&q=80","https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&q=80"],
    desc:"Fluid 100% mulberry silk, bias-cut for a sensuous drape that moves beautifully." },
  { id:6, name:"Derby Leather Shoes", price:425, originalPrice:null, category:"Footwear", colors:["#1a1a1a","#6B4226"], sizes:["40","41","42","43","44","45"], rating:4.8, reviews:156, tag:"Classic",
    image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80",
    gallery:["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80","https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=600&q=80","https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&q=80"],
    desc:"Hand-crafted in Italy. Full-grain leather, leather sole, Goodyear welt construction." },
  { id:7, name:"Vegetable-Tan Tote", price:285, originalPrice:null, category:"Accessories", colors:["#C4B9A8","#1a1a1a","#8B7355"], sizes:["One Size"], rating:4.7, reviews:334, tag:"New",
    image:"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80",
    gallery:["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80","https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80","https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80"],
    desc:"Structured vegetable-tanned leather with suede lining. Develops a beautiful patina over time." },
  { id:8, name:"Herringbone Wool Scarf", price:125, originalPrice:160, category:"Accessories", colors:["#C4B9A8","#8B7355","#1a1a1a"], sizes:["One Size"], rating:4.9, reviews:521, tag:"Bestseller",
    image:"https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=600&q=80",
    gallery:["https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=600&q=80","https://images.unsplash.com/photo-1602573991155-21f0143c8a1a?w=600&q=80","https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=600&q=80"],
    desc:"200cm of fine Scottish wool in a classic herringbone weave. Naturally soft and enduring." },
];

// Helper: normalize product from API to match frontend shape
function normalizeProduct(p) {
  const rating = p.rating && typeof p.rating === "object" ? p.rating : {};
  return {
    id: p._id || p.id,
    name: p.name,
    price: p.price,
    originalPrice: p.originalPrice || null,
    category: p.category,
    colors: p.colors || ["#1a1a1a"],
    sizes: p.sizes || ["One Size"],
    rating: rating.average || (typeof p.rating === "number" ? p.rating : 0),
    reviews: rating.count || p.reviews || 0,
    tag: p.tag || null,
    image: (p.images && p.images[0]) || p.image || "",
    gallery: p.images || p.gallery || [p.image],
    desc: p.description || p.desc || "",
  };
}


const REVIEWS = [
  { name:"Sophie Laurent", loc:"Paris, France", rating:5, text:"The quality simply has no equal at this price point. The Merino Overcoat is an instant wardrobe cornerstone — I get compliments every time I wear it.", avatar:"SL", bg:"#E8DFD0" },
  { name:"James Okafor", loc:"London, UK", rating:5, text:"Sceptical ordering online but the cashmere exceeded every expectation. The weight, the softness, the finish — absolutely impeccable. Worth every penny.", avatar:"JO", bg:"#D0DFE8" },
  { name:"Yuki Tanaka", loc:"Tokyo, Japan", rating:5, text:"The silk dress arrived in exquisite packaging and fits perfectly. More compliments in one week than I can count. LUXE has earned a customer for life.", avatar:"YT", bg:"#E8D0DF" },
  { name:"Marco Bellini", loc:"Milan, Italy", rating:5, text:"As someone in fashion, my standards are high. The leather derbies are made with genuine craft — you can feel the care in every stitch and contour.", avatar:"MB", bg:"#D0E8D8" },
];

// ─── SVG ICONS ────────────────────────────────────────────────────────────────
const paths = {
  search:<><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></>,
  cart:<><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></>,
  heart:<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>,
  user:<><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
  menu:<><line x1="3" y1="8" x2="21" y2="8"/><line x1="3" y1="16" x2="21" y2="16"/></>,
  x:<><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
  arrowR:<><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></>,
  arrowL:<><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></>,
  check:<polyline points="20 6 9 17 4 12"/>,
  plus:<><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
  minus:<line x1="5" y1="12" x2="19" y2="12"/>,
  trash:<><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></>,
  star:<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>,
  pkg:<><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></>,
  grid:<><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></>,
  bar:<><line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/></>,
  users:<><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></>,
  cog:<><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></>,
  lock:<><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></>,
  pin:<><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></>,
};
const I = ({ n, size=20, style={}, fill="none" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{display:"inline-block",verticalAlign:"middle",...style}}>{paths[n]}</svg>
);
const Stars = ({ r, size=13 }) => (
  <span style={{display:"inline-flex",gap:2}}>
    {[1,2,3,4,5].map(i=><svg key={i} width={size} height={size} viewBox="0 0 24 24" fill={i<=Math.round(r)?"#1a1a1a":"none"} stroke="#1a1a1a" strokeWidth="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>)}
  </span>
);

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("home");
  const [selProd, setSelProd] = useState(null);
  const [cart, setCart] = useState([]);
  const [wish, setWish] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [notif, setNotif] = useState(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [apiReady, setApiReady] = useState(false);

  // ── Boot: restore session + load products ────────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem("luxe_token");
    const saved = localStorage.getItem("luxe_user");
    if (token && saved) {
      try { setUser(JSON.parse(saved)); } catch(_) {}
      // Verify token still valid
      apiFetch("/auth/me").then(d => {
        setUser(d.user);
        localStorage.setItem("luxe_user", JSON.stringify(d.user));
      }).catch(() => {
        localStorage.removeItem("luxe_token");
        localStorage.removeItem("luxe_user");
        setUser(null);
      });
    }
    // Load products from API
    apiFetch("/products?limit=50")
      .then(d => {
        if (d.products && d.products.length > 0) {
          setProducts(d.products.map(normalizeProduct));
          setApiReady(true);
        }
      })
      .catch(() => { /* use fallback */ });
  }, []);

  // ── Sync cart to server when user is logged in ───────────────────────────
  const syncCartToServer = useCallback(async (cartItems) => {
    if (!localStorage.getItem("luxe_token")) return;
    try {
      await apiFetch("/cart", {
        method: "PUT",
        body: JSON.stringify({
          items: cartItems.map(i => ({ productId: i.id, size: i.size, color: i.color, qty: i.qty }))
        })
      });
    } catch(_) {}
  }, []);

  // ── Sync wishlist to server when user is logged in ───────────────────────
  const toggleWishServer = async (id) => {
    if (localStorage.getItem("luxe_token")) {
      try { await apiFetch(`/wishlist/${id}`, { method: "POST" }); } catch(_) {}
    }
  };

  const go = (p, prod=null) => { setPage(p); if(prod) setSelProd(prod); setMobileNav(false); window.scrollTo(0,0); };
  const toast = (m) => { setNotif(m); setTimeout(()=>setNotif(null), 2400); };

  const addCart = (prod, size, color, qty=1) => {
    const key = `${prod.id}-${size}-${color}`;
    setCart(prev => {
      const ex = prev.find(i=>i.key===key);
      const next = ex ? prev.map(i=>i.key===key?{...i,qty:i.qty+qty}:i) : [...prev,{...prod,key,size,color,qty}];
      syncCartToServer(next);
      return next;
    });
    toast("Added to bag"); setCartOpen(true);
  };
  const removeCart = (key) => setCart(p => { const next = p.filter(i=>i.key!==key); syncCartToServer(next); return next; });
  const updQty = (key,qty) => {
    if(qty<1){removeCart(key);return;}
    setCart(p => { const next = p.map(i=>i.key===key?{...i,qty}:i); syncCartToServer(next); return next; });
  };
  const toggleWish = (id) => {
    setWish(p=>p.includes(id)?p.filter(x=>x!==id):[...p,id]);
    toast(wish.includes(id)?"Removed from wishlist":"Saved to wishlist");
    toggleWishServer(id);
  };
  const cartTotal = cart.reduce((s,i)=>s+i.price*i.qty,0);
  const cartCount = cart.reduce((s,i)=>s+i.qty,0);
  const filteredProds = searchQ ? products.filter(p=>p.name.toLowerCase().includes(searchQ.toLowerCase())||p.category.toLowerCase().includes(searchQ.toLowerCase())) : products;

  return (
    <div style={{fontFamily:"'DM Sans',sans-serif",background:"#FAFAF8",color:"#1a1a1a",minHeight:"100vh"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        body{background:#FAFAF8}
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideIn{from{transform:translateX(110%)}to{transform:translateX(0)}}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
        @keyframes toastIn{0%{opacity:0;transform:translate(-50%,16px)}15%{opacity:1;transform:translate(-50%,0)}85%{opacity:1}100%{opacity:0}}
        .fade-up{animation:fadeUp .5s ease both}
        .pcard{cursor:pointer;transition:transform .25s ease}
        .pcard:hover{transform:translateY(-3px)}
        .pcard:hover .pimg{transform:scale(1.05)}
        .pcard:hover .qadd{opacity:1!important}
        .pimg{transition:transform .6s ease;width:100%;height:100%;object-fit:cover}
        .nbtn:hover{opacity:.55}
        .btn-dark:hover{background:#333!important}
        .btn-out:hover{background:#1a1a1a!important;color:#fff!important}
        input,textarea,select{font-family:'DM Sans',sans-serif}
        input[type=range]{accent-color:#1a1a1a;width:100%;cursor:pointer}
        ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-thumb{background:#ccc;border-radius:2px}
        @media(max-width:900px){.desk-only{display:none!important}}
        @media(max-width:600px){.mob-grid{grid-template-columns:1fr 1fr!important}.mob-full{grid-template-columns:1fr!important}}
      `}</style>

      {/* TOAST */}
      {notif && <div style={{position:"fixed",bottom:32,left:"50%",background:"#1a1a1a",color:"#fff",padding:"11px 24px",borderRadius:3,fontSize:13,fontWeight:500,zIndex:9999,letterSpacing:".04em",animation:"toastIn 2.4s ease forwards",pointerEvents:"none"}}>{notif}</div>}

      {/* NAV */}
      <nav style={{position:"fixed",top:0,left:0,right:0,zIndex:500,background:"rgba(250,250,248,.93)",backdropFilter:"blur(14px)",borderBottom:"1px solid rgba(0,0,0,.07)"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 5vw",height:62,position:"relative"}}>
          <div style={{display:"flex",alignItems:"center",gap:28}}>
            <button onClick={()=>setMobileNav(!mobileNav)} style={{background:"none",border:"none",cursor:"pointer",color:"#1a1a1a",padding:4}} className="nbtn"><I n="menu" size={21}/></button>
            <span className="desk-only" style={{display:"flex",gap:28}}>
              {["Collections","New Arrivals","Sale"].map(l=><button key={l} onClick={()=>go("shop")} style={{background:"none",border:"none",fontSize:13,cursor:"pointer",letterSpacing:".04em",color:"#1a1a1a",fontFamily:"'DM Sans',sans-serif"}} className="nbtn">{l}</button>)}
            </span>
          </div>
          <button onClick={()=>go("home")} style={{background:"none",border:"none",cursor:"pointer",fontFamily:"'Cormorant Garamond',serif",fontSize:26,fontWeight:600,letterSpacing:".18em",color:"#1a1a1a",position:"absolute",left:"50%",transform:"translateX(-50%)"}}>LUXE</button>
          <div style={{display:"flex",alignItems:"center",gap:18}}>
            <button onClick={()=>go("shop")} style={{background:"none",border:"none",cursor:"pointer",color:"#1a1a1a",padding:4}} className="nbtn"><I n="search" size={20}/></button>
            <button onClick={()=>go("wishlist")} style={{background:"none",border:"none",cursor:"pointer",color:"#1a1a1a",padding:4,position:"relative"}} className="nbtn"><I n="heart" size={20}/>{wish.length>0&&<span style={{position:"absolute",top:-4,right:-4,width:15,height:15,borderRadius:"50%",background:"#1a1a1a",color:"#fff",fontSize:9,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700}}>{wish.length}</span>}</button>
            <button onClick={()=>user?go("profile"):setAuthOpen(true)} style={{background:"none",border:"none",cursor:"pointer",color:"#1a1a1a",padding:4}} className="nbtn"><I n="user" size={20}/></button>
            <button onClick={()=>setCartOpen(true)} style={{background:"none",border:"none",cursor:"pointer",color:"#1a1a1a",padding:4,position:"relative"}} className="nbtn"><I n="cart" size={20}/>{cartCount>0&&<span style={{position:"absolute",top:-4,right:-4,width:15,height:15,borderRadius:"50%",background:"#1a1a1a",color:"#fff",fontSize:9,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700}}>{cartCount}</span>}</button>
          </div>
        </div>
        {mobileNav&&<div style={{background:"#FAFAF8",borderTop:"1px solid #e8e8e0",padding:"8px 0 20px"}}>
          {["Home","Collections","New Arrivals","Sale","Wishlist",user?"My Account":"Sign In"].map(l=>(
            <button key={l} onClick={()=>{l==="Home"?go("home"):l==="Wishlist"?go("wishlist"):l==="My Account"?go("profile"):l==="Sign In"?setAuthOpen(true):go("shop");setMobileNav(false);}}
              style={{display:"block",width:"100%",textAlign:"left",background:"none",border:"none",borderBottom:"1px solid #f0f0e8",padding:"14px 5vw",fontSize:15,fontFamily:"'Cormorant Garamond',serif",fontWeight:500,cursor:"pointer",color:"#1a1a1a"}}>{l}</button>
          ))}
        </div>}
      </nav>

      {/* CART DRAWER */}
      {cartOpen&&<>
        <div onClick={()=>setCartOpen(false)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.45)",zIndex:600,animation:"fadeIn .2s ease"}}/>
        <div style={{position:"fixed",top:0,right:0,bottom:0,width:"min(430px,100vw)",background:"#FAFAF8",zIndex:700,display:"flex",flexDirection:"column",animation:"slideIn .3s ease",boxShadow:"-8px 0 40px rgba(0,0,0,.12)"}}>
          <div style={{padding:"28px 28px 0",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:22,fontWeight:500}}>Your Bag ({cartCount})</span>
            <button onClick={()=>setCartOpen(false)} style={{background:"none",border:"none",cursor:"pointer",color:"#888"}} className="nbtn"><I n="x" size={20}/></button>
          </div>
          <div style={{flex:1,overflowY:"auto",padding:"20px 28px"}}>
            {cart.length===0?<div style={{textAlign:"center",padding:"80px 0",color:"#aaa"}}>
              <I n="cart" size={44} style={{display:"block",margin:"0 auto 16px",opacity:.25}}/>
              <p style={{fontSize:14,marginBottom:20}}>Your bag is empty</p>
              <button onClick={()=>{setCartOpen(false);go("shop");}} style={{background:"#1a1a1a",color:"#fff",border:"none",padding:"12px 24px",fontSize:13,fontWeight:500,letterSpacing:".08em",cursor:"pointer",borderRadius:2}} className="btn-dark">Shop Now</button>
            </div>:cart.map(item=>(
              <div key={item.key} style={{display:"flex",gap:14,paddingBottom:18,marginBottom:18,borderBottom:"1px solid #e8e8e0",alignItems:"flex-start"}}>
                <Img src={item.image} alt={item.name} style={{width:68,height:84,objectFit:"cover",borderRadius:2,flexShrink:0}}/>
                <div style={{flex:1,minWidth:0}}>
                  <p style={{fontSize:14,fontWeight:500,marginBottom:3,lineHeight:1.3}}>{item.name}</p>
                  <p style={{fontSize:12,color:"#888",marginBottom:10}}>Size: {item.size}</p>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div style={{display:"flex",alignItems:"center",border:"1px solid #e0e0d8",borderRadius:2}}>
                      <button onClick={()=>updQty(item.key,item.qty-1)} style={{background:"none",border:"none",cursor:"pointer",padding:"5px 10px",color:"#1a1a1a"}}><I n="minus" size={12}/></button>
                      <span style={{fontSize:13,minWidth:22,textAlign:"center"}}>{item.qty}</span>
                      <button onClick={()=>updQty(item.key,item.qty+1)} style={{background:"none",border:"none",cursor:"pointer",padding:"5px 10px",color:"#1a1a1a"}}><I n="plus" size={12}/></button>
                    </div>
                    <button onClick={()=>removeCart(item.key)} style={{background:"none",border:"none",cursor:"pointer",color:"#bbb"}}><I n="trash" size={14}/></button>
                  </div>
                </div>
                <span style={{fontSize:14,fontWeight:500,flexShrink:0}}>€{(item.price*item.qty).toLocaleString()}</span>
              </div>
            ))}
          </div>
          {cart.length>0&&<div style={{padding:"0 28px 32px",borderTop:"1px solid #e8e8e0"}}>
            <div style={{padding:"16px 0"}}>
              {[["Subtotal",`€${cartTotal.toLocaleString()}`],["Shipping","Free"],["Tax","€0"]].map(([l,v])=>(
                <div key={l} style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                  <span style={{fontSize:13,color:"#888"}}>{l}</span>
                  <span style={{fontSize:13,color:v==="Free"?"#3a8a5a":"#1a1a1a"}}>{v}</span>
                </div>
              ))}
              <div style={{display:"flex",justifyContent:"space-between",borderTop:"1px solid #e8e8e0",paddingTop:14,marginTop:6}}>
                <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:18,fontWeight:600}}>Total</span>
                <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:20,fontWeight:600}}>€{cartTotal.toLocaleString()}</span>
              </div>
            </div>
            <button onClick={()=>{setCartOpen(false);go("checkout");}} style={{width:"100%",background:"#1a1a1a",color:"#fff",border:"none",padding:"15px",fontSize:13,fontWeight:500,letterSpacing:".09em",textTransform:"uppercase",cursor:"pointer",borderRadius:2,marginBottom:8}} className="btn-dark">Checkout</button>
            <button onClick={()=>{setCartOpen(false);go("shop");}} style={{width:"100%",background:"transparent",color:"#1a1a1a",border:"1px solid #d0d0c8",padding:"14px",fontSize:13,fontWeight:400,cursor:"pointer",borderRadius:2}} className="btn-out">Continue Shopping</button>
          </div>}
        </div>
      </>}

      {/* AUTH MODAL */}
      {authOpen&&<AuthModal onClose={()=>setAuthOpen(false)} onAuth={(u, token)=>{
        setUser(u);
        localStorage.setItem("luxe_token", token);
        localStorage.setItem("luxe_user", JSON.stringify(u));
        setAuthOpen(false);
        toast(`Welcome, ${u.name}!`);
        // Load server cart and wishlist after login
        apiFetch("/cart").then(d=>{
          if(d.items && d.items.length > 0) {
            const serverCart = d.items.map(i=>({
              ...normalizeProduct(i.product || {}),
              id: i.productId || (i.product && i.product._id),
              key:`${i.productId||"?"}-${i.size}-${i.color}`,
              size:i.size, color:i.color, qty:i.qty
            }));
            setCart(serverCart);
          }
        }).catch(()=>{});
        apiFetch("/wishlist").then(d=>{
          if(d.items) setWish(d.items.map(i=>i._id||i));
        }).catch(()=>{});
      }}/>}

      {/* PAGE CONTENT */}
      <div style={{paddingTop:62}}>
        {page==="home"&&<HomePage go={go} wish={wish} onWish={toggleWish} onCart={addCart} products={products}/>}
        {page==="shop"&&<ShopPage go={go} products={filteredProds} allProducts={products} wish={wish} onWish={toggleWish} searchQ={searchQ} setSearchQ={setSearchQ}/>}
        {page==="product"&&selProd&&<ProductPage prod={selProd} go={go} wish={wish} onWish={toggleWish} onCart={addCart}/>}
        {page==="wishlist"&&<WishlistPage items={products.filter(p=>wish.includes(p.id))} go={go} onRemove={toggleWish} onCart={addCart}/>}
        {page==="checkout"&&<CheckoutPage cart={cart} total={cartTotal} user={user} onDone={()=>{setCart([]);go("home");toast("Order placed! Thank you ✦");}} onNeedAuth={()=>setAuthOpen(true)}/>}
        {page==="profile"&&user&&<ProfilePage user={user} go={go} onOut={()=>{setUser(null);localStorage.removeItem("luxe_token");localStorage.removeItem("luxe_user");go("home");}}/>}
        {page==="admin"&&<AdminPanel products={products} go={go} user={user}/>}
      </div>

      {/* FOOTER */}
      {!["checkout","admin"].includes(page)&&<Footer go={go}/>}
    </div>
  );
}


// ─── NEWSLETTER SECTION ───────────────────────────────────────────────────────
function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const handleSubscribe = async () => {
    if (!email) return;
    setLoading(true);
    try {
      await apiFetch("/auth/newsletter", { method: "POST", body: JSON.stringify({ email }) });
    } catch(_) {}
    setDone(true);
    setLoading(false);
  };
  return (
    <section style={{background:"#1a1a1a",padding:"72px 5vw",textAlign:"center"}}>
      <p style={{...ey,color:"rgba(255,255,255,.4)"}}>Stay Connected</p>
      <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(26px,4vw,46px)",fontWeight:300,color:"#fff",marginBottom:14}}>Join the LUXE Circle</h2>
      <p style={{fontSize:14,color:"rgba(255,255,255,.5)",maxWidth:380,margin:"0 auto 36px"}}>Exclusive access to new collections, private sales, and stories from our ateliers.</p>
      {done ? <p style={{fontSize:14,color:"rgba(255,255,255,.7)",letterSpacing:".04em"}}>✦ You're on the list. Welcome to LUXE.</p> :
      <div style={{display:"flex",maxWidth:420,margin:"0 auto",gap:0}}>
        <input type="email" value={email} onChange={e=>setEmail(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleSubscribe()} placeholder="your@email.com" style={{flex:1,background:"transparent",border:"1px solid rgba(255,255,255,.25)",borderRight:"none",color:"#fff",padding:"13px 18px",fontSize:14,outline:"none",borderRadius:"2px 0 0 2px"}}/>
        <button onClick={handleSubscribe} disabled={loading} style={{background:"#fff",color:"#1a1a1a",border:"none",padding:"13px 24px",fontSize:13,fontWeight:500,cursor:"pointer",letterSpacing:".07em",borderRadius:"0 2px 2px 0",whiteSpace:"nowrap"}}>{loading?"…":"Subscribe"}</button>
      </div>}
    </section>
  );
}

// ─── HOME ─────────────────────────────────────────────────────────────────────
function HomePage({ go, wish, onWish, onCart, products }) {
  const [hero, setHero] = useState(0);
  const slides = [
    { img:"https://images.unsplash.com/photo-1445205170230-053b83016050?w=1600&q=85", sub:"Autumn / Winter 2024", title:"Dressed for\nthe Season", cta:"Explore Collection" },
    { img:"https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600&q=85", sub:"New Arrivals", title:"Modern\nMinimalism", cta:"Shop New In" },
    { img:"https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1600&q=85", sub:"The Essentials", title:"Timeless\nPieces", cta:"Shop Essentials" },
  ];
  useEffect(()=>{ const t=setInterval(()=>setHero(h=>(h+1)%slides.length),5500); return()=>clearInterval(t); },[]);
  const s = slides[hero];

  return (<>
    {/* HERO */}
    <div style={{position:"relative",height:"calc(100vh - 62px)",overflow:"hidden",background:"#e8e4de"}}>
      <Img key={hero} src={s.img} alt={s.sub} style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",animation:"fadeIn .8s ease"}}/>
      <div style={{position:"absolute",inset:0,background:"linear-gradient(135deg,rgba(0,0,0,.52) 0%,rgba(0,0,0,.18) 55%,transparent 100%)"}}/>
      <div style={{position:"absolute",bottom:"10%",left:"5vw",animation:"fadeUp .7s ease"}}>
        <p style={{fontSize:11,letterSpacing:".2em",textTransform:"uppercase",color:"rgba(255,255,255,.75)",marginBottom:18}}>{s.sub}</p>
        <h1 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(48px,7vw,90px)",fontWeight:300,color:"#fff",lineHeight:1.05,whiteSpace:"pre-line",marginBottom:36}}>{s.title}</h1>
        <button onClick={()=>go("shop")} style={{background:"rgba(255,255,255,.95)",color:"#1a1a1a",border:"none",padding:"14px 34px",fontSize:13,fontWeight:500,letterSpacing:".09em",textTransform:"uppercase",cursor:"pointer",borderRadius:2}} className="btn-dark">{s.cta} →</button>
      </div>
      <div style={{position:"absolute",bottom:28,right:"5vw",display:"flex",gap:8,alignItems:"center"}}>
        {slides.map((_,i)=><button key={i} onClick={()=>setHero(i)} style={{width:i===hero?30:7,height:2,background:i===hero?"#fff":"rgba(255,255,255,.4)",border:"none",borderRadius:1,cursor:"pointer",transition:"all .3s ease"}}/>)}
      </div>
    </div>

    {/* TICKER */}
    <div style={{background:"#1a1a1a",color:"#fff",textAlign:"center",padding:"13px",fontSize:12,letterSpacing:".1em"}}>
      ✦ &nbsp; Complimentary shipping on orders over €200 &nbsp; ✦ &nbsp; Free 30-day returns &nbsp; ✦ &nbsp; Authenticity guaranteed
    </div>

    {/* COLLECTIONS */}
    <section style={{padding:"72px 5vw"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",marginBottom:44}}>
        <div><p style={ey}>Curated For You</p><h2 style={st}>Our Collections</h2></div>
        <button onClick={()=>go("shop")} style={tl}>View All <I n="arrowR" size={13}/></button>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1.3fr 1fr 1fr",gap:16}} className="mob-full">
        {[
          {name:"The Autumn Edit",sub:"24 pieces",img:"https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900&q=80"},
          {name:"Essentials",sub:"18 pieces",img:"https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=700&q=80"},
          {name:"New Arrivals",sub:"12 pieces",img:"https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=700&q=80"},
        ].map((c,i)=>(
          <div key={c.name} onClick={()=>go("shop")} style={{position:"relative",overflow:"hidden",cursor:"pointer",borderRadius:2,background:"#e0dbd4"}} className="pcard">
            <Img src={c.img} alt={c.name} style={{width:"100%",aspectRatio:i===0?"4/5":"3/4",objectFit:"cover",display:"block"}} className="pimg"/>
            <div style={{position:"absolute",inset:0,background:"linear-gradient(to top,rgba(0,0,0,.55) 0%,transparent 50%)"}}/>
            <div style={{position:"absolute",bottom:24,left:22}}>
              <p style={{fontFamily:"'Cormorant Garamond',serif",fontSize:21,fontWeight:500,color:"#fff",marginBottom:3}}>{c.name}</p>
              <p style={{fontSize:12,color:"rgba(255,255,255,.7)",letterSpacing:".05em"}}>{c.sub}</p>
            </div>
          </div>
        ))}
      </div>
    </section>

    {/* BESTSELLERS */}
    <section style={{padding:"0 5vw 72px"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",marginBottom:44}}>
        <div><p style={ey}>Most Loved</p><h2 style={st}>Best Sellers</h2></div>
        <button onClick={()=>go("shop")} style={tl}>View All <I n="arrowR" size={13}/></button>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:22}} className="mob-grid">
        {(products||[]).filter(p=>p.tag==="Bestseller").slice(0,4).map(p=><PCard key={p.id} p={p} go={go} wish={wish} onWish={onWish} onCart={onCart}/>)}
      </div>
    </section>

    {/* BRAND STORY */}
    <section style={{display:"grid",gridTemplateColumns:"1fr 1fr",minHeight:520}} className="mob-full">
      <div style={{background:"#1a1a1a",padding:"72px 7vw",display:"flex",flexDirection:"column",justifyContent:"center"}}>
        <p style={{...ey,color:"rgba(255,255,255,.45)"}}>Our Philosophy</p>
        <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(28px,3.8vw,48px)",fontWeight:300,color:"#fff",lineHeight:1.2,marginBottom:24}}>Quality is not a promise.<br/>It is our standard.</h2>
        <p style={{fontSize:14,color:"rgba(255,255,255,.58)",lineHeight:1.85,maxWidth:400,marginBottom:34}}>Every piece begins with the finest materials, sourced from the world's most respected mills. We reject fast fashion — our garments are built to last a lifetime.</p>
        <button onClick={()=>go("shop")} style={{background:"rgba(255,255,255,.95)",color:"#1a1a1a",border:"none",padding:"13px 28px",fontSize:13,fontWeight:500,letterSpacing:".08em",textTransform:"uppercase",cursor:"pointer",borderRadius:2,alignSelf:"flex-start"}} className="btn-dark">Our Story →</button>
      </div>
      <div style={{background:"#d8d3cc",overflow:"hidden"}}>
        <Img src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1000&q=80" alt="Atelier" style={{width:"100%",height:"100%",objectFit:"cover",minHeight:400}}/>
      </div>
    </section>

    {/* NEW ARRIVALS */}
    <section style={{padding:"72px 5vw"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",marginBottom:44}}>
        <div><p style={ey}>Just In</p><h2 style={st}>New Arrivals</h2></div>
        <button onClick={()=>go("shop")} style={tl}>Shop All <I n="arrowR" size={13}/></button>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:22}} className="mob-grid">
        {(products||[]).filter(p=>p.tag==="New").slice(0,3).map(p=><PCard key={p.id} p={p} go={go} wish={wish} onWish={onWish} onCart={onCart} tall/>)}
      </div>
    </section>

    {/* REVIEWS */}
    <section style={{background:"#F5F3EE",padding:"72px 5vw"}}>
      <div style={{textAlign:"center",marginBottom:52}}>
        <p style={ey}>Client Stories</p>
        <h2 style={st}>What They Say</h2>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:18}} className="mob-grid">
        {REVIEWS.map(r=>(
          <div key={r.name} style={{background:"#fff",padding:"28px 24px",borderRadius:2,boxShadow:"0 1px 0 rgba(0,0,0,.04)"}}>
            <Stars r={r.rating}/>
            <p style={{fontSize:13.5,lineHeight:1.8,color:"#444",margin:"16px 0 22px"}}>"{r.text}"</p>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={{width:38,height:38,borderRadius:"50%",background:r.bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:600,color:"#1a1a1a",flexShrink:0}}>{r.avatar}</div>
              <div><p style={{fontSize:14,fontWeight:500}}>{r.name}</p><p style={{fontSize:12,color:"#888"}}>{r.loc}</p></div>
            </div>
          </div>
        ))}
      </div>
    </section>

    {/* NEWSLETTER */}
    <NewsletterSection />
  </>);
}

// ─── PRODUCT CARD ─────────────────────────────────────────────────────────────
function PCard({ p, go, wish, onWish, onCart, tall }) {
  const inW = wish.includes(p.id);
  return (
    <div className="pcard" style={{cursor:"pointer"}}>
      <div style={{position:"relative",overflow:"hidden",aspectRatio:tall?"3/4":"2/3",borderRadius:2,marginBottom:14,background:"#e0dbd4"}}>
        <Img src={p.image} alt={p.name} className="pimg" style={{width:"100%",height:"100%",objectFit:"cover",position:"absolute",inset:0}}/>
        {p.tag&&<span style={{position:"absolute",top:14,left:14,background:"#1a1a1a",color:"#fff",fontSize:10,fontWeight:500,padding:"3px 9px",letterSpacing:".09em",textTransform:"uppercase",borderRadius:1}}>{p.tag}</span>}
        <button onClick={e=>{e.stopPropagation();onWish(p.id);}} style={{position:"absolute",top:12,right:12,background:"rgba(255,255,255,.92)",border:"none",borderRadius:"50%",width:34,height:34,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>
          <I n="heart" size={15} fill={inW?"#1a1a1a":"none"}/>
        </button>
        <div className="qadd" style={{position:"absolute",bottom:0,left:0,right:0,opacity:0,transition:"opacity .25s ease"}}>
          <button onClick={()=>onCart(p,p.sizes[0],p.colors[0])} style={{width:"100%",background:"rgba(26,26,26,.9)",color:"#fff",border:"none",padding:"12px",fontSize:12,fontWeight:500,letterSpacing:".07em",cursor:"pointer"}}>Quick Add</button>
        </div>
      </div>
      <div onClick={()=>go("product",p)}>
        <p style={{fontSize:11,color:"#888",marginBottom:5,letterSpacing:".06em",textTransform:"uppercase"}}>{p.category}</p>
        <p style={{fontSize:15,fontWeight:400,marginBottom:7,lineHeight:1.4}}>{p.name}</p>
        <Stars r={p.rating} size={12}/>
        <p style={{fontSize:12,color:"#888",display:"inline",marginLeft:6}}>({p.reviews})</p>
        <div style={{display:"flex",gap:8,alignItems:"baseline",marginTop:7}}>
          <span style={{fontSize:15,fontWeight:500}}>€{p.price}</span>
          {p.originalPrice&&<span style={{fontSize:13,color:"#aaa",textDecoration:"line-through"}}>€{p.originalPrice}</span>}
        </div>
        <div style={{display:"flex",gap:6,marginTop:8}}>
          {p.colors.map(c=><div key={c} style={{width:13,height:13,borderRadius:"50%",background:c,border:"1px solid rgba(0,0,0,.12)"}}/>)}
        </div>
      </div>
    </div>
  );
}

// ─── SHOP PAGE ────────────────────────────────────────────────────────────────
function ShopPage({ go, products, allProducts, wish, onWish, searchQ, setSearchQ }) {
  const [cat, setCat] = useState("All");
  const [sort, setSort] = useState("featured");
  const [maxPrice, setMaxPrice] = useState(600);
  const cats = ["All",...Array.from(new Set(allProducts.map(p=>p.category)))];
  const shown = products
    .filter(p=>cat==="All"||p.category===cat)
    .filter(p=>p.price<=maxPrice)
    .sort((a,b)=>sort==="low"?a.price-b.price:sort==="high"?b.price-a.price:sort==="rating"?b.rating-a.rating:0);

  return (
    <div style={{minHeight:"80vh"}}>
      {/* HEADER */}
      <div style={{padding:"44px 5vw 28px",borderBottom:"1px solid #e8e8e0"}}>
        <div style={{display:"flex",alignItems:"center",gap:14,maxWidth:560}}>
          <I n="search" size={18} style={{color:"#999",flexShrink:0}}/>
          <input type="text" value={searchQ} onChange={e=>setSearchQ(e.target.value)} placeholder="Search products..."
            style={{flex:1,border:"none",borderBottom:"2px solid #1a1a1a",background:"transparent",padding:"8px 0",fontSize:22,fontFamily:"'Cormorant Garamond',serif",fontWeight:300,outline:"none",color:"#1a1a1a"}}/>
          {searchQ&&<button onClick={()=>setSearchQ("")} style={{background:"none",border:"none",cursor:"pointer",color:"#aaa"}}><I n="x" size={16}/></button>}
        </div>
        <p style={{fontSize:13,color:"#888",marginTop:10,marginLeft:32}}>{shown.length} result{shown.length!==1?"s":""}{searchQ?` for "${searchQ}`:""}</p>
      </div>

      <div style={{display:"flex",gap:0}}>
        {/* SIDEBAR */}
        <aside style={{width:220,flexShrink:0,padding:"32px 5vw 40px 5vw",borderRight:"1px solid #e8e8e0"}} className="desk-only">
          <p style={{fontSize:11,fontWeight:500,letterSpacing:".1em",textTransform:"uppercase",marginBottom:22,color:"#888"}}>Filter</p>
          <div style={{marginBottom:30}}>
            <p style={{fontSize:13,fontWeight:500,marginBottom:14}}>Category</p>
            {cats.map(c=>(
              <div key={c} onClick={()=>setCat(c)} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",fontSize:13.5,cursor:"pointer",color:cat===c?"#1a1a1a":"#888",fontWeight:cat===c?500:400,borderBottom:"1px solid #f0f0e8"}}>
                <span>{c}</span><span style={{fontSize:12}}>{c==="All"?allProducts.length:allProducts.filter(p=>p.category===c).length}</span>
              </div>
            ))}
          </div>
          <div style={{marginBottom:30}}>
            <p style={{fontSize:13,fontWeight:500,marginBottom:12}}>Max Price: €{maxPrice}</p>
            <input type="range" min={50} max={600} step={25} value={maxPrice} onChange={e=>setMaxPrice(+e.target.value)}/>
          </div>
          <div>
            <p style={{fontSize:13,fontWeight:500,marginBottom:14}}>Sort By</p>
            {[["featured","Featured"],["low","Price: Low–High"],["high","Price: High–Low"],["rating","Top Rated"]].map(([v,l])=>(
              <div key={v} onClick={()=>setSort(v)} style={{padding:"7px 0",fontSize:13.5,cursor:"pointer",color:sort===v?"#1a1a1a":"#888",fontWeight:sort===v?500:400}}>{l}</div>
            ))}
          </div>
        </aside>

        {/* GRID */}
        <div style={{flex:1,padding:"32px 5vw 60px"}}>
          {shown.length===0
            ?<div style={{textAlign:"center",padding:"80px 0",color:"#aaa"}}><I n="search" size={44} style={{display:"block",margin:"0 auto 16px",opacity:.2}}/><p>No products found</p></div>
            :<div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:28}} className="mob-grid">
              {shown.map(p=><PCard key={p.id} p={p} go={go} wish={wish} onWish={onWish} onCart={()=>{}}/>)}
            </div>
          }
        </div>
      </div>
    </div>
  );
}

// ─── PRODUCT PAGE ─────────────────────────────────────────────────────────────
function ProductPage({ prod:p, go, wish, onWish, onCart }) {
  const [img, setImg] = useState(0);
  const [size, setSize] = useState(p.sizes[1]||p.sizes[0]);
  const [color, setColor] = useState(p.colors[0]);
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState(false);
  useEffect(()=>{setImg(0);setSize(p.sizes[1]||p.sizes[0]);setColor(p.colors[0]);setQty(1);},[p.id]);
  const inW = wish.includes(p.id);
  const related = FALLBACK_PRODUCTS.filter(r=>r.id!==p.id&&r.category===p.category).slice(0,4);

  return (<>
    {/* BREADCRUMB */}
    <div style={{padding:"18px 5vw",fontSize:13,color:"#888",display:"flex",gap:8}}>
      <span style={{cursor:"pointer"}} onClick={()=>go("home")}>Home</span><span>/</span>
      <span style={{cursor:"pointer"}} onClick={()=>go("shop")}>Shop</span><span>/</span>
      <span style={{color:"#1a1a1a"}}>{p.name}</span>
    </div>

    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:52,padding:"0 5vw 72px"}} className="mob-full">
      {/* GALLERY */}
      <div>
        <div onClick={()=>setZoom(true)} style={{position:"relative",overflow:"hidden",borderRadius:2,cursor:"zoom-in",background:"#e0dbd4",marginBottom:10}}>
          <Img src={p.gallery[img]} alt={p.name} style={{width:"100%",aspectRatio:"3/4",objectFit:"cover",display:"block"}}/>
          <div style={{position:"absolute",bottom:14,right:14,background:"rgba(255,255,255,.9)",padding:"5px 10px",fontSize:12,display:"flex",alignItems:"center",gap:6,borderRadius:2}}>
            <I n="search" size={13}/> Zoom
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}}>
          {p.gallery.map((g,i)=>(
            <div key={i} onClick={()=>setImg(i)} style={{overflow:"hidden",borderRadius:2,cursor:"pointer",border:i===img?"2px solid #1a1a1a":"2px solid transparent",background:"#e0dbd4"}}>
              <Img src={g} alt={`${p.name} ${i+1}`} style={{width:"100%",aspectRatio:"3/4",objectFit:"cover",display:"block"}}/>
            </div>
          ))}
        </div>
      </div>

      {/* INFO */}
      <div style={{paddingTop:8}}>
        {p.tag&&<span style={{background:"#1a1a1a",color:"#fff",fontSize:10,fontWeight:500,padding:"3px 10px",letterSpacing:".09em",textTransform:"uppercase",display:"inline-block",marginBottom:18}}>{p.tag}</span>}
        <p style={{fontSize:11,color:"#888",marginBottom:8,letterSpacing:".06em",textTransform:"uppercase"}}>{p.category}</p>
        <h1 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(26px,3vw,40px)",fontWeight:400,lineHeight:1.2,marginBottom:14}}>{p.name}</h1>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:22}}>
          <Stars r={p.rating} size={15}/><span style={{fontSize:13,color:"#888"}}>{p.rating} ({p.reviews} reviews)</span>
        </div>
        <div style={{display:"flex",gap:12,alignItems:"baseline",marginBottom:30}}>
          <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:30,fontWeight:500}}>€{p.price}</span>
          {p.originalPrice&&<><span style={{fontSize:16,color:"#aaa",textDecoration:"line-through"}}>€{p.originalPrice}</span><span style={{fontSize:13,color:"#3a8a5a",fontWeight:500}}>Save €{p.originalPrice-p.price}</span></>}
        </div>

        {/* COLOR */}
        <div style={{marginBottom:26}}>
          <p style={{fontSize:13,fontWeight:500,marginBottom:12}}>Color</p>
          <div style={{display:"flex",gap:10}}>
            {p.colors.map(c=><button key={c} onClick={()=>setColor(c)} style={{width:30,height:30,borderRadius:"50%",background:c,border:"none",cursor:"pointer",outline:c===color?"3px solid #1a1a1a":"3px solid transparent",outlineOffset:2,transition:"outline .15s"}}/>)}
          </div>
        </div>

        {/* SIZE */}
        <div style={{marginBottom:30}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:12}}>
            <p style={{fontSize:13,fontWeight:500}}>Size: <span style={{fontWeight:400,color:"#888"}}>{size}</span></p>
            <button style={{fontSize:13,color:"#888",background:"none",border:"none",cursor:"pointer",textDecoration:"underline"}}>Size Guide</button>
          </div>
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            {p.sizes.map(sz=>(
              <button key={sz} onClick={()=>setSize(sz)} style={{minWidth:50,height:46,border:sz===size?"1.5px solid #1a1a1a":"1px solid #d0d0c8",background:sz===size?"#1a1a1a":"transparent",color:sz===size?"#fff":"#1a1a1a",fontSize:13,cursor:"pointer",borderRadius:2,transition:"all .15s",padding:"0 8px"}}>{sz}</button>
            ))}
          </div>
        </div>

        {/* QTY + BUY */}
        <div style={{display:"flex",gap:10,marginBottom:12}}>
          <div style={{display:"flex",alignItems:"center",border:"1px solid #d0d0c8",borderRadius:2,height:52}}>
            <button onClick={()=>setQty(q=>Math.max(1,q-1))} style={{background:"none",border:"none",cursor:"pointer",padding:"0 14px",height:"100%",color:"#1a1a1a"}}><I n="minus" size={14}/></button>
            <span style={{fontSize:15,minWidth:28,textAlign:"center"}}>{qty}</span>
            <button onClick={()=>setQty(q=>q+1)} style={{background:"none",border:"none",cursor:"pointer",padding:"0 14px",height:"100%",color:"#1a1a1a"}}><I n="plus" size={14}/></button>
          </div>
          <button onClick={()=>onCart(p,size,color,qty)} style={{flex:1,background:"#1a1a1a",color:"#fff",border:"none",fontSize:13,fontWeight:500,letterSpacing:".08em",textTransform:"uppercase",cursor:"pointer",height:52,borderRadius:2}} className="btn-dark">Add to Bag — €{p.price*qty}</button>
        </div>
        <button onClick={()=>onWish(p.id)} style={{width:"100%",background:"transparent",color:"#1a1a1a",border:"1px solid #d0d0c8",fontSize:13,fontWeight:400,cursor:"pointer",height:50,borderRadius:2,display:"flex",alignItems:"center",justifyContent:"center",gap:8}} className="btn-out">
          <I n="heart" size={15} fill={inW?"#1a1a1a":"none"}/>{inW?"Saved to Wishlist":"Save to Wishlist"}
        </button>

        {/* DESC */}
        <div style={{borderTop:"1px solid #e8e8e0",marginTop:28,paddingTop:24}}>
          <p style={{fontSize:14,lineHeight:1.9,color:"#444",marginBottom:20}}>{p.desc}</p>
          {[["Complimentary shipping","On all orders over €200"],["Free returns","Easy returns within 30 days"],["Authenticity guaranteed","Verified genuine products"]].map(([t,d])=>(
            <div key={t} style={{display:"flex",gap:10,alignItems:"flex-start",marginBottom:10}}>
              <I n="check" size={15} style={{color:"#3a8a5a",marginTop:2,flexShrink:0}}/><span style={{fontSize:13}}><strong>{t}</strong> — {d}</span>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* RELATED */}
    {related.length>0&&<section style={{borderTop:"1px solid #e8e8e0",padding:"52px 5vw 72px"}}>
      <h2 style={{...st,marginBottom:36}}>You May Also Like</h2>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:22}} className="mob-grid">
        {related.map(r=><PCard key={r.id} p={r} go={go} wish={wish} onWish={onWish} onCart={()=>{}}/>)}
      </div>
    </section>}

    {/* ZOOM */}
    {zoom&&<div onClick={()=>setZoom(false)} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.92)",zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center"}}>
      <Img src={p.gallery[img]} alt={p.name} style={{maxWidth:"88vw",maxHeight:"88vh",objectFit:"contain",borderRadius:2}}/>
      <button onClick={()=>setZoom(false)} style={{position:"absolute",top:22,right:22,background:"rgba(255,255,255,.15)",border:"none",borderRadius:"50%",width:42,height:42,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"#fff"}}><I n="x" size={18}/></button>
      {p.gallery.length>1&&<>
        <button onClick={e=>{e.stopPropagation();setImg(i=>(i-1+p.gallery.length)%p.gallery.length);}} style={{position:"absolute",left:22,top:"50%",transform:"translateY(-50%)",background:"rgba(255,255,255,.15)",border:"none",borderRadius:"50%",width:42,height:42,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"#fff"}}><I n="arrowL" size={18}/></button>
        <button onClick={e=>{e.stopPropagation();setImg(i=>(i+1)%p.gallery.length);}} style={{position:"absolute",right:22,top:"50%",transform:"translateY(-50%)",background:"rgba(255,255,255,.15)",border:"none",borderRadius:"50%",width:42,height:42,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"#fff"}}><I n="arrowR" size={18}/></button>
      </>}
    </div>}
  </>);
}

// ─── WISHLIST ─────────────────────────────────────────────────────────────────
function WishlistPage({ items, go, onRemove, onCart }) {
  return (
    <div style={{padding:"44px 5vw 72px",minHeight:"70vh"}}>
      <p style={ey}>My Wishlist</p>
      <h1 style={{...st,marginBottom:44}}>Saved Items ({items.length})</h1>
      {items.length===0
        ?<div style={{textAlign:"center",padding:"72px 0",color:"#aaa"}}><I n="heart" size={48} style={{display:"block",margin:"0 auto 18px",opacity:.2}}/><p style={{fontSize:15,marginBottom:8}}>Nothing saved yet</p><p style={{fontSize:13,marginBottom:28}}>Tap the heart on any product to save it here</p><button onClick={()=>go("shop")} style={{background:"#1a1a1a",color:"#fff",border:"none",padding:"13px 28px",fontSize:13,fontWeight:500,letterSpacing:".08em",cursor:"pointer",borderRadius:2}} className="btn-dark">Start Shopping</button></div>
        :<div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:24}} className="mob-grid">
          {items.map(p=><PCard key={p.id} p={p} go={go} wish={items.map(x=>x.id)} onWish={onRemove} onCart={onCart}/>)}
        </div>
      }
    </div>
  );
}

// ─── CHECKOUT ─────────────────────────────────────────────────────────────────
function CheckoutPage({ cart, total, user, onDone, onNeedAuth }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({email:user?.email||"",fname:"",lname:"",addr:"",city:"",zip:"",card:"4242 4242 4242 4242",exp:"12/26",cvv:"123"});
  const [shipping, setShipping] = useState("Standard");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const f = (k,v) => setForm(p=>({...p,[k]:v}));
  const Field = ({label,k,ph,type="text"}) => <div><label style={{fontSize:11,fontWeight:500,letterSpacing:".09em",textTransform:"uppercase",color:"#888",display:"block",marginBottom:6}}>{label}</label><input type={type} value={form[k]} onChange={e=>f(k,e.target.value)} placeholder={ph} style={{width:"100%",border:"none",borderBottom:"1px solid #d0d0c8",background:"transparent",padding:"9px 0",fontSize:14,outline:"none",color:"#1a1a1a",fontFamily:"'DM Sans',sans-serif"}}/></div>;

  const shippingCost = {"Standard":0,"Express":12,"Overnight":28}[shipping]||0;
  const grandTotal = total + shippingCost;

  const handlePlaceOrder = async () => {
    if (!localStorage.getItem("luxe_token")) { onNeedAuth(); return; }
    setError(""); setLoading(true);
    try {
      const res = await apiFetch("/orders/checkout", {
        method: "POST",
        body: JSON.stringify({
          items: cart.map(i=>({ productId: i.id, size: i.size, color: i.color, qty: i.qty })),
          shippingAddress: {
            name: `${form.fname} ${form.lname}`.trim(),
            line1: form.addr,
            city: form.city,
            postcode: form.zip,
            country: "France",
          }
        })
      });
      // In real integration: use res.clientSecret with Stripe.js
      // For now, treat as success
      onDone();
    } catch(e) {
      setError(e.message || "Checkout failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{minHeight:"100vh",background:"#FAFAF8",padding:"40px 5vw 80px"}}>
      {/* STEPS */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:0,marginBottom:44}}>
        {[{n:1,l:"Info"},{n:2,l:"Shipping"},{n:3,l:"Payment"}].map(({n,l},i)=>(
          <div key={n} style={{display:"flex",alignItems:"center"}}>
            <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:5}}>
              <div style={{width:30,height:30,borderRadius:"50%",background:step>=n?"#1a1a1a":"#e0e0d8",color:step>=n?"#fff":"#aaa",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:500,transition:"all .3s"}}>{step>n?<I n="check" size={13}/>:n}</div>
              <span style={{fontSize:11,letterSpacing:".06em",textTransform:"uppercase",color:step>=n?"#1a1a1a":"#bbb"}}>{l}</span>
            </div>
            {i<2&&<div style={{width:60,height:1,background:step>n?"#1a1a1a":"#e0e0d8",margin:"0 10px 18px",transition:"background .3s"}}/>}
          </div>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 360px",gap:44,maxWidth:1000,margin:"0 auto"}} className="mob-full">
        <div>
          {step===1&&<div style={{animation:"fadeUp .4s ease"}}>
            <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:28,marginBottom:28}}>Your Information</h2>
            <div style={{display:"flex",flexDirection:"column",gap:22}}>
              <Field label="Email" k="email" ph="sophie@email.com"/>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}><Field label="First Name" k="fname" ph="Sophie"/><Field label="Last Name" k="lname" ph="Laurent"/></div>
              <Field label="Address" k="addr" ph="123 Rue de Rivoli"/>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}><Field label="City" k="city" ph="Paris"/><Field label="Postal Code" k="zip" ph="75001"/></div>
            </div>
            <button onClick={()=>setStep(2)} style={{background:"#1a1a1a",color:"#fff",border:"none",padding:"14px 36px",fontSize:13,fontWeight:500,letterSpacing:".09em",textTransform:"uppercase",cursor:"pointer",borderRadius:2,marginTop:28}} className="btn-dark">Continue to Shipping →</button>
          </div>}
          {step===2&&<div style={{animation:"fadeUp .4s ease"}}>
            <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:28,marginBottom:28}}>Shipping Method</h2>
            {[["Standard","5–7 business days","Free"],["Express","2–3 business days","€12"],["Overnight","Next business day","€28"]].map(([n,t,p])=>(
              <div key={n} onClick={()=>setShipping(n)} style={{border:shipping===n?"1.5px solid #1a1a1a":"1px solid #e0e0d8",borderRadius:2,padding:"18px 22px",marginBottom:10,display:"flex",justifyContent:"space-between",alignItems:"center",cursor:"pointer",background:shipping===n?"#f9f9f7":"#fff"}} className="btn-out">
                <div><p style={{fontSize:14,fontWeight:500}}>{n} Shipping</p><p style={{fontSize:12,color:"#888",marginTop:3}}>{t}</p></div>
                <span style={{fontSize:14,fontWeight:500,color:p==="Free"?"#3a8a5a":"#1a1a1a"}}>{p}</span>
              </div>
            ))}
            <button onClick={()=>setStep(3)} style={{background:"#1a1a1a",color:"#fff",border:"none",padding:"14px 36px",fontSize:13,fontWeight:500,letterSpacing:".09em",textTransform:"uppercase",cursor:"pointer",borderRadius:2,marginTop:20}} className="btn-dark">Continue to Payment →</button>
          </div>}
          {step===3&&<div style={{animation:"fadeUp .4s ease"}}>
            <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:28,marginBottom:28}}>Payment</h2>
            <div style={{background:"#f0efe8",borderRadius:3,padding:"13px 16px",marginBottom:24,display:"flex",alignItems:"center",gap:10}}>
              <I n="lock" size={14} style={{color:"#3a8a5a"}}/><p style={{fontSize:13,color:"#555"}}>Secured with 256-bit SSL encryption</p>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:22}}>
              <Field label="Card Number" k="card" ph="4242 4242 4242 4242"/>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}><Field label="Expiry" k="exp" ph="MM / YY"/><Field label="CVV" k="cvv" ph="123"/></div>
            </div>
            {error&&<div style={{background:"#fff1f1",border:"1px solid #fcd0d0",borderRadius:2,padding:"10px 14px",fontSize:13,color:"#c0392b",marginBottom:16}}>{error}</div>}
            <button onClick={handlePlaceOrder} disabled={loading} style={{background:loading?"#888":"#1a1a1a",color:"#fff",border:"none",padding:"14px 36px",fontSize:13,fontWeight:500,letterSpacing:".09em",textTransform:"uppercase",cursor:loading?"not-allowed":"pointer",borderRadius:2,marginTop:28,width:"100%",transition:"background .2s"}} className="btn-dark">{loading?"Processing…":`Place Order — €${grandTotal.toLocaleString()}`}</button>
          </div>}
        </div>

        {/* ORDER SUMMARY */}
        <div style={{background:"#fff",border:"1px solid #e8e8e0",borderRadius:2,padding:"26px",alignSelf:"start"}}>
          <p style={{fontSize:12,fontWeight:500,letterSpacing:".09em",textTransform:"uppercase",marginBottom:20}}>Order Summary</p>
          {cart.map(item=>(
            <div key={item.key} style={{display:"flex",gap:12,marginBottom:14}}>
              <div style={{position:"relative"}}>
                <Img src={item.image} alt={item.name} style={{width:56,height:68,objectFit:"cover",borderRadius:2}}/>
                <div style={{position:"absolute",top:-5,right:-5,width:18,height:18,borderRadius:"50%",background:"#1a1a1a",color:"#fff",fontSize:10,display:"flex",alignItems:"center",justifyContent:"center"}}>{item.qty}</div>
              </div>
              <div style={{flex:1}}><p style={{fontSize:13,fontWeight:500,lineHeight:1.3}}>{item.name}</p><p style={{fontSize:11,color:"#888",marginTop:3}}>Size: {item.size}</p></div>
              <p style={{fontSize:13,fontWeight:500}}>€{(item.price*item.qty).toLocaleString()}</p>
            </div>
          ))}
          <div style={{borderTop:"1px solid #e8e8e0",paddingTop:14,marginTop:8}}>
            {[["Subtotal",`€${total.toLocaleString()}`],["Shipping","Free"],["Tax","€0"]].map(([l,v])=>(
              <div key={l} style={{display:"flex",justifyContent:"space-between",marginBottom:8}}><span style={{fontSize:13,color:"#888"}}>{l}</span><span style={{fontSize:13,color:v==="Free"?"#3a8a5a":"#1a1a1a"}}>{v}</span></div>
            ))}
            <div style={{display:"flex",justifyContent:"space-between",borderTop:"1px solid #e8e8e0",paddingTop:12,marginTop:6}}>
              <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:17,fontWeight:600}}>Total</span>
              <span style={{fontFamily:"'Cormorant Garamond',serif",fontSize:19,fontWeight:600}}>€{total.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── AUTH MODAL ───────────────────────────────────────────────────────────────
function AuthModal({ onClose, onAuth }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState(""); const [pass, setPass] = useState(""); const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setError(""); setLoading(true);
    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const body = mode === "login" ? { email, password: pass } : { name, email, password: pass };
      const data = await apiFetch(endpoint, { method: "POST", body: JSON.stringify(body) });
      onAuth(data.user, data.token);
    } catch(e) {
      setError(e.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (<>
    <div onClick={onClose} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.5)",zIndex:800,animation:"fadeIn .2s ease"}}/>
    <div style={{position:"fixed",top:"50%",left:"50%",transform:"translate(-50%,-50%)",background:"#fff",width:"min(460px,92vw)",borderRadius:3,padding:"44px 40px",zIndex:900,animation:"fadeUp .3s ease"}}>
      <button onClick={onClose} style={{position:"absolute",top:18,right:18,background:"none",border:"none",cursor:"pointer",color:"#aaa"}}><I n="x" size={20}/></button>
      <div style={{textAlign:"center",marginBottom:32}}>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:22,fontWeight:600,letterSpacing:".18em",marginBottom:6}}>LUXE</div>
        <p style={{fontSize:14,color:"#888"}}>{mode==="login"?"Welcome back":"Create your account"}</p>
      </div>
      {error&&<div style={{background:"#fff1f1",border:"1px solid #fcd0d0",borderRadius:2,padding:"10px 14px",fontSize:13,color:"#c0392b",marginBottom:20}}>{error}</div>}
      <div style={{display:"flex",flexDirection:"column",gap:22}}>
        {mode==="register"&&<div><label style={{fontSize:11,fontWeight:500,letterSpacing:".09em",textTransform:"uppercase",color:"#888",display:"block",marginBottom:6}}>Full Name</label><input type="text" value={name} onChange={e=>setName(e.target.value)} placeholder="Sophie Laurent" style={{width:"100%",border:"none",borderBottom:"1px solid #d0d0c8",background:"transparent",padding:"9px 0",fontSize:14,outline:"none",fontFamily:"'DM Sans',sans-serif"}}/></div>}
        <div><label style={{fontSize:11,fontWeight:500,letterSpacing:".09em",textTransform:"uppercase",color:"#888",display:"block",marginBottom:6}}>Email</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="sophie@email.com" onKeyDown={e=>e.key==="Enter"&&handleSubmit()} style={{width:"100%",border:"none",borderBottom:"1px solid #d0d0c8",background:"transparent",padding:"9px 0",fontSize:14,outline:"none",fontFamily:"'DM Sans',sans-serif"}}/></div>
        <div><label style={{fontSize:11,fontWeight:500,letterSpacing:".09em",textTransform:"uppercase",color:"#888",display:"block",marginBottom:6}}>Password</label><input type="password" value={pass} onChange={e=>setPass(e.target.value)} placeholder="••••••••" onKeyDown={e=>e.key==="Enter"&&handleSubmit()} style={{width:"100%",border:"none",borderBottom:"1px solid #d0d0c8",background:"transparent",padding:"9px 0",fontSize:14,outline:"none",fontFamily:"'DM Sans',sans-serif"}}/></div>
      </div>
      <button onClick={handleSubmit} disabled={loading} style={{width:"100%",background:loading?"#888":"#1a1a1a",color:"#fff",border:"none",padding:"14px",fontSize:13,fontWeight:500,letterSpacing:".09em",textTransform:"uppercase",cursor:loading?"not-allowed":"pointer",borderRadius:2,marginTop:28,transition:"background .2s"}} className="btn-dark">
        {loading?"Please wait…":mode==="login"?"Sign In":"Create Account"}
      </button>
      <p style={{textAlign:"center",fontSize:13,color:"#888",marginTop:18}}>
        {mode==="login"?"No account? ":"Have an account? "}
        <span onClick={()=>{setMode(mode==="login"?"register":"login");setError("");}} style={{color:"#1a1a1a",cursor:"pointer",textDecoration:"underline"}}>{mode==="login"?"Register":"Sign In"}</span>
      </p>
    </div>
  </>);
}

// ─── PROFILE ──────────────────────────────────────────────────────────────────
function ProfilePage({ user, go, onOut }) {
  const [tab, setTab] = useState("orders");
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const tabs = [["orders","pkg","Orders"],["wishlist","heart","Wishlist"],["addresses","pin","Addresses"],["settings","cog","Settings"]];

  useEffect(() => {
    if (tab === "orders") {
      setOrdersLoading(true);
      apiFetch("/orders/my")
        .then(d => setOrders(d.orders || []))
        .catch(() => {})
        .finally(() => setOrdersLoading(false));
    }
  }, [tab]);

  const statusColor = (s) => ({
    delivered:["#e8f5ec","#2d6a4f"],
    shipped:["#e8eeff","#2c4ecb"],
    processing:["#fff8e1","#856404"],
    confirmed:["#e8f5ec","#2d6a4f"],
    pending:["#f5f5f5","#888"],
    cancelled:["#fff1f1","#c0392b"],
  }[s?.toLowerCase()] || ["#f5f5f5","#888"]);

  return (
    <div style={{minHeight:"100vh",background:"#FAFAF8",padding:"40px 5vw 72px"}}>
      <div style={{display:"grid",gridTemplateColumns:"220px 1fr",gap:44,maxWidth:960,margin:"0 auto"}} className="mob-full">
        <aside>
          <div style={{marginBottom:28}}>
            <div style={{width:54,height:54,borderRadius:"50%",background:"#1a1a1a",color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,fontWeight:500,marginBottom:12}}>{user.name[0].toUpperCase()}</div>
            <p style={{fontFamily:"'Cormorant Garamond',serif",fontSize:19,fontWeight:500}}>{user.name}</p>
            <p style={{fontSize:13,color:"#888"}}>{user.email}</p>
          </div>
          {tabs.map(([t,icon,l])=>(
            <button key={t} onClick={()=>setTab(t)} style={{display:"flex",alignItems:"center",gap:10,width:"100%",background:"none",border:"none",borderBottom:"1px solid #e8e8e0",padding:"12px 0",fontSize:14,cursor:"pointer",color:tab===t?"#1a1a1a":"#888",fontWeight:tab===t?500:400,fontFamily:"'DM Sans',sans-serif"}}>
              <I n={icon} size={15}/>{l}
            </button>
          ))}
          <button onClick={onOut} style={{display:"flex",alignItems:"center",gap:10,background:"none",border:"none",padding:"12px 0",fontSize:14,cursor:"pointer",color:"#aaa",fontFamily:"'DM Sans',sans-serif",marginTop:8}}>
            <I n="x" size={15}/> Sign Out
          </button>
        </aside>
        <div>
          {tab==="orders"&&<>
            <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:28,marginBottom:28}}>Order History</h2>
            {ordersLoading&&<p style={{fontSize:13,color:"#aaa"}}>Loading orders…</p>}
            {!ordersLoading&&orders.length===0&&<p style={{fontSize:14,color:"#aaa",paddingTop:24}}>No orders yet. Start shopping!</p>}
            {orders.map(o=>{
              const [bg,col] = statusColor(o.status);
              const itemNames = (o.items||[]).map(i=>(i.product?.name||"Item")).join(", ");
              const dateStr = o.createdAt ? new Date(o.createdAt).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}) : "";
              return (
                <div key={o._id} style={{border:"1px solid #e8e8e0",borderRadius:2,padding:"20px 22px",marginBottom:12,display:"flex",justifyContent:"space-between",alignItems:"center"}} className="mob-full">
                  <div><p style={{fontSize:14,fontWeight:500}}>#{o._id?.slice(-6).toUpperCase()}</p><p style={{fontSize:12,color:"#888",marginTop:4}}>{dateStr}</p><p style={{fontSize:13,color:"#666",marginTop:6}}>{itemNames}</p></div>
                  <div style={{textAlign:"right",flexShrink:0,marginLeft:16}}><span style={{fontSize:12,fontWeight:500,padding:"3px 10px",borderRadius:2,background:bg,color:col,textTransform:"capitalize"}}>{o.status}</span><p style={{fontSize:14,fontWeight:500,marginTop:8}}>€{o.total?.toFixed(2)}</p></div>
                </div>
              );
            })}
          </>}
          {tab!=="orders"&&<div style={{textAlign:"center",padding:"72px 0",color:"#aaa"}}><I n={tabs.find(t=>t[0]===tab)?.[1]||"cog"} size={44} style={{display:"block",margin:"0 auto 16px",opacity:.2}}/><p style={{fontSize:15,textTransform:"capitalize"}}>{tab} section</p><p style={{fontSize:13,marginTop:8}}>This section is managed via your account settings.</p></div>}
        </div>
      </div>
    </div>
  );
}

// ─── ADMIN ────────────────────────────────────────────────────────────────────
function AdminPanel({ products, go, user }) {
  const [tab, setTab] = useState("dashboard");
  const nav = [["dashboard","bar","Dashboard"],["products","grid","Products"],["orders","pkg","Orders"],["customers","users","Customers"],["settings","cog","Settings"]];
  const [adminStats, setAdminStats] = useState(null);
  const [adminOrders, setAdminOrders] = useState([]);

  useEffect(()=>{
    if (tab === "dashboard") {
      apiFetch("/admin/stats").then(d=>{
        setAdminStats(d.stats||d);
        setAdminOrders(d.recentOrders||[]);
      }).catch(()=>{});
    }
  }, [tab]);

  const stats = adminStats ? [
    {l:"Revenue",v:`€${(adminStats.revenue||0).toLocaleString()}`,c:"+18%"},
    {l:"Orders",v:(adminStats.orders||adminStats.totalOrders||0).toString(),c:"+12%"},
    {l:"Customers",v:(adminStats.customers||adminStats.totalUsers||0).toString(),c:"+8%"},
    {l:"Avg Order",v:`€${(adminStats.avgOrder||0).toFixed(0)}`,c:"+4%"},
  ] : [{l:"Revenue",v:"€—",c:""},{l:"Orders",v:"—",c:""},{l:"Customers",v:"—",c:""},{l:"Avg Order",v:"€—",c:""}];
  return (
    <div style={{display:"grid",gridTemplateColumns:"220px 1fr",minHeight:"calc(100vh - 62px)"}}>
      <div style={{background:"#111",padding:"24px 0"}}>
        <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:18,fontWeight:600,letterSpacing:".15em",color:"#fff",padding:"0 20px",marginBottom:32}}>ADMIN</div>
        {nav.map(([t,icon,l])=>(
          <button key={t} onClick={()=>setTab(t)} style={{display:"flex",alignItems:"center",gap:10,width:"100%",padding:"13px 20px",background:tab===t?"rgba(255,255,255,.1)":"transparent",border:"none",borderLeft:tab===t?"3px solid #fff":"3px solid transparent",color:tab===t?"#fff":"rgba(255,255,255,.5)",fontSize:13,cursor:"pointer",fontFamily:"'DM Sans',sans-serif",textAlign:"left"}}><I n={icon} size={15}/>{l}</button>
        ))}
        <div style={{padding:"20px",marginTop:"auto"}}>
          <button onClick={()=>go("home")} style={{background:"none",border:"1px solid rgba(255,255,255,.2)",color:"rgba(255,255,255,.6)",padding:"9px 16px",fontSize:12,cursor:"pointer",borderRadius:2,width:"100%",fontFamily:"'DM Sans',sans-serif"}}>← Back to Store</button>
        </div>
      </div>

      <div style={{background:"#F5F3EE",padding:"36px 40px",overflowY:"auto"}}>
        {tab==="dashboard"&&<>
          <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:30,marginBottom:28}}>Dashboard</h2>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:28}} className="mob-grid">
            {stats.map(s=><div key={s.l} style={{background:"#fff",borderRadius:3,padding:"20px"}}><p style={{fontSize:11,color:"#888",marginBottom:6,letterSpacing:".06em"}}>{s.l}</p><p style={{fontFamily:"'Cormorant Garamond',serif",fontSize:26,fontWeight:500,marginBottom:6}}>{s.v}</p><span style={{fontSize:12,fontWeight:500,color:"#3a8a5a"}}>{s.c} vs last month</span></div>)}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1.6fr 1fr",gap:18}} className="mob-full">
            <div style={{background:"#fff",borderRadius:3,padding:"24px"}}>
              <p style={{fontWeight:500,fontSize:14,marginBottom:18}}>Recent Orders</p>
              <table style={{width:"100%",borderCollapse:"collapse"}}>
                <thead><tr>{["Order","Customer","Total","Status"].map(h=><th key={h} style={{textAlign:"left",fontSize:11,color:"#888",fontWeight:500,letterSpacing:".07em",textTransform:"uppercase",paddingBottom:10,borderBottom:"1px solid #e8e8e0"}}>{h}</th>)}</tr></thead>
                <tbody>
                  {(adminOrders.length>0?adminOrders:[]).map(o=>{
                    const s=(o.status||"pending").toLowerCase();
                    const bg=s==="delivered"?"#e8f5ec":s==="processing"?"#fff8e1":"#e8eeff";
                    const col=s==="delivered"?"#2d6a4f":s==="processing"?"#856404":"#2c4ecb";
                    return(<tr key={o._id} style={{borderBottom:"1px solid #f4f4f0"}}>
                      <td style={{padding:"11px 0",fontSize:13,fontWeight:500}}>#{(o._id||"").slice(-6).toUpperCase()}</td>
                      <td style={{padding:"11px 0",fontSize:13}}>{o.user?.name||"—"}</td>
                      <td style={{padding:"11px 0",fontSize:13,fontWeight:500}}>€{(o.total||0).toFixed(2)}</td>
                      <td style={{padding:"11px 0"}}><span style={{fontSize:11,padding:"3px 9px",borderRadius:2,background:bg,color:col,textTransform:"capitalize"}}>{s}</span></td>
                    </tr>);
                  })}
                </tbody>
              </table>
            </div>
            <div style={{background:"#fff",borderRadius:3,padding:"24px"}}>
              <p style={{fontWeight:500,fontSize:14,marginBottom:18}}>Top Products</p>
              {products.slice(0,5).map((p,i)=>(
                <div key={p.id} style={{display:"flex",gap:10,alignItems:"center",marginBottom:14,paddingBottom:14,borderBottom:i<4?"1px solid #f4f4f0":"none"}}>
                  <span style={{fontSize:12,color:"#ccc",width:14,flexShrink:0}}>{i+1}</span>
                  <Img src={p.image} alt={p.name} style={{width:36,height:44,objectFit:"cover",borderRadius:2,flexShrink:0}}/>
                  <div style={{flex:1,minWidth:0}}><p style={{fontSize:13,fontWeight:500,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{p.name}</p><p style={{fontSize:12,color:"#888"}}>€{p.price}</p></div>
                  <span style={{fontSize:12,color:"#3a8a5a",fontWeight:500,flexShrink:0}}>{p.reviews}</span>
                </div>
              ))}
            </div>
          </div>
        </>}

        {tab==="products"&&<>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
            <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:30}}>Products</h2>
            <button style={{background:"#1a1a1a",color:"#fff",border:"none",padding:"10px 20px",fontSize:13,fontWeight:500,letterSpacing:".07em",cursor:"pointer",borderRadius:2}} className="btn-dark">+ Add Product</button>
          </div>
          <div style={{background:"#fff",borderRadius:3,overflow:"hidden"}}>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
              <thead><tr style={{borderBottom:"1px solid #e8e8e0"}}>{["","Product","Category","Price","Rating","Status",""].map((h,i)=><th key={i} style={{textAlign:"left",fontSize:11,color:"#888",fontWeight:500,letterSpacing:".07em",textTransform:"uppercase",padding:"14px 16px"}}>{h}</th>)}</tr></thead>
              <tbody>{products.map(p=>(
                <tr key={p.id} style={{borderBottom:"1px solid #f4f4f0"}}>
                  <td style={{padding:"10px 16px"}}><Img src={p.image} alt={p.name} style={{width:44,height:54,objectFit:"cover",borderRadius:2}}/></td>
                  <td style={{padding:"10px 16px"}}><p style={{fontSize:13,fontWeight:500}}>{p.name}</p><p style={{fontSize:11,color:"#aaa",marginTop:2}}>{p.tag}</p></td>
                  <td style={{padding:"10px 16px",fontSize:13,color:"#888"}}>{p.category}</td>
                  <td style={{padding:"10px 16px",fontSize:13,fontWeight:500}}>€{p.price}</td>
                  <td style={{padding:"10px 16px"}}><span style={{fontSize:13}}>{p.rating} ★</span></td>
                  <td style={{padding:"10px 16px"}}><span style={{fontSize:11,padding:"3px 9px",background:"#e8f5ec",color:"#2d6a4f",borderRadius:2}}>In Stock</span></td>
                  <td style={{padding:"10px 16px"}}><div style={{display:"flex",gap:6}}><button style={{background:"none",border:"1px solid #e0e0d8",padding:"5px 12px",fontSize:12,cursor:"pointer",borderRadius:2}}>Edit</button><button style={{background:"none",border:"1px solid #e0e0d8",padding:"5px 12px",fontSize:12,cursor:"pointer",borderRadius:2,color:"#c0392b"}}><I n="trash" size={12}/></button></div></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </>}

        {["orders","customers","settings"].includes(tab)&&<div style={{textAlign:"center",padding:"80px 0",color:"#aaa"}}>
          <I n={tab==="orders"?"pkg":tab==="customers"?"users":"cog"} size={44} style={{display:"block",margin:"0 auto 18px",opacity:.2}}/>
          <h2 style={{fontFamily:"'Cormorant Garamond',serif",fontSize:26,textTransform:"capitalize",marginBottom:10}}>{tab}</h2>
          <p style={{fontSize:14}}>Connect your Node.js / MongoDB backend to populate live data here.</p>
        </div>}
      </div>
    </div>
  );
}

// ─── FOOTER ───────────────────────────────────────────────────────────────────
function Footer({ go }) {
  return (
    <footer style={{background:"#111",color:"#fff",padding:"60px 5vw 32px"}}>
      <div style={{display:"grid",gridTemplateColumns:"1.8fr 1fr 1fr 1fr",gap:36,marginBottom:48,maxWidth:1200}} className="mob-grid">
        <div>
          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:26,fontWeight:600,letterSpacing:".18em",marginBottom:14}}>LUXE</div>
          <p style={{fontSize:13,color:"#666",lineHeight:1.8,maxWidth:240,marginBottom:22}}>Timeless pieces, exceptional craftsmanship. Designed for those who value quality above all else.</p>
          <div style={{display:"flex",gap:18}}>{["Instagram","Pinterest","Twitter"].map(s=><span key={s} style={{fontSize:12,color:"#555",cursor:"pointer",letterSpacing:".04em"}}>{s}</span>)}</div>
        </div>
        {[{t:"Shop",l:["New Arrivals","Collections","Sale","Lookbook"]},{t:"Help",l:["Size Guide","Shipping","Returns","Contact"]},{t:"Company",l:["About","Sustainability","Careers","Press"]}].map(col=>(
          <div key={col.t}>
            <p style={{fontSize:11,fontWeight:500,letterSpacing:".1em",textTransform:"uppercase",marginBottom:18,color:"#aaa"}}>{col.t}</p>
            {col.l.map(l=><p key={l} style={{fontSize:13,color:"#555",marginBottom:10,cursor:"pointer"}}>{l}</p>)}
          </div>
        ))}
      </div>
      <div style={{borderTop:"1px solid #222",paddingTop:22,display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:12}}>
        <p style={{fontSize:12,color:"#444"}}>© 2024 LUXE. All rights reserved.</p>
        <div style={{display:"flex",gap:20}}>{["Privacy","Terms","Cookies"].map(l=><span key={l} style={{fontSize:12,color:"#444",cursor:"pointer"}}>{l}</span>)}</div>
        <button onClick={()=>go("admin")} style={{fontSize:11,color:"#555",background:"none",border:"1px solid #333",padding:"5px 13px",borderRadius:2,cursor:"pointer",letterSpacing:".05em"}}>Admin Panel</button>
      </div>
    </footer>
  );
}

// ─── STYLE HELPERS ────────────────────────────────────────────────────────────
const ey = {fontSize:11,fontWeight:500,letterSpacing:".15em",textTransform:"uppercase",color:"#888",marginBottom:10,display:"block"};
const st = {fontFamily:"'Cormorant Garamond',serif",fontSize:"clamp(26px,3.5vw,42px)",fontWeight:400,lineHeight:1.15,display:"block"};
const tl = {background:"none",border:"none",fontSize:13,cursor:"pointer",color:"#1a1a1a",display:"flex",alignItems:"center",gap:5,letterSpacing:".04em",textDecoration:"underline",fontFamily:"'DM Sans',sans-serif"};
