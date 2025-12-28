
import React, { useState } from 'react';
import { User, SubscriptionLevel } from '../types';

interface ContactBoxProps {
  owner: User;
  currentUser: any; 
  onUpgrade: () => void;
}

const ContactBox: React.FC<ContactBoxProps> = ({ owner, currentUser, onUpgrade }) => {
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const isGoldOrElite = currentUser?.subscription_level === SubscriptionLevel.GOLD || 
                        currentUser?.subscription_level === SubscriptionLevel.ELITE;

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || isSending) return;
    
    setIsSending(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsSending(false);
    setIsSent(true);
    setMessage('');
    
    setTimeout(() => setIsSent(false), 5000);
  };

  return (
    <div className="bg-white rounded-[3.5rem] p-10 shadow-4xl shadow-slate-200 border border-slate-50 space-y-10 animate-fade-in">
      <div className="flex items-center space-x-6 pb-8 border-b border-slate-50">
        <div className="relative">
          <div className="w-20 h-20 bg-slate-900 text-white rounded-[2.2rem] flex items-center justify-center font-black text-2xl shadow-2xl border-4 border-white">
            {owner.name.charAt(0)}
          </div>
          {owner.verification_status === 'verified' && (
            <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg border-2 border-white">
               <i className="fas fa-check text-white text-[10px]"></i>
            </div>
          )}
        </div>
        <div>
          <h4 className="text-2xl font-black italic leading-tight tracking-tighter">{owner.name}</h4>
          <div className="flex items-center space-x-2 mt-1">
             <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-widest border border-emerald-100">{owner.subscription_level} Member</span>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex justify-between items-end ml-4">
          <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">Ligne Directe</p>
          {isGoldOrElite && <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Connecté</span>}
        </div>
        
        {isGoldOrElite ? (
          <a href={`tel:${owner.phone}`} className="flex items-center justify-between p-7 bg-slate-900 text-white rounded-[2rem] shadow-2xl hover:bg-emerald-600 transition-all group">
            <div className="flex items-center space-x-5">
              <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center group-hover:bg-white/20 transition-all">
                <i className="fas fa-phone"></i>
              </div>
              <span className="text-xl font-black italic tracking-tighter">{owner.phone}</span>
            </div>
            <i className="fas fa-arrow-right opacity-30 group-hover:opacity-100 group-hover:translate-x-2 transition-all"></i>
          </a>
        ) : (
          <div className="relative group overflow-hidden rounded-[2.5rem] border border-slate-100 bg-slate-50/50">
            <div className="flex items-center justify-between p-8 text-slate-400 blur-[8px] select-none opacity-40">
              <div className="flex items-center space-x-5">
                <div className="w-12 h-12 bg-slate-200 rounded-2xl flex items-center justify-center">
                  <i className="fas fa-phone"></i>
                </div>
                <span className="text-xl font-black italic">05 55 XX XX XX</span>
              </div>
            </div>
            <div className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-[4px] opacity-0 group-hover:opacity-100 transition-all duration-700">
              <button 
                onClick={onUpgrade}
                className="bg-white px-10 py-5 rounded-2xl shadow-4xl border border-emerald-100 flex items-center space-x-4 transform scale-90 group-hover:scale-100 transition-all duration-500"
              >
                <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center text-xs">
                  <i className="fas fa-lock"></i>
                </div>
                <div className="text-left">
                   <p className="text-[11px] font-black text-emerald-700 uppercase tracking-widest">Débloquer</p>
                   <p className="text-[8px] font-bold text-slate-400 uppercase">Accès Gold Requis</p>
                </div>
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-6 pt-2">
        <div className="flex justify-between items-end ml-4">
          <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">Message de l'acheteur</p>
          <span className="text-[9px] font-bold text-slate-400 italic">Réponse prioritaire</span>
        </div>
        <form onSubmit={handleSendMessage} className="space-y-5">
          <div className="relative">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ex: Bonjour, je suis intéressé par votre villa..."
              className="w-full p-8 bg-slate-50 border-none rounded-[2.5rem] text-sm font-medium focus:bg-white focus:ring-8 focus:ring-emerald-50 transition-all h-48 outline-none resize-none shadow-inner text-slate-900"
            ></textarea>
            {isSent && (
              <div className="absolute inset-0 bg-emerald-600/95 rounded-[2.5rem] flex flex-col items-center justify-center text-white space-y-4 animate-fade-in backdrop-blur-md z-20">
                <i className="fas fa-check-circle text-5xl"></i>
                <div className="text-center">
                   <p className="font-black uppercase text-[12px] tracking-widest">Message Envoyé !</p>
                   <p className="text-[10px] opacity-70 mt-1 font-bold">L'annonceur recevra une notification SMS.</p>
                </div>
              </div>
            )}
          </div>
          <button 
            type="submit"
            disabled={isSending || isSent || !message.trim()}
            className={`w-full py-7 rounded-[2rem] font-black text-[12px] uppercase tracking-[0.2em] transition-all shadow-2xl flex items-center justify-center space-x-4 ${
              isSending || isSent || !message.trim() ? 'bg-slate-100 text-slate-300 shadow-none' : 'bg-slate-900 text-white hover:bg-emerald-600 shadow-slate-100'
            }`}
          >
            {isSending ? (
              <i className="fas fa-circle-notch fa-spin text-xl"></i>
            ) : (
              <>
                <i className="fas fa-paper-plane text-xs"></i>
                <span>Envoyer la Demande</span>
              </>
            )}
          </button>
        </form>
      </div>

      {!isGoldOrElite && (
        <div className="p-8 bg-gradient-to-br from-emerald-50 to-white rounded-[2.5rem] border border-emerald-100 flex items-start space-x-5">
           <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-emerald-500 shadow-sm shrink-0">
              <i className="fas fa-star"></i>
           </div>
           <div>
              <p className="text-[11px] font-black text-emerald-900 uppercase tracking-tight">Boostez votre recherche</p>
              <p className="text-[9px] font-bold text-emerald-700/70 leading-relaxed mt-1">
                Les membres <span className="underline">GOLD</span> économisent en moyenne 14 jours de recherche grâce à l'accès direct aux propriétaires.
              </p>
           </div>
        </div>
      )}
    </div>
  );
};

export default ContactBox;
