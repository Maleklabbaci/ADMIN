
import React from 'react';
import type { Listing } from '../types';
import OptimizedImage from './OptimizedImage';

interface ListingCardProps {
  listing: Listing;
}

const ListingCard: React.FC<ListingCardProps> = React.memo(({ listing }) => {
  const coverImage = listing.images.find(img => img.is_cover) || listing.images[0];
  const isHot = (listing.stats?.hot_score || 0) > 80;
  const trustScore = listing.stats?.trust_score || 0;
  
  return (
    <div className={`group bg-white rounded-[3.5rem] shadow-sm hover:shadow-4xl overflow-hidden transform hover:-translate-y-4 transition-all duration-700 cursor-pointer border ${listing.is_boosted ? 'border-emerald-500/30 ring-[12px] ring-emerald-500/5' : 'border-slate-100'}`}>
      <div className="relative overflow-hidden aspect-[1.1/1]">
        {listing.is_boosted && (
          <div className="absolute top-8 right-8 bg-slate-900 text-white text-[10px] font-black px-6 py-3 rounded-full z-10 shadow-4xl flex items-center space-x-3 border border-white/10">
            <i className="fas fa-crown text-yellow-400"></i>
            <span className="tracking-widest uppercase">EXCLUSIF</span>
          </div>
        )}

        {isHot && (
          <div className="absolute top-8 left-8 z-10 bg-white/95 backdrop-blur-md text-orange-600 px-5 py-2.5 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center shadow-2xl border border-white/50">
            <i className="fas fa-fire-flame-curved mr-3 animate-pulse"></i> DEMANDE ÉLEVÉE
          </div>
        )}

        {trustScore > 90 && (
           <div className="absolute bottom-8 left-8 z-10 bg-emerald-500 text-white px-4 py-2 rounded-2xl text-[8px] font-black uppercase tracking-widest shadow-xl flex items-center">
              <i className="fas fa-shield-check mr-2"></i> CERTIFIÉ
           </div>
        )}
        
        <OptimizedImage 
          src={coverImage.path} 
          alt={listing.title} 
          aspectRatio="h-full w-full"
          className="group-hover:scale-115 transition-transform duration-[2000ms] ease-out"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
      </div>
      
      <div className="p-10 space-y-8">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{listing.property_type}</span>
            <span className="w-1.5 h-1.5 bg-slate-200 rounded-full"></span>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{listing.city.name}</span>
          </div>
          {listing.user.subscription_level === 'Elite' && (
            <div className="w-7 h-7 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center border border-emerald-100 shadow-sm" title="Agence Elite">
               <i className="fas fa-certificate text-[10px]"></i>
            </div>
          )}
        </div>
        
        <h3 className="text-3xl font-black text-slate-900 truncate tracking-tighter italic">{listing.title}</h3>
        
        <div className="flex items-center justify-between pt-8 border-t border-slate-50">
          <div className="space-y-1">
             <p className="text-4xl font-black text-emerald-600 tracking-tighter leading-none">
               {listing.price.toLocaleString()} <span className="text-lg font-bold text-slate-300 ml-1">DA</span>
             </p>
             <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Expertise Dari : Prix Juste</p>
          </div>
          <div className="flex items-center space-x-6">
             <div className="text-right">
                <p className="text-[9px] font-black text-slate-300 uppercase leading-none">Surface</p>
                <p className="text-xl font-black italic">{listing.surface}m²</p>
             </div>
             <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                <i className="fas fa-arrow-right text-xs"></i>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default ListingCard;
