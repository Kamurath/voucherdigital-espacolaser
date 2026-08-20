import { useState } from 'react';
import { Copy, Check, Link2, Sparkles, Gift } from 'lucide-react';

interface QuickCopyLinksProps {
  link3ss?: string;
  link5ss?: string;
  unitName?: string;
}

export function QuickCopyLinks({ 
  link3ss = 'https://espacolaser.app.br/vouchertiangua/3ss', 
  link5ss = 'https://espacolaser.app.br/vouchertiangua',
  unitName,
}: QuickCopyLinksProps) {
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  const links = [
    {
      id: 'btn-copy-3ss',
      title: 'Voucher 3 Sessões',
      url: link3ss,
      icon: Sparkles,
      color: 'bg-sky-500 hover:bg-sky-600 dark:bg-sky-600 dark:hover:bg-sky-500 text-white',
      badge: '3 Sessões',
    },
    {
      id: 'btn-copy-5ss',
      title: 'Voucher 5 Sessões',
      url: link5ss,
      icon: Gift,
      color: 'bg-indigo-500 hover:bg-indigo-600 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white',
      badge: '5 Sessões',
    },
  ];

  const handleCopy = async (url: string, id: string) => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(id);
      setTimeout(() => {
        setCopiedLink((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedLink(id);
      setTimeout(() => {
        setCopiedLink((prev) => (prev === id ? null : prev));
      }, 2000);
    }
  };

  return (
    <div
      id="quick-copy-links-bar"
      className="flex flex-wrap items-center justify-between gap-2.5 p-2.5 sm:p-3 bg-white dark:bg-[#0d1b2e] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm"
    >
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
        <Link2 className="w-4 h-4 text-blue-500" />
        <span>
          Links Rápidos de Divulgação {unitName ? `(${unitName})` : ''}:
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {links.map((link) => {
          const isCopied = copiedLink === link.id;
          const Icon = link.icon;

          return (
            <button
              key={link.id}
              id={link.id}
              onClick={() => handleCopy(link.url, link.id)}
              disabled={!link.url}
              title={`Clique para copiar o link: ${link.url}`}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs active:scale-95 cursor-pointer disabled:opacity-50 ${
                isCopied
                  ? 'bg-emerald-600 text-white'
                  : link.color
              }`}
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-100" />
                  <span>Copiado!</span>
                </>
              ) : (
                <>
                  <Icon className="w-3.5 h-3.5 opacity-90" />
                  <span>{link.title}</span>
                  <Copy className="w-3 h-3 ml-0.5 opacity-80" />
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
