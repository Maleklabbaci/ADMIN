
import React, { useState, useCallback } from 'react';
import { 
  OperationType, PropertyType, Listing, 
  ListingStatus, SubscriptionLevel 
} from './types';
import ListingCard from './components/ListingCard';
import OptimizedImage from './components/OptimizedImage';
import ContactBox from './components/ContactBox';
import { generateContent, analyzeMarketValue } from './services/geminiService';

const Logo: React.FC<{ className?: string }> = ({ className = "h-10" }) => (
  <svg viewBox="0 0 180 40" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#10b981" />
        <stop offset="100%" stopColor="#047857" />
      </linearGradient>
    </defs>
    <path d="M10 10C10 6.68629 12.6863 4 16 4H26C29.3137 4 32 6.68629 32 10V30C32 33.3137 29.3137 36 26 36H16C12.6863 36 10 33.3137 10 30V10Z" fill="#ecfdf5" />
    <path d="M18 12V28M18 12H24C26.2091 12 28 13.7909 28 16V24C28 26.2091 26.2091 28 24 28H18" stroke="url(#logoGradient)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M22 4L22 8M14 4L14 8M30 4L30 8" stroke="#f43f5e" strokeWidth="2" strokeLinecap="round" />
    <g fill="#1e293b">
      <path d="M55 10V30H63C68.5228 30 73 25.5228 73 20C73 14.4772 68.5228 10 63 10H55ZM59 14H63C66.3137 14 69 16.6863 69 20C69 23.3137 66.3137 26 63 26H59V14Z" />
      <path d="M88.5 10L80 30H84.2L85.9 26H91.1L92.8 30H97L88.5 10ZM87.2 23L88.5 19.5L89.8 23H87.2Z" />
      <path d="M105 10V30H109V22H111.5L114.5 30H119L115.5 21.5C118.5 20.5 120 18.5 120 16C120 12.5 117.5 10 114 10H105ZM109 14H114C115.5 14 116 15 116 16C116 17 115.5 18 114 18H109V14Z" />
      <path d="M128 10V30H132V10H128Z" />
    </g>
    <path d="M145 22L152 22L145 30L152 30" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M155 22L162 22L155 30L162 30" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const MOCK_LISTINGS: Listing[] = [
  {
    id: 1,
    slug: 'villa-moderne-hydra',
    title: 'Villa d\'Exception avec Piscine',
    description: 'Une villa de haut standing située au cœur de Hydra avec une vue imprenable sur la baie d\'Alger. Matériaux nobles, domotique et sécurité 24/7. Rez-de-chaussée spacieux avec cuisine ouverte, salon majestueux et accès direct à la piscine à débordement.',
    operation_type: OperationType.SALE,
    property_type: PropertyType.HOUSE,
    price: 85000000,
    price_unit: 'DA',
    price_period: 'total',
    surface: 450,
    rooms: 6,
    bathrooms: 4,
    status: ListingStatus.PUBLISHED,
    is_boosted: true,
    stats: { views: 2450, phone_clicks: 89, saves: 45, reach_score: 95, hot_score: 92, trust_score: 98 },
    neighborhood: { average_price_sqm: 180000, price_trend: 'up', safety_score: 95 },
    user: { id: 101, name: 'Amine Immo', phone: '0555 12 34 56', location: 'Alger', verification_status: 'verified', subscription_level: SubscriptionLevel.ELITE } as any,
    city: { id: 1, name: 'Hydra, Alger' },
    images: [{ id: 1, path: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811', is_cover: true }, { id: 2, path: 'https://images.unsplash.com/photo-1613977257363-707ba9348227', is_cover: false }],
    created_at: new Date().toISOString(),
    amenities: ['Piscine', 'Garage', 'Jardin', 'Sécurité']
  }
];

const App: React.FC = () => {
  const [view, setView] = useState<'home' | 'listings' | 'detail' | 'dashboard' | 'recharge' | 'plans' | 'create' | 'insufficient' | 'success' | 'auth'>('home');
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [user, setUser] = useState<any>(null);
  const [dashTab, setDashTab] = useState<'listings' | 'stats' | 'finance'>('listings');
  const [listings, setListings] = useState<Listing[]>(MOCK_LISTINGS);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [marketAnalysis, setMarketAnalysis] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<{title: string, message: string} | null>(null);

  const [newAd, setNewAd] = useState({
    title: '',
    price: '',
    type: PropertyType.APARTMENT,
    surface: '',
    city: 'Alger',
    description: ''
  });

  const checkBalance = useCallback((price: number, onConfirm: () => void) => {
    if (!user) { setView('auth'); return; }
    if (user.wallet_balance < price) {
      setView('insufficient');
    } else { onConfirm(); }
  }, [user]);

  const executePlanChange = useCallback((plan: SubscriptionLevel, price: number) => {
    if (user?.subscription_level === plan) return;
    checkBalance(price, () => {
      setUser((prev: any) => ({
        ...prev,
        subscription_level: plan,
        wallet_balance: prev.wallet_balance - price
      }));
      setSuccessData({
        title: "Statut Mis à Jour",
        message: `Félicitations ! Votre compte est désormais en mode ${plan}.`
      });
      setView('success');
    });
  }, [user, checkBalance]);

  const openDetail = (l: Listing) => {
    setSelectedListing(l);
    setMarketAnalysis(null);
    setView('detail');
    window.scrollTo(0, 0);
  };

  const generateAiDescription = async () => {
    if (!newAd.title) return;
    setIsAiGenerating(true);
    const prompt = `Rédige une description immobilière de luxe pour "${newAd.title}" à ${newAd.city}. C'est un(e) ${newAd.type} de ${newAd.surface}m². Sois professionnel et persuasif.`;
    const desc = await generateContent(prompt);
    setNewAd(prev => ({ ...prev, description: desc }));
    setIsAiGenerating(false);
  };

  const handlePriceAnalysis = async (listing: Listing) => {
    if (user?.subscription_level !== SubscriptionLevel.ELITE) {
      setView('plans');
      return;
    }
    setIsAiGenerating(true);
    const analysis = await analyzeMarketValue(listing.title, listing.price, listing.city.name);
    setMarketAnalysis(analysis);
    setIsAiGenerating(false);
  };

  const loginMock = () => {
    setUser({
      id: 101,
      name: 'Amine Immo',
      phone: '0555 12 34 56',
      wallet_balance: 1500,
      subscription_level: SubscriptionLevel.GOLD,
      verification_status: 'verified'
    });
    setView('dashboard');
  };

  return (
    <div className="min-h-screen bg-[#fcfdfe] text-slate-900">
      
      {/* HEADER PRESTIGE */}
      <nav className="sticky top-0 z-[100] bg-white/80 backdrop-blur-2xl border-b border-slate-100 h-20 flex items-center px-6">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          <div onClick={() => setView('home')} className="cursor-pointer group">
            <Logo className="h-8 transition-transform group-hover:scale-105" />
          </div>
          <div className="flex items-center space-x-10">
            <button onClick={() => setView('listings')} className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-emerald-600">Explorer</button>
            {user ? (
              <div className="flex items-center space-x-6">
                <div onClick={() => setView('recharge')} className="px-5 py-2.5 bg-emerald-50 rounded-2xl border border-emerald-100 cursor-pointer hover:bg-emerald-100 flex items-center space-x-3 group">
                  <span className="text-xs font-black text-emerald-700">{user.wallet_balance.toLocaleString()} DA</span>
                  <i className="fas fa-plus-circle text-emerald-400 text-[10px] group-hover:rotate-90 transition-transform"></i>
                </div>
                <button onClick={() => setView('dashboard')} className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white hover:bg-emerald-600 shadow-xl shadow-slate-200 transition-all">
                  <i className="fas fa-grid-2"></i>
                </button>
              </div>
            ) : (
              <button onClick={() => setView('auth')} className="bg-emerald-600 text-white px-8 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-emerald-100 hover:bg-slate-900 transition-all">Connexion</button>
            )}
          </div>
        </div>
      </nav>

      <main className="animate-fade-in">
        
        {/* VIEW: AUTH */}
        {view === 'auth' && (
          <div className="max-w-md mx-auto px-6 py-24 text-center space-y-12">
            <h2 className="text-5xl font-black tracking-tighter italic">Bienvenue chez <span className="text-emerald-600">Dari.</span></h2>
            <div className="bg-white p-12 rounded-[3.5rem] shadow-4xl border border-slate-50 space-y-8 text-left">
              <div className="space-y-4">
                <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-4">Email</label>
                <input type="email" placeholder="amine@immo.dz" className="w-full p-6 bg-slate-50 rounded-2xl font-bold outline-none focus:ring-4 focus:ring-emerald-50 transition-all" />
              </div>
              <button onClick={loginMock} className="w-full bg-slate-900 text-white py-6 rounded-2xl font-black text-xs uppercase tracking-widest shadow-2xl hover:bg-emerald-600">Se Connecter</button>
            </div>
          </div>
        )}

        {/* VIEW: SUCCESS */}
        {view === 'success' && (
          <div className="max-w-xl mx-auto px-6 py-32 text-center space-y-10 animate-slide-up">
            <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-4xl mx-auto border border-emerald-200 shadow-2xl shadow-emerald-50"><i className="fas fa-check"></i></div>
            <h2 className="text-6xl font-black tracking-tighter italic leading-none">{successData?.title}</h2>
            <p className="text-slate-400 font-bold italic text-lg">{successData?.message}</p>
            <button onClick={() => setView('dashboard')} className="w-full bg-slate-900 text-white py-6 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-emerald-600">Continuer</button>
          </div>
        )}

        {/* VIEW: HOME HERO */}
        {view === 'home' && (
          <>
            <section className="relative h-[75vh] flex items-center justify-center px-6 overflow-hidden">
              <div className="absolute inset-0 -z-10">
                <OptimizedImage src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c" alt="Hero" className="brightness-[0.4]" aspectRatio="h-full w-full" />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#fcfdfe]"></div>
              </div>
              <div className="max-w-5xl text-center space-y-12">
                <h1 className="text-7xl md:text-9xl font-black text-white tracking-tighter leading-[0.8] animate-slide-up">Vivre au <br/> Sommet de <span className="text-emerald-400">l'Art.</span></h1>
                <div className="bg-white/95 backdrop-blur-3xl p-4 rounded-[3.5rem] shadow-4xl flex flex-col md:flex-row gap-4 max-w-3xl mx-auto border border-white/20">
                  <div className="flex-[2] flex items-center px-8 bg-slate-50 rounded-[2.5rem] border border-slate-100">
                    <i className="fas fa-map-marker-alt text-emerald-500 mr-5"></i>
                    <input type="text" placeholder="Hydra, Oran, Constantine..." className="w-full bg-transparent py-6 font-bold text-xl outline-none" />
                  </div>
                  <button onClick={() => setView('listings')} className="flex-1 bg-emerald-600 text-white py-6 rounded-[2.5rem] font-black text-2xl shadow-2xl hover:bg-slate-900 transition-all">Chercher</button>
                </div>
              </div>
            </section>
            
            <section className="max-w-7xl mx-auto px-6 py-32 space-y-24">
               <div className="flex flex-col md:flex-row justify-between items-end gap-10 border-b border-slate-100 pb-16">
                  <div className="space-y-4">
                    <h2 className="text-7xl font-black tracking-tighter italic">Les <span className="text-emerald-600">Pépites.</span></h2>
                    <p className="text-slate-400 font-bold italic text-xl">L'excellence immobilière sélectionnée par notre IA.</p>
                  </div>
                  <button onClick={() => setView('listings')} className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-emerald-600 transition-all">Voir le catalogue complet</button>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16">
                  {listings.slice(0, 3).map(l => <div key={l.id} onClick={() => openDetail(l)}><ListingCard listing={l} /></div>)}
               </div>
            </section>
          </>
        )}

        {/* VIEW: DASHBOARD */}
        {view === 'dashboard' && user && (
          <div className="max-w-7xl mx-auto px-6 py-20 space-y-20">
             <div className="flex flex-col md:flex-row justify-between items-end gap-12">
                <div className="space-y-4">
                   <h1 className="text-7xl font-black tracking-tighter italic leading-none">Mon <span className="text-emerald-600">Empire.</span></h1>
                   <div className="flex items-center space-x-4">
                      <span className="bg-slate-900 text-white px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest">{user.subscription_level} Member</span>
                      {user.verification_status === 'verified' && <span className="text-emerald-600 text-[11px] font-black uppercase tracking-tight"><i className="fas fa-check-circle mr-2"></i> Profil Vérifié</span>}
                   </div>
                </div>
                <div className="flex bg-slate-100 p-2.5 rounded-[2.5rem] shadow-inner">
                  {['listings', 'stats', 'finance'].map(t => (
                    <button key={t} onClick={() => setDashTab(t as any)} className={`px-12 py-5 rounded-[2rem] font-black text-[11px] uppercase tracking-widest transition-all ${dashTab === t ? 'bg-white text-emerald-600 shadow-2xl scale-105' : 'text-slate-400 hover:text-slate-600'}`}>
                      {t === 'listings' ? 'Annonces' : t === 'stats' ? 'Rapports' : 'Finances'}
                    </button>
                  ))}
                </div>
             </div>

             <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
               <div className="lg:col-span-2 space-y-12">
                  {dashTab === 'listings' && (
                    <div className="space-y-10">
                       <div onClick={() => setView('create')} className="p-20 border-4 border-dashed border-slate-200 rounded-[4.5rem] text-center space-y-6 hover:border-emerald-400 hover:bg-emerald-50/30 transition-all cursor-pointer group">
                          <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-[2.5rem] flex items-center justify-center text-4xl mx-auto group-hover:scale-110 group-hover:rotate-12 transition-transform"><i className="fas fa-plus"></i></div>
                          <h3 className="text-3xl font-black italic tracking-tight text-slate-900">Publier un nouveau bien</h3>
                          <p className="text-slate-400 font-bold italic text-lg">Rejoignez le marché et trouvez vos futurs acquéreurs.</p>
                       </div>
                       {listings.filter(l => l.user.id === user.id).map(l => (
                         <div key={l.id} className="bg-white p-10 rounded-[3.5rem] border border-slate-100 flex gap-10 items-center group hover:shadow-4xl transition-all">
                            <div className="w-40 h-40 rounded-[2.5rem] overflow-hidden shrink-0 shadow-2xl">
                               <OptimizedImage src={l.images[0].path} alt={l.title} aspectRatio="h-full w-full" />
                            </div>
                            <div className="flex-1 min-w-0 space-y-4">
                               <h4 className="text-3xl font-black truncate italic tracking-tighter">{l.title}</h4>
                               <div className="flex items-center space-x-10">
                                  <div className="text-center"><p className="text-[9px] font-black text-slate-300 uppercase">Vues</p><p className="text-2xl font-black">{l.stats?.views || 0}</p></div>
                                  <div className="text-center"><p className="text-[9px] font-black text-slate-300 uppercase">Appels</p><p className="text-2xl font-black text-emerald-600">{l.stats?.phone_clicks || 0}</p></div>
                               </div>
                            </div>
                            <button onClick={() => openDetail(l)} className="bg-slate-900 text-white px-10 py-5 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-emerald-600 transition-all">Gérer</button>
                         </div>
                       ))}
                    </div>
                  )}
                  {dashTab === 'stats' && (
                    <div className="bg-white p-16 rounded-[4.5rem] border border-slate-100 space-y-16">
                       <h3 className="text-4xl font-black italic tracking-tighter">Impact sur le Marché</h3>
                       <div className="grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
                          {[
                            { label: 'Visibilité', val: '4.8K', icon: 'fa-eye', color: 'text-emerald-500' },
                            { label: 'Intérêt', val: '124', icon: 'fa-heart', color: 'text-rose-500' },
                            { label: 'Conversations', val: '56', icon: 'fa-phone', color: 'text-blue-500' },
                            { label: 'Confiance', val: '98%', icon: 'fa-shield-check', color: 'text-orange-500' }
                          ].map((s, i) => (
                            <div key={i} className="space-y-4">
                               <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center text-3xl mx-auto shadow-sm"><i className={`fas ${s.icon} ${s.color}`}></i></div>
                               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{s.label}</p>
                               <p className="text-4xl font-black tracking-tighter leading-none">{s.val}</p>
                            </div>
                          ))}
                       </div>
                    </div>
                  )}
               </div>

               <div className="space-y-12">
                  <div className="bg-slate-900 p-14 rounded-[4.5rem] text-white space-y-12 relative overflow-hidden group shadow-4xl shadow-slate-300">
                     <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-600/30 blur-[100px] rounded-full -mr-32 -mt-32 group-hover:bg-emerald-600/50 transition-all"></div>
                     <div className="space-y-3 relative z-10">
                        <p className="text-[11px] font-black text-emerald-400 uppercase tracking-[0.5em]">Mon Portefeuille</p>
                        <p className="text-8xl font-black italic tracking-tighter leading-none">{user.wallet_balance.toLocaleString()} <span className="text-2xl text-slate-500 not-italic ml-2">DA</span></p>
                     </div>
                     <button onClick={() => setView('recharge')} className="w-full bg-emerald-600 py-7 rounded-[2.5rem] font-black text-2xl hover:bg-white hover:text-slate-900 transition-all shadow-2xl relative z-10">Recharger Solde</button>
                  </div>
                  <div className="bg-white p-12 rounded-[4rem] border border-slate-100 space-y-10 shadow-sm">
                     <h4 className="text-3xl font-black italic tracking-tight">Mon Abonnement</h4>
                     <div className="p-8 bg-slate-50 rounded-[3rem] border border-slate-100 flex items-center justify-between">
                        <div>
                          <p className="text-4xl font-black text-slate-900 tracking-tighter leading-none">{user.subscription_level}</p>
                          <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mt-2">Privilèges actifs</p>
                        </div>
                        <i className="fas fa-crown text-3xl text-yellow-400"></i>
                     </div>
                     <button onClick={() => setView('plans')} className="w-full py-6 rounded-2xl border border-slate-100 font-black text-[11px] uppercase tracking-widest text-slate-400 hover:border-emerald-600 hover:text-emerald-600 transition-all">Gérer l'Abonnement</button>
                  </div>
               </div>
             </div>
          </div>
        )}

        {/* VIEW: RECHARGE */}
        {view === 'recharge' && (
          <div className="max-w-3xl mx-auto px-6 py-24">
             <div className="bg-white p-20 rounded-[5rem] shadow-4xl border border-slate-100 space-y-16 text-center">
                <div className="space-y-4">
                  <h2 className="text-6xl font-black tracking-tighter italic">Alimenter mon <span className="text-emerald-600">Wallet.</span></h2>
                  <p className="text-slate-400 font-bold italic text-xl">Paiement sécurisé par cryptage bancaire.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   {[
                     { name: 'BaridiMob', icon: 'fa-envelope-open-text', color: 'bg-yellow-50 text-yellow-600' },
                     { name: 'CIB / Edahabia', icon: 'fa-credit-card', color: 'bg-blue-50 text-blue-600' }
                   ].map((m, i) => (
                     <div key={i} className="p-12 rounded-[3.5rem] border-4 border-transparent hover:border-emerald-500 cursor-pointer transition-all space-y-6 bg-slate-50 group">
                        <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center text-3xl mx-auto ${m.color} group-hover:scale-110 transition-transform`}><i className={`fas ${m.icon}`}></i></div>
                        <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-900">{m.name}</p>
                     </div>
                   ))}
                </div>
                <div className="relative">
                    <input type="number" placeholder="2500" className="w-full p-12 bg-slate-50 rounded-[3rem] font-black text-7xl focus:bg-white focus:ring-[16px] focus:ring-emerald-50 transition-all outline-none text-slate-900 shadow-inner text-center border-none" />
                    <span className="absolute right-12 top-1/2 -translate-y-1/2 text-4xl font-black text-slate-200">DA</span>
                </div>
                <button 
                  onClick={() => {
                    setUser({ ...user, wallet_balance: user.wallet_balance + 2500 });
                    setSuccessData({ title: "Solde Alimenté", message: "Votre crédit est immédiatement disponible pour vos transactions." });
                    setView('success');
                  }}
                  className="w-full bg-slate-900 text-white py-10 rounded-[3rem] font-black text-3xl hover:bg-emerald-600 transition-all shadow-4xl"
                >
                  Confirmer le Rechargement
                </button>
             </div>
          </div>
        )}

        {/* VIEW: CREATE AD */}
        {view === 'create' && (
          <div className="max-w-4xl mx-auto px-6 py-20 animate-fade-in">
             <div className="bg-white p-20 rounded-[5rem] shadow-4xl border border-slate-100 space-y-16">
                <div className="flex justify-between items-end">
                   <h2 className="text-5xl font-black tracking-tighter italic leading-none">Vendre un <span className="text-emerald-600">Bien.</span></h2>
                   <button onClick={() => setView('dashboard')} className="text-xs font-black text-slate-300 uppercase underline hover:text-rose-500 transition-colors">Annuler</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                   <div className="space-y-4">
                      <label className="text-[11px] font-black text-slate-300 uppercase tracking-widest ml-4">Intitulé de l'Annonce</label>
                      <input type="text" value={newAd.title} onChange={(e) => setNewAd({...newAd, title: e.target.value})} placeholder="Villa d'Exception à Hydra" className="w-full p-6 bg-slate-50 rounded-3xl font-bold outline-none border border-slate-100 focus:bg-white transition-all" />
                   </div>
                   <div className="space-y-4">
                      <label className="text-[11px] font-black text-slate-300 uppercase tracking-widest ml-4">Prix de Vente (DA)</label>
                      <input type="number" value={newAd.price} onChange={(e) => setNewAd({...newAd, price: e.target.value})} placeholder="95 000 000" className="w-full p-6 bg-slate-50 rounded-3xl font-bold outline-none border border-slate-100 focus:bg-white transition-all" />
                   </div>
                   <div className="space-y-4">
                      <label className="text-[11px] font-black text-slate-300 uppercase tracking-widest ml-4">Localisation</label>
                      <input type="text" value={newAd.city} onChange={(e) => setNewAd({...newAd, city: e.target.value})} placeholder="Alger, Hydra" className="w-full p-6 bg-slate-50 rounded-3xl font-bold outline-none border border-slate-100 focus:bg-white transition-all" />
                   </div>
                   <div className="space-y-4">
                      <label className="text-[11px] font-black text-slate-300 uppercase tracking-widest ml-4">Surface Totale (m²)</label>
                      <input type="number" value={newAd.surface} onChange={(e) => setNewAd({...newAd, surface: e.target.value})} placeholder="450" className="w-full p-6 bg-slate-50 rounded-3xl font-bold outline-none border border-slate-100 focus:bg-white transition-all" />
                   </div>
                </div>
                <div className="space-y-6">
                   <div className="flex justify-between items-center px-4">
                      <label className="text-[11px] font-black text-slate-300 uppercase tracking-widest">Descriptif de Prestige</label>
                      <button 
                        onClick={generateAiDescription} 
                        disabled={isAiGenerating}
                        className="text-[10px] font-black text-emerald-600 flex items-center bg-emerald-50 px-5 py-2.5 rounded-full hover:bg-emerald-100 transition-all disabled:opacity-50 group"
                      >
                        <i className={`fas fa-wand-magic-sparkles mr-3 ${isAiGenerating ? 'animate-spin' : 'group-hover:rotate-12'}`}></i> 
                        {isAiGenerating ? 'Création IA...' : 'Magie de l\'IA Dari'}
                      </button>
                   </div>
                   <textarea value={newAd.description} onChange={(e) => setNewAd({...newAd, description: e.target.value})} placeholder="Décrivez les atouts majeurs de votre propriété..." className="w-full p-10 bg-slate-50 rounded-[3.5rem] h-64 font-medium outline-none border border-slate-100 focus:bg-white shadow-inner resize-none transition-all"></textarea>
                </div>
                <button 
                  onClick={() => {
                    const ad: Listing = {
                      id: Date.now(),
                      slug: newAd.title.toLowerCase().replace(/ /g, '-'),
                      title: newAd.title,
                      description: newAd.description,
                      operation_type: OperationType.SALE,
                      property_type: newAd.type,
                      price: parseInt(newAd.price),
                      price_unit: 'DA',
                      price_period: 'total',
                      surface: parseInt(newAd.surface),
                      rooms: 4,
                      bathrooms: 2,
                      status: ListingStatus.PUBLISHED,
                      is_boosted: false,
                      user: user,
                      city: { id: 10, name: newAd.city },
                      images: [{ id: 1, path: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2', is_cover: true }],
                      created_at: new Date().toISOString(),
                      amenities: ['Vérifié'],
                      stats: { views: 0, phone_clicks: 0, saves: 0, reach_score: 50, hot_score: 10, trust_score: 95 }
                    };
                    setListings(prev => [ad, ...prev]);
                    setSuccessData({ title: "Annonce Publiée", message: "Votre bien est désormais en ligne. Préparez-vous à recevoir des visites." });
                    setView('success');
                  }}
                  className="w-full bg-slate-900 text-white py-10 rounded-[3.5rem] font-black text-3xl hover:bg-emerald-600 transition-all shadow-4xl"
                >
                  Valider la Publication
                </button>
             </div>
          </div>
        )}

      </main>

      <footer className="bg-white border-t border-slate-100 py-40 mt-40">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-12">
          <Logo className="h-12 mx-auto grayscale opacity-40 hover:grayscale-0 hover:opacity-100 transition-all duration-700" />
          <div className="flex justify-center space-x-16">
             {['Facebook', 'Instagram', 'LinkedIn', 'YouTube'].map(s => <a key={s} href="#" className="text-[11px] font-black uppercase tracking-[0.4em] text-slate-300 hover:text-emerald-600 transition-colors">{s}</a>)}
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.8em] text-slate-200 pt-16 border-t border-slate-50">© 2024 Dari Prestige. L'Excellence Immobilière au Maghreb.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
