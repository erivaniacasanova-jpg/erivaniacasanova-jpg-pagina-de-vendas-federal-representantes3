import React, { useState, useRef, useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { WhatsAppButton } from './WhatsAppButton';
import { HelpPopupButton } from './HelpPopupButton';
import { VideoTestimonialsCarousel } from './VideoTestimonialsCarousel';
import { Representante, REPRESENTANTE_PADRAO } from '../representantes';

interface EntrancePopupProps {
  isVisible: boolean;
  onAccept?: (name: string) => void;
  representante?: Representante;
}

interface RevealProps {
  children: React.ReactNode;
  variant?: 'up' | 'left' | 'right' | 'zoom';
  delay?: number;
  className?: string;
}

/** Revela o conteúdo com movimento suave quando ele entra na tela ao rolar. */
const Reveal: React.FC<RevealProps> = ({ children, variant = 'up', delay = 0, className = '' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const variantClass = variant === 'left' ? 'reveal-left' : variant === 'right' ? 'reveal-right' : variant === 'zoom' ? 'reveal-zoom' : '';
  return (
    <div
      ref={ref}
      className={`reveal ${variantClass} ${visible ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

interface DraggablePhotoRowProps {
  id: string;
  items: { src: string; alt: string }[];
  borderColorClass: string;
  objectFitClass?: string;
}

const DraggablePhotoRow: React.FC<DraggablePhotoRowProps> = ({
  id,
  items,
  borderColorClass,
  objectFitClass = 'object-contain',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isMouseDownRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftStartRef = useRef(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0 || !containerRef.current) return;
    isMouseDownRef.current = true;
    startXRef.current = e.pageX - containerRef.current.offsetLeft;
    scrollLeftStartRef.current = containerRef.current.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isMouseDownRef.current || !containerRef.current) return;
    const x = e.pageX - containerRef.current.offsetLeft;
    const diff = x - startXRef.current;
    if (Math.abs(diff) > 4) {
      containerRef.current.scrollLeft = scrollLeftStartRef.current - diff;
    }
  };

  const handleMouseUpOrLeave = () => {
    isMouseDownRef.current = false;
  };

  return (
    <div
      id={id}
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUpOrLeave}
      onMouseLeave={handleMouseUpOrLeave}
      className="snap-row w-full overflow-x-auto no-scrollbar py-2 px-4 sm:px-6 cursor-grab active:cursor-grabbing flex gap-3 sm:gap-4 select-none"
      style={{
        WebkitOverflowScrolling: 'touch',
        touchAction: 'pan-x pan-y',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
      }}
    >
      {items.map((item, idx) => (
        <div
          key={idx}
          className={`w-[44vw] min-w-[155px] max-w-[210px] h-56 sm:w-48 sm:h-64 shrink-0 rounded-2xl overflow-hidden border-2 ${borderColorClass} bg-slate-900 shadow-sm select-none transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_40px_rgba(124,58,237,0.35)]`}
        >
          <img
            src={item.src}
            alt={item.alt}
            className={`w-full h-full ${objectFitClass} pointer-events-none`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
          />
        </div>
      ))}
    </div>
  );
};

/**
 * EntrancePopup Component
 * Version 5.6.0 - Added todobrasil.jpeg and "Após se cadastrar" caption with dynamic representatives support.
 */
export const EntrancePopup: React.FC<EntrancePopupProps> = ({ 
  isVisible, 
  representante = REPRESENTANTE_PADRAO 
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const finalSectionRef = useRef<HTMLDivElement>(null);
  const [isVideoPopupOpen, setIsVideoPopupOpen] = useState(false);
  const [showFloatingCta, setShowFloatingCta] = useState(false);
  const [isAtFinalSection, setIsAtFinalSection] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(maxScroll > 0 ? Math.min(1, scrollY / maxScroll) : 0);

      // 1. Oculto no topo, visível após primeira rolagem
      if (scrollY > 40) {
        setShowFloatingCta(true);
      } else {
        setShowFloatingCta(false);
      }

      // 2. Detecta se a viewport alcançou a seção final
      if (finalSectionRef.current) {
        const rect = finalSectionRef.current.getBoundingClientRect();
        // Quando o topo da seção final entra no terço inferior da viewport ou o usuário chega perto do fim
        const windowHeight = window.innerHeight;
        if (rect.top <= windowHeight - 120) {
          setIsAtFinalSection(true);
        } else {
          setIsAtFinalSection(false);
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Pega o link de cadastro do representante atual preservando parâmetros da URL
  const getCadastroLink = () => {
    let url = representante.linkCadastro || REPRESENTANTE_PADRAO.linkCadastro;

    if (typeof window !== 'undefined' && window.location.search) {
      const search = window.location.search;
      url += url.includes('?') ? `&${search.slice(1)}` : search;
    }

    return url;
  };

  const TESTIMONIAL_PHOTOS = [
    "https://res.cloudinary.com/dls9nwecf/image/upload/v1764148119/ft3_izcncc.jpg",
    "https://res.cloudinary.com/dls9nwecf/image/upload/v1764148119/ft1_qtchdi.jpg",
    "https://res.cloudinary.com/dls9nwecf/image/upload/v1764148119/ft4_ocxv2r.jpg",
    "https://res.cloudinary.com/dls9nwecf/image/upload/v1764148119/ft5_ex2c86.jpg",
    "https://res.cloudinary.com/dls9nwecf/image/upload/v1764148119/ft2_kirdkw.jpg"
  ];

  const HERO_PHOTOS = [
    "https://res.cloudinary.com/dkn2uhqwy/image/upload/v1764321619/Imagem_do_WhatsApp_de_2025-11-28_%C3%A0_s_06.06.48_70220e49_fgpeel.jpg",
    "https://res.cloudinary.com/dkn2uhqwy/image/upload/v1764321619/Imagem_do_WhatsApp_de_2025-11-28_%C3%A0_s_06.06.48_37c5f838_aagilm.jpg",
    "https://res.cloudinary.com/dkn2uhqwy/image/upload/v1764321619/Imagem_do_WhatsApp_de_2025-11-28_%C3%A0_s_06.06.48_a4efd1dd_uwmikh.jpg",
    "https://res.cloudinary.com/dkn2uhqwy/image/upload/v1764321619/Imagem_do_WhatsApp_de_2025-11-28_%C3%A0_s_06.06.46_611df844_tua7cc.jpg",
    "https://res.cloudinary.com/dkn2uhqwy/image/upload/v1764321619/Imagem_do_WhatsApp_de_2025-11-28_%C3%A0_s_06.06.47_5faec697_nizkm3.jpg",
    "https://res.cloudinary.com/dkn2uhqwy/image/upload/v1764321619/Imagem_do_WhatsApp_de_2025-11-28_%C3%A0_s_06.06.47_d5e6fb5f_rsvrfj.jpg",
    "https://res.cloudinary.com/dkn2uhqwy/image/upload/v1764321619/Imagem_do_WhatsApp_de_2025-11-28_%C3%A0_s_06.06.47_7120015c_nps3oy.jpg",
    "https://res.cloudinary.com/dkn2uhqwy/image/upload/v1764321619/Imagem_do_WhatsApp_de_2025-11-28_%C3%A0_s_06.06.47_00664a2e_zuvilq.jpg",
    "https://res.cloudinary.com/dkn2uhqwy/image/upload/v1764321620/Imagem_do_WhatsApp_de_2025-11-28_%C3%A0_s_06.06.47_b3394148_yvxkjn.jpg",
    "https://res.cloudinary.com/dkn2uhqwy/image/upload/v1764321620/Imagem_do_WhatsApp_de_2025-11-28_%C3%A0_s_06.06.48_bdfc30a0_obbmqw.jpg",
    "https://res.cloudinary.com/dkn2uhqwy/image/upload/v1764321620/Imagem_do_WhatsApp_de_2025-11-28_%C3%A0_s_06.06.49_eb20c866_ybugp8.jpg"
  ];

  const chatItems = HERO_PHOTOS.map((src, idx) => ({ src, alt: `Chat ${idx + 1}` }));
  const photoItems = TESTIMONIAL_PHOTOS.map((src, idx) => ({
    src,
    alt: `Associado ${idx + 1}`,
  }));

  const toggleVideoPopup = () => {
    setIsVideoPopupOpen(!isVideoPopupOpen);
  };

  if (!isVisible) return null;

  return (
    <div 
      ref={scrollRef} 
      className="w-full bg-[#060713] text-slate-100 min-h-screen relative"
    >
      
      {/* Barra de progresso da leitura */}
      <div className="fixed top-0 left-0 right-0 h-1 z-[60] bg-white/5 pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-fuchsia-500 transition-[width] duration-150 ease-out"
          style={{ width: `${scrollProgress * 100}%` }}
        />
      </div>

      <div className="w-full relative">
        {/* Brilho ambiente do topo */}
        <div aria-hidden="true" className="glow-pulse pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[720px] max-w-[130vw] h-[420px] rounded-full bg-purple-600/25 blur-[110px]" />

        {/* SEÇÃO PRINCIPAL - Imagem do Título R2 */}
        <div className="w-full pb-0">
          <div className="w-full pt-8 md:pt-12 pb-2 px-6">
            <div className="max-w-4xl mx-auto text-center">

              {/* LOGOTIPO OFICIAL */}
              <div className="hero-in flex justify-center mb-5 md:mb-6 relative">
                <img 
                  src="https://videos.suanetturbinada.com.br/Background.webp" 
                  alt="Federal Associados" 
                  width={858}
                  height={226}
                  style={{ width: '100%', maxWidth: '280px', height: 'auto', aspectRatio: '858 / 226', display: 'block', margin: '0 auto' }} 
                  loading="eager"
                  fetchPriority="high"
                  {...({ fetchpriority: 'high' } as React.ImgHTMLAttributes<HTMLImageElement>)}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="max-w-[220px] sm:max-w-[260px] md:max-w-[280px] h-auto object-contain"
                />
              </div>

              {/* TÍTULO PRINCIPAL ACIMA DA PRIMEIRA IMAGEM */}
              <div className="hero-in hero-in-1 flex justify-center mb-4 relative">
                <span className="inline-flex items-center gap-2 rounded-full border border-purple-400/40 bg-purple-500/10 px-4 py-1.5 text-[11px] sm:text-xs font-bold tracking-[0.18em] uppercase text-purple-200">
                  Vivo <span className="text-fuchsia-400">•</span> TIM <span className="text-fuchsia-400">•</span> Claro
                </span>
              </div>
              <h2 className="hero-in hero-in-2 relative text-[26px] sm:text-3xl md:text-4xl lg:text-5xl font-black text-white text-center tracking-tight leading-[1.12] mb-3 max-w-3xl mx-auto">
                VOCÊ ESTÁ CANSADO DE PLANOS DE INTERNET CAROS E QUE{' '}
                <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-fuchsia-400 bg-clip-text text-transparent">
                  NÃO DURA O MÊS TODO?
                </span>
              </h2>
              <p className="hero-in hero-in-3 relative text-sm sm:text-base md:text-lg text-slate-300 font-medium leading-relaxed mb-6 max-w-xl mx-auto text-center">
                Descubra um mundo de vantagens com os planos de internet 4G e 5G da Federal Associados, nas coberturas Vivo, Claro e TIM.
              </p>
              
              {/* IMAGEM PRINCIPAL DOS PLANOS */}
              <Reveal variant="zoom" className="mb-6 relative">
                <div aria-hidden="true" className="glow-pulse pointer-events-none absolute inset-x-8 top-10 bottom-10 rounded-[32px] bg-gradient-to-r from-blue-600/30 via-purple-600/30 to-fuchsia-600/30 blur-2xl" />
                <div className="flex justify-center relative">
                  <img 
                    src="https://videos.suanetturbinada.com.br/planos.webp" 
                    alt="Planos Federal Associados - Internet Móvel Vivo, TIM e Claro" 
                    width={1024}
                    height={1536}
                    style={{ width: '100%', maxWidth: '700px', height: 'auto', aspectRatio: '2 / 3', display: 'block', margin: '0 auto' }} 
                    loading="eager"
                    fetchPriority="high"
                    {...({ fetchpriority: 'high' } as React.ImgHTMLAttributes<HTMLImageElement>)}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="rounded-2xl border border-purple-500/20"
                  />
                </div>
                <h1 className="relative text-sm sm:text-base font-bold text-slate-200 tracking-wide mt-4 text-center max-w-xl mx-auto">
                  Com a Federal Associados você tem Internet Móvel nas coberturas Vivo, TIM e Claro
                </h1>
              </Reveal>

              {/* CARDS DE BENEFÍCIOS */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 pb-6 max-w-3xl mx-auto">
                {[
                  "Cadastro sem consulta ao SPC/SERASA",
                  "Sem fidelidade",
                  "Sem comprovação de renda"
                ].map((benefit, idx) => (
                  <Reveal key={idx} delay={idx * 130} variant={idx === 0 ? 'left' : idx === 2 ? 'right' : 'up'}>
                  <div
                    className="flex items-center gap-3 p-4 h-full bg-[#0d0f22] border border-purple-500/25 rounded-2xl shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-purple-400/60 hover:shadow-[0_16px_36px_rgba(124,58,237,0.30)]"
                  >
                    <div className="flex-shrink-0 w-10 h-10 bg-purple-950/80 border border-purple-500/40 text-purple-300 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6 text-purple-300" />
                    </div>
                    <p className="text-left text-slate-100 font-bold text-sm md:text-base leading-tight">
                      {benefit}
                    </p>
                  </div>
                  </Reveal>
                ))}
              </div>


              {/* E O MELHOR + IMAGEM FEDERALAPPS.JPG */}
              <Reveal className="max-w-3xl mx-auto text-center space-y-4 pt-2 pb-6">
                <p className="text-xl md:text-3xl text-white font-black leading-snug tracking-tight">
                  E o melhor: seus apps favoritos{' '}
                  <span className="bg-gradient-to-r from-blue-400 to-fuchsia-400 bg-clip-text text-transparent">sem descontar da franquia</span>
                </p>
                <div className="flex justify-center">
                  <img 
                    src="https://videos.suanetturbinada.com.br/federalapps.jpg" 
                    alt="Aplicativos e Redes Sociais Ilimitados" 
                    style={{ width: '100%', maxWidth: '700px', height: 'auto', display: 'block', margin: '0 auto' }} 
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="rounded-2xl border border-purple-500/20"
                  />
                </div>
              </Reveal>

              {/* BLOCO: TEXTO E BOTÃO COM A IMAGEM FEDERALCELULAR.JPEG */}
              <Reveal className="pt-2 pb-1 max-w-2xl mx-auto text-center space-y-6">
                <p className="text-xl md:text-3xl text-white font-black leading-snug tracking-tight">
                  Mais economia, mais internet, <span className="bg-gradient-to-r from-blue-400 to-fuchsia-400 bg-clip-text text-transparent">mais liberdade</span> para você.
                </p>

                {/* IMAGEM FEDERALCELULAR.JPEG */}
                <div className="flex justify-center pt-2 pb-2">
                  <img 
                    src="https://videos.suanetturbinada.com.br/federalcelular.jpeg" 
                    alt="Federal Celular" 
                    style={{ width: '100%', maxWidth: '700px', height: 'auto', display: 'block', margin: '0 auto' }} 
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="rounded-2xl border border-purple-500/20"
                  />
                </div>
                
                {/* IMAGEM FEDERAL111.JPG */}
                <div className="flex justify-center pt-4 pb-2">
                  <img 
                    src="https://videos.suanetturbinada.com.br/federal111.jpg" 
                    alt="Federal Associados" 
                    style={{ width: '100%', maxWidth: '700px', height: 'auto', display: 'block', margin: '0 auto' }} 
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="rounded-2xl border border-purple-500/20"
                  />
                </div>
              </Reveal>

            </div>
          </div>
        </div>

        {/* SEÇÃO CONHEÇA A FEDERAL ASSOCIADOS */}
        <div className="w-full pb-10">
          <div className="w-full pt-4 pb-8 px-6">
            <div className="max-w-4xl mx-auto">
              <Reveal className="text-center space-y-8">
                <div className="text-lg md:text-xl text-slate-200 font-semibold space-y-4 max-w-3xl mx-auto">
                  <p className="text-white font-black text-xl md:text-3xl tracking-tight">Aqui, sua internet dura o mês inteiro.</p>
                  <p className="text-slate-300">Franquia grande, benefícios exclusivos e cobertura para área urbana e rural, onde houver sinal da operadora escolhida.</p>
                  
                  <h2 className="text-white font-black text-xl md:text-2xl pt-2">
                    Por que confiar na Federal Associados?
                  </h2>

                  {/* CARDS DE CREDIBILIDADE */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 pb-2 max-w-2xl mx-auto text-slate-100 font-bold">
                    <div className="bg-[#0d0f22] border border-purple-500/25 rounded-2xl p-4 shadow-sm flex items-center justify-center text-center transition-all duration-300 hover:-translate-y-1 hover:border-purple-400/60 hover:shadow-[0_16px_36px_rgba(124,58,237,0.30)]">
                      +14 anos de atuação
                    </div>
                    <div className="bg-[#0d0f22] border border-indigo-500/25 rounded-2xl p-4 shadow-sm flex items-center justify-center text-center transition-all duration-300 hover:-translate-y-1 hover:border-purple-400/60 hover:shadow-[0_16px_36px_rgba(124,58,237,0.30)]">
                      +100 mil brasileiros conectados
                    </div>
                    <div className="bg-[#0d0f22] border border-purple-500/25 rounded-2xl p-4 shadow-sm flex items-center justify-center text-center transition-all duration-300 hover:-translate-y-1 hover:border-purple-400/60 hover:shadow-[0_16px_36px_rgba(124,58,237,0.30)]">
                      5 troféus de reconhecimento
                    </div>
                  </div>

                  <p className="pt-2 text-slate-300 font-medium">
                    A Federal Associados trabalha com as grandes operadoras do Brasil: Vivo, TIM e Claro.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>

          {/* SEÇÃO CHIPS / OPERADORAS */}
          <Reveal variant="zoom" className="w-full max-w-4xl mx-auto mb-4 space-y-6 pt-6">
             <div className="text-center px-4 space-y-6">
                
                <div className="flex justify-center py-2">
                  <img 
                    src="https://videos.suanetturbinada.com.br/federal3.jpg" 
                    alt="Cobertura com as operadoras Vivo, TIM e Claro" 
                    className="w-full max-w-2xl h-auto object-contain rounded-2xl border border-blue-500/20"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="space-y-4 text-center max-w-3xl mx-auto">
                  <p className="text-base md:text-xl text-slate-200 font-semibold leading-relaxed">
                    Como associado, você usa a mesma cobertura das operadoras, mas com condições de plano empresarial: o plano escolhido fica vinculado ao CNPJ da Federal Associados. É assim que você navega muito mais, pagando menos.
                  </p>
                  <p className="text-lg md:text-2xl text-white font-black leading-relaxed tracking-tight">
                    Escolha seu plano hoje e conecte-se a uma internet turbinada de verdade.
                  </p>
                  
                  {/* IMAGEM TODOBRASIL.JPEG */}
                  <div className="flex justify-center pt-4">
                    <img 
                      src="https://videos.suanetturbinada.com.br/todobrasil.jpeg" 
                      alt="Todo o Brasil" 
                      style={{ width: '100%', maxWidth: '700px', height: 'auto', display: 'block', margin: '0 auto' }} 
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="rounded-2xl border border-indigo-500/30"
                    />
                  </div>

                  {/* LEGENDA: Após se cadastrar */}
                  <h2 className="text-lg md:text-2xl text-white font-bold leading-relaxed pt-2">
                    Após se cadastrar
                  </h2>

                  {/* IMAGEM FEDERALCHIPS.JPG */}
                  <div className="flex justify-center pt-2">
                    <img 
                      src="https://videos.suanetturbinada.com.br/federalchips.jpg" 
                      alt="Ativação através de Chip físico ou eSIM" 
                      style={{ width: '100%', maxWidth: '700px', height: 'auto', display: 'block', margin: '0 auto' }} 
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="rounded-2xl border border-indigo-500/30"
                    />
                  </div>

                  <p className="text-sm md:text-base text-slate-300 font-medium pt-1">
                    Escolha entre chip físico ou eSIM, conforme a opção disponível para o seu aparelho.
                  </p>

                  {/* COMO FUNCIONA EM 3 PASSOS */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-6 text-left">
                    {[
                      { n: '1', t: 'Escolha seu plano', d: 'Vivo, TIM ou Claro, na cobertura que funciona para você.' },
                      { n: '2', t: 'Faça seu cadastro', d: 'Online, sem consulta ao SPC/SERASA e sem comprovar renda.' },
                      { n: '3', t: 'Receba e navegue', d: 'Chip físico em casa ou eSIM, conforme o seu aparelho.' },
                    ].map((step, idx) => (
                      <Reveal key={step.n} delay={idx * 140}>
                        <div className="h-full bg-[#0d0f22] border border-purple-500/25 rounded-2xl p-4 transition-all duration-300 hover:-translate-y-1 hover:border-purple-400/60">
                          <div className="w-9 h-9 mb-3 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-black flex items-center justify-center shadow-lg">
                            {step.n}
                          </div>
                          <p className="text-white font-black text-sm md:text-base">{step.t}</p>
                          <p className="text-slate-400 font-medium text-xs md:text-sm leading-relaxed mt-1">{step.d}</p>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                </div>
             </div>
          </Reveal>
        </div>

        {/* ÁREA DOS CARROSSÉIS */}
        <div className="w-full bg-[#050611] border-y border-purple-900/30 py-10 px-0 relative">
           <div className="w-full space-y-8">
              
               <div className="w-full">
                  <div className="max-w-4xl mx-auto px-4 mb-3">
                    <p className="text-base md:text-xl font-black text-white tracking-tight">
                      Resultados e conversas reais no WhatsApp{' '}
                      <span className="swipe-hint text-purple-300 text-sm md:text-base font-bold">arraste para o lado →</span>
                    </p>
                  </div>
                  <DraggablePhotoRow
                    id="chats-carousel"
                    items={chatItems}
                    borderColorClass="border-purple-500/40 hover:border-purple-400"
                    objectFitClass="object-contain"
                  />
               </div>

               <div className="w-full">
                  <div className="max-w-4xl mx-auto px-4 mb-3">
                    <p className="text-base md:text-xl font-black text-white tracking-tight">
                      Nossos associados por todo o Brasil{' '}
                      <span className="swipe-hint text-indigo-300 text-sm md:text-base font-bold">arraste para o lado →</span>
                    </p>
                  </div>
                  <DraggablePhotoRow
                    id="photos-carousel"
                    items={photoItems}
                    borderColorClass="border-indigo-500/40 hover:border-indigo-400"
                    objectFitClass="object-cover"
                  />
               </div>

               <VideoTestimonialsCarousel />
           </div>
        </div>

        {/* SEÇÃO FINAL */}
        <div 
          ref={finalSectionRef}
          className="w-full bg-[#060713] py-14 px-6 text-center border-t border-purple-900/30 relative"
        >
          <Reveal variant="zoom" className="max-w-3xl mx-auto relative">
            <div aria-hidden="true" className="glow-pulse pointer-events-none absolute inset-x-10 -top-6 bottom-0 rounded-full bg-purple-600/20 blur-[80px]" />
            <div className="space-y-3 relative">
              <p className="text-[28px] md:text-4xl text-white font-black leading-tight tracking-tight">
                Pronto para economizar e{' '}
                <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-fuchsia-400 bg-clip-text text-transparent">navegar muito mais?</span>
              </p>
              <p className="text-base md:text-lg text-slate-300 font-semibold leading-relaxed">
                Sem consulta ao SPC/SERASA, sem fidelidade e sem comprovar renda. Escolha seu plano agora.
              </p>
            </div>

            {/* BOTÃO DA SEÇÃO FINAL - APARECE QUANDO O VISITANTE CHEGA AO FINAL DA PÁGINA */}
            <div className="pt-8 flex flex-col items-center relative">
              <a 
                href={getCadastroLink()}
                target="_blank"
                rel="noopener noreferrer"
                id="btn-final-cta-turbinada"
                className="cta-shine bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white font-black text-base sm:text-lg md:text-xl py-4 px-8 sm:py-5 sm:px-10 rounded-2xl shadow-[0_20px_50px_rgba(99,102,241,0.50)] border border-purple-400/40 flex items-center justify-center gap-2 tracking-wider uppercase hover:opacity-95 hover:-translate-y-0.5 active:scale-95 transition-all text-center whitespace-nowrap cursor-pointer select-none"
              >
                QUERO INTERNET TURBINADA
              </a>
              <p className="mt-4 text-xs sm:text-sm text-slate-400 font-semibold">
                Cadastro online <span className="text-purple-400">•</span> Chip físico ou eSIM <span className="text-purple-400">•</span> Cancele quando quiser
              </p>
            </div>
          </Reveal>
        </div>
      </div>

      {/* CTA FLUTUANTE CENTRALIZADO NA VIEWPORT - APARECE APÓS PRIMEIRA ROLAGEM E OCULTA NA SEÇÃO FINAL */}
      <div 
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-40 px-3 w-auto max-w-[calc(100vw-6.5rem)] sm:max-w-md transition-all duration-300 ${
          showFloatingCta && !isAtFinalSection 
            ? 'opacity-100 translate-y-0 pointer-events-auto' 
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <a 
          href={getCadastroLink()}
          target="_blank"
          rel="noopener noreferrer"
          id="btn-floating-cta-turbinada"
          className="cta-shine pointer-events-auto block bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white font-black text-base sm:text-lg md:text-xl py-4 px-7 sm:py-5 sm:px-10 rounded-2xl shadow-2xl border border-purple-400/40 flex items-center justify-center gap-2 tracking-wider uppercase hover:opacity-95 active:scale-95 transition-transform text-center whitespace-nowrap cursor-pointer select-none"
        >
          QUERO INTERNET TURBINADA
        </a>
      </div>

      <HelpPopupButton isVisible={showFloatingCta} />
      <WhatsAppButton representante={representante} isVisible={showFloatingCta} />

      {/* Popup de Depoimentos em Vídeo (Full Screen) */}
      {isVideoPopupOpen && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col">
          <div className="absolute top-4 right-4 z-50">
            <button 
              onClick={toggleVideoPopup}
              className="bg-white/20 hover:bg-white/30 text-white p-3 rounded-full"
            >
              <X className="w-8 h-8" />
            </button>
          </div>
          <div className="flex-1 w-full h-full">
            <iframe 
              src="https://depoimentos.erivaniacasanova.workers.dev" 
              className="w-full h-full border-none"
              title="Depoimentos em Vídeo"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </div>
  );
};
