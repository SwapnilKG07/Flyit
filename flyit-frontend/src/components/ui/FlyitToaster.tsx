import React from 'react';
import { Toaster, resolveValue, toast, type Toast } from 'react-hot-toast';
import { CheckCircle2, AlertCircle, Info, Loader2, X } from 'lucide-react';

interface ToastConfig {
    icon: React.ReactNode;
    badgeBg: string;
    borderGlow: string;
    accentBar: string;
    title: string;
}

const getToastConfig = (type: Toast['type']): ToastConfig => {
    switch (type) {
        case 'success':
            return {
                icon: <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 stroke-[2.2]" />,
                badgeBg: 'bg-emerald-500/10 border border-emerald-500/20',
                borderGlow: 'hover:border-emerald-500/40',
                accentBar: 'bg-emerald-500',
                title: 'Success',
            };
        case 'error':
            return {
                icon: <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 stroke-[2.2]" />,
                badgeBg: 'bg-rose-500/10 border border-rose-500/20',
                borderGlow: 'hover:border-rose-500/40',
                accentBar: 'bg-rose-500',
                title: 'Attention',
            };
        case 'loading':
            return {
                icon: <Loader2 className="w-5 h-5 text-primary animate-spin stroke-[2.2]" />,
                badgeBg: 'bg-primary/10 border border-primary/20',
                borderGlow: 'hover:border-primary/40',
                accentBar: 'bg-primary',
                title: 'Processing',
            };
        default:
            return {
                icon: <Info className="w-5 h-5 text-sky-600 dark:text-sky-400 stroke-[2.2]" />,
                badgeBg: 'bg-sky-500/10 border border-sky-500/20',
                borderGlow: 'hover:border-sky-500/40',
                accentBar: 'bg-sky-500',
                title: 'Notification',
            };
    }
};

const CustomToastCard: React.FC<{ toast: Toast }> = ({ toast: t }) => {
    const config = getToastConfig(t.type);
    const content = resolveValue(t.message, t);

    return (
        <div
            className={`
                group relative flex items-start gap-3.5 pl-3.5 pr-2.5 py-3 rounded-2xl
                bg-surface/95 backdrop-blur-md text-foreground
                border border-outline-variant/40 shadow-xl shadow-black/8 dark:shadow-black/40
                transition-all duration-300 ease-out select-none
                min-w-[300px] max-w-[420px] pointer-events-auto
                ${config.borderGlow}
                ${t.visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 -translate-y-2 scale-95 pointer-events-none'}
            `}
            role="status"
            aria-live="polite"
        >
            {/* Subtle left accent bar */}
            <div className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${config.accentBar}`} />

            {/* Icon Pill */}
            <div className={`shrink-0 flex items-center justify-center w-9 h-9 rounded-xl ${config.badgeBg} shadow-xs`}>
                {config.icon}
            </div>

            {/* Message Body */}
            <div className="flex-1 min-w-0 pt-0.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant/70 mb-0.5">
                    {config.title}
                </div>
                <div className="text-sm font-medium text-foreground leading-snug break-words">
                    {content}
                </div>
            </div>

            {/* Dismiss Button */}
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    toast.dismiss(t.id);
                }}
                className="shrink-0 p-1 text-on-surface-variant/60 hover:text-foreground hover:bg-surface-variant/50 rounded-lg transition-colors cursor-pointer mt-0.5"
                aria-label="Close notification"
            >
                <X className="w-4 h-4" />
            </button>
        </div>
    );
};

export const FlyitToaster: React.FC = () => {
    return (
        <Toaster
            position="top-right"
            containerStyle={{
                top: 76,
                right: 20,
            }}
            toastOptions={{
                duration: 4000,
            }}
        >
            {(t) => <CustomToastCard toast={t} />}
        </Toaster>
    );
};
export default FlyitToaster;
