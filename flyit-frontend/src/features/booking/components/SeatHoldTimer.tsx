import React, { useEffect, useState } from 'react';
import { Clock, AlertTriangle, RefreshCw, Lock } from 'lucide-react';
import { Button } from '@heroui/react';

interface SeatHoldTimerProps {
    expiresAt: number;
    onExpire?: () => void;
    onRefreshHold?: () => Promise<void>;
    isRefreshing?: boolean;
    seatCodes?: string[];
}

export const SeatHoldTimer: React.FC<SeatHoldTimerProps> = ({
    expiresAt,
    onExpire,
    onRefreshHold,
    isRefreshing = false,
    seatCodes = []
}) => {
    const [timeLeftSeconds, setTimeLeftSeconds] = useState<number>(() => {
        return Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
    });

    useEffect(() => {
        const calculateRemaining = () => {
            const diff = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
            setTimeLeftSeconds(diff);
            if (diff <= 0 && onExpire) {
                onExpire();
            }
        };

        calculateRemaining();
        const interval = setInterval(calculateRemaining, 1000);

        return () => clearInterval(interval);
    }, [expiresAt, onExpire]);

    const minutes = Math.floor(timeLeftSeconds / 60);
    const seconds = timeLeftSeconds % 60;
    const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    // Total duration is 10 minutes (600s)
    const totalDurationSeconds = 600;
    const progressPercent = Math.min(100, Math.max(0, (timeLeftSeconds / totalDurationSeconds) * 100));

    const isUrgent = timeLeftSeconds <= 120 && timeLeftSeconds > 0;
    const isExpired = timeLeftSeconds <= 0;

    return (
        <div className={`w-full rounded-2xl border transition-all shadow-xs overflow-hidden mb-6 ${
            isExpired
                ? 'bg-danger/5 border-danger/40 text-danger'
                : isUrgent
                ? 'bg-warning/10 border-warning/50 text-warning-foreground animate-pulse'
                : 'bg-primary/5 border-primary/20 text-foreground'
        }`}>
            <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start sm:items-center gap-3.5">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${
                        isExpired
                            ? 'bg-danger/20 text-danger'
                            : isUrgent
                            ? 'bg-warning text-warning-foreground'
                            : 'bg-primary/20 text-primary'
                    }`}>
                        {isExpired ? (
                            <AlertTriangle className="w-5 h-5" />
                        ) : isUrgent ? (
                            <Clock className="w-5 h-5 animate-spin" style={{ animationDuration: '3s' }} />
                        ) : (
                            <Lock className="w-5 h-5" />
                        )}
                    </div>

                    <div>
                        <div className="flex items-center gap-2">
                            <span className="font-bold text-sm sm:text-base">
                                {isExpired
                                    ? 'Seat Hold Expired'
                                    : isUrgent
                                    ? 'Hurry! Seats Releasing Soon'
                                    : 'Seats Reserved & Locked'}
                            </span>
                            {seatCodes.length > 0 && (
                                <span className="text-xs px-2 py-0.5 rounded-full font-mono font-bold bg-surface border border-outline-variant/30 text-primary">
                                    {seatCodes.join(', ')}
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-outline mt-0.5">
                            {isExpired
                                ? 'Your temporary reservation hold has expired. Please refresh your hold to keep your seats.'
                                : isUrgent
                                ? 'Complete checkout now before your seats are made available to other passengers.'
                                : 'We are temporarily holding these seats for you for 10 minutes.'}
                        </p>
                    </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 self-end sm:self-center shrink-0">
                    <div className="text-right">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-outline block">
                            Time Left
                        </span>
                        <span className={`font-mono text-2xl font-extrabold tracking-tight ${
                            isExpired
                                ? 'text-danger'
                                : isUrgent
                                ? 'text-amber-500'
                                : 'text-primary'
                        }`}>
                            {formattedTime}
                        </span>
                    </div>

                    {isExpired && onRefreshHold && (
                        <Button
                            variant="secondary"
                            className="font-bold rounded-lg text-xs h-9 px-3 bg-danger text-on-danger hover:bg-danger/90 cursor-pointer flex items-center gap-1.5"
                            isDisabled={isRefreshing}
                            onPress={onRefreshHold}
                        >
                            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                            {isRefreshing ? 'Renewing...' : 'Extend Hold'}
                        </Button>
                    )}
                </div>
            </div>

            {/* Countdown Progress Line */}
            <div className="w-full h-1.5 bg-outline-variant/20 overflow-hidden">
                <div
                    className={`h-full transition-all duration-1000 ${
                        isExpired
                            ? 'w-0 bg-danger'
                            : isUrgent
                            ? 'bg-amber-500'
                            : 'bg-primary'
                    }`}
                    style={{ width: `${progressPercent}%` }}
                />
            </div>
        </div>
    );
};
