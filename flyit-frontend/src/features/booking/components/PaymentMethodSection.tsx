import React from 'react';
import { Zap, ShieldCheck, Lock } from 'lucide-react';

export type PaymentMethodType = 'RAZORPAY' | 'SANDBOX';

interface PaymentMethodSectionProps {
     totalAmount: number;
     selectedMethod: PaymentMethodType;
     onSelectMethod: (method: PaymentMethodType) => void;
}

export const PaymentMethodSection: React.FC<PaymentMethodSectionProps> = ({
     totalAmount,
     selectedMethod,
     onSelectMethod,
}) => {
     return (
          <div className="flex flex-col gap-5 bg-surface border border-outline-variant/30 rounded-2xl p-6 shadow-xs">
               <div className="flex items-center justify-between pb-4 border-b border-outline-variant/30">
                    <div>
                         <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                              <Lock className="w-5 h-5 text-primary" />
                              Payment Method
                         </h3>
                         <p className="text-xs text-outline mt-0.5">Select your preferred payment option to complete reservation</p>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-success bg-success/10 border border-success/20 px-3 py-1 rounded-full">
                         <ShieldCheck className="w-4 h-4" />
                         <span>256-Bit Encrypted</span>
                    </div>
               </div>

               {/* Payment Options Grid */}
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Razorpay Secure Checkout */}
                    <div
                         onClick={() => onSelectMethod('RAZORPAY')}
                         className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                              selectedMethod === 'RAZORPAY'
                                   ? 'border-primary bg-primary/5 shadow-xs'
                                   : 'border-outline-variant/30 hover:border-outline-variant/60 bg-surface'
                         }`}
                    >
                         <div className="flex items-center justify-between mb-2">
                              <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                                   <ShieldCheck className="w-5 h-5" />
                              </div>
                              <span className="text-[10px] font-bold uppercase tracking-wider bg-primary text-on-primary px-2 py-0.5 rounded-full">
                                   Recommended
                              </span>
                         </div>
                         <div>
                              <p className="font-bold text-sm text-foreground">Razorpay Checkout</p>
                              <p className="text-xs text-outline mt-0.5">UPI, Cards, Netbanking</p>
                         </div>
                    </div>

                    {/* Sandbox 1-Click Pay */}
                    <div
                         onClick={() => onSelectMethod('SANDBOX')}
                         className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                              selectedMethod === 'SANDBOX'
                                   ? 'border-primary bg-primary/5 shadow-xs'
                                   : 'border-outline-variant/30 hover:border-outline-variant/60 bg-surface'
                         }`}
                    >
                         <div className="flex items-center justify-between mb-2">
                              <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                                   <Zap className="w-5 h-5" />
                              </div>
                              <span className="text-[10px] font-bold uppercase tracking-wider bg-surface-variant text-foreground px-2 py-0.5 rounded-full">
                                   Instant
                              </span>
                         </div>
                         <div>
                              <p className="font-bold text-sm text-foreground">Sandbox Demo Pay</p>
                              <p className="text-xs text-outline mt-0.5">1-Click instant test checkout</p>
                         </div>
                    </div>
               </div>

               {selectedMethod === 'RAZORPAY' && (
                    <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex items-center justify-between text-xs text-on-surface-variant">
                         <div className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                              <span className="font-semibold text-foreground">Razorpay Secure Checkout</span>
                              <span className="text-outline">• Opens Razorpay modal (UPI, Cards, Netbanking)</span>
                         </div>
                         <span className="font-bold text-primary">₹ {totalAmount.toLocaleString('en-IN')}</span>
                    </div>
               )}

               {selectedMethod === 'SANDBOX' && (
                    <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 flex items-center justify-between text-xs text-on-surface-variant">
                         <div className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
                              <span className="font-semibold text-foreground">Sandbox Gateway Active</span>
                              <span className="text-outline">• Instant verified transaction</span>
                         </div>
                         <span className="font-bold text-primary">₹ {totalAmount.toLocaleString('en-IN')}</span>
                    </div>
               )}
          </div>
     );
};

export default PaymentMethodSection;
