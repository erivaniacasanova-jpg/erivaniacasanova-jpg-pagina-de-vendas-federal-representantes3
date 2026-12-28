import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

interface HelpPopupButtonProps {
  isVisible?: boolean;
}

export const HelpPopupButton: React.FC<HelpPopupButtonProps> = ({ isVisible = true }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isIframeLoading, setIsIframeLoading] = useState(true);
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleOpen = () => {
    setIsIframeLoading(true);
    setShowFallback(false);
    setIsOpen(true);
  };

  // Se o conteúdo incorporado não carregar (ex.: bloqueio de iframe no ambiente),
  // oferece abrir o mesmo endereço em nova guia em vez de deixar a janela vazia.
  useEffect(() => {
    if (!isOpen || !isIframeLoading) return;
    const timer = window.setTimeout(() => setShowFallback(true), 5000);
    return () => window.clearTimeout(timer);
  }, [isOpen, isIframeLoading]);

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <>
      {/* Botão flutuante de ajuda + balão de orientação posicionados acima do WhatsApp */}
      <div
        aria-hidden={!isVisible}
        className={`fixed bottom-[176px] sm:bottom-[160px] right-5 sm:right-6 z-[70] flex flex-col items-end gap-2.5 pointer-events-none transition-all duration-300 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
        }`}
      >
        {/* Balão de orientação com seta apontando para baixo */}
        <button
          type="button"
          onClick={handleOpen}
          tabIndex={isVisible ? 0 : -1}
          aria-label="Clique aqui e veja como funciona"
          className={`relative bg-white text-slate-900 font-bold text-xs sm:text-[13px] leading-snug px-3.5 py-2 rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.35)] border border-slate-200/90 max-w-[195px] sm:max-w-none sm:whitespace-nowrap text-center cursor-pointer hover:bg-slate-50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 ${
            isVisible ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <span>Clique aqui e veja como funciona</span>
          {/* Seta apontando para baixo direcionada à bolinha */}
          <span
            aria-hidden="true"
            className="absolute -bottom-1.5 right-6 w-3 h-3 bg-white border-r border-b border-slate-200/90 rotate-45"
          />
        </button>

        {/* Bolinha flutuante circular branca com símbolo ? verde */}
        <button
          type="button"
          onClick={handleOpen}
          tabIndex={isVisible ? 0 : -1}
          aria-label="Veja como funciona"
          className={`w-16 h-16 rounded-full bg-white text-[#16a34a] border border-slate-200/80 shadow-[0_10px_28px_rgba(0,0,0,0.35)] flex items-center justify-center transition-transform duration-200 hover:scale-110 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 ${
            isVisible ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <svg
            className="w-8 h-8"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
            <circle cx="12" cy="17.25" r="0.9" fill="currentColor" stroke="none" />
          </svg>
        </button>
      </div>

      {/* Pop-up modal centralizado */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Como funciona"
          onClick={handleClose}
          className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-2 sm:p-4 md:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-6xl h-[92vh] sm:h-[90vh] bg-white rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Botão fechar X sempre visível no canto superior direito */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Fechar"
              className="absolute top-3 right-4 z-20 w-11 h-11 rounded-full bg-white/95 hover:bg-slate-100 text-slate-800 border border-slate-200 shadow-md flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Indicador discreto de carregamento antes do conteúdo aparecer */}
            {isIframeLoading && !showFallback && (
              <div className="absolute inset-0 z-10 bg-white flex items-center justify-center pointer-events-none">
                <div className="w-8 h-8 rounded-full border-[3px] border-slate-200 border-t-[#16a34a] animate-spin" />
              </div>
            )}

            {showFallback && isIframeLoading && (
              <div className="absolute inset-0 z-10 bg-white flex flex-col items-center justify-center gap-4 px-6 text-center">
                <p className="text-slate-800 font-bold text-base sm:text-lg">
                  Veja como funciona
                </p>
                <a
                  href="https://comofunciona.suanetturbinada.com.br"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#16a34a] hover:bg-[#15803d] text-white font-black text-sm sm:text-base py-3.5 px-7 rounded-2xl shadow-lg tracking-wide uppercase transition-colors"
                >
                  Abrir como funciona
                </a>
              </div>
            )}

            {/* Conteúdo incorporado sem barra de URL/endereço */}
            <iframe
              src="https://comofunciona.suanetturbinada.com.br"
              title="Como funciona"
              onLoad={() => setIsIframeLoading(false)}
              className="w-full h-full flex-1 border-0 bg-white"
              loading="eager"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </>
  );
};

export default HelpPopupButton;
