import React, { useState } from 'react';
import { Input, Label, TextField } from '@heroui/react';
import { CreditCard, Smartphone, Zap, ShieldCheck, Lock } from 'lucide-react';

export type PaymentMethodType = 'SANDBOX' | 'CARD' | 'UPI';

interface PaymentMethodSectionProps {
     totalAmount: number;
     selectedMethod: PaymentMethodType;
     onSelectMethod: (method: PaymentMethodType) => void;
     cardNumber?: string;
     onCardNumberChange?: (val: string) => void;
     cardHolder?: string;
     onCardHolderChange?: (val: string) => void;
     expiry?: string;
     onExpiryChange?: (val: string) => void;
     cvv?: string;
     onCvvChange?: (val: string) => void;
     upiId?: string;
     onUpiIdChange?: (val: string) => void;
}

export const PaymentMethodSection: React.FC<PaymentMethodSectionProps> = ({
     totalAmount,
     selectedMethod,
     onSelectMethod,
     cardNumber: controlledCardNumber,
     onCardNumberChange,
     cardHolder: controlledCardHolder,
     onCardHolderChange,
     expiry: controlledExpiry,
     onExpiryChange,
     cvv: controlledCvv,
     onCvvChange,
     upiId: controlledUpiId,
     onUpiIdChange,
}) => {
     const [internalCardNumber, setInternalCardNumber] = useState('4242 •••• •••• 4242');
     const [internalCardHolder, setInternalCardHolder] = useState('PASSENGER');
     const [internalExpiry, setInternalExpiry] = useState('12/28');
     const [internalCvv, setInternalCvv] = useState('888');
     const [internalUpiId, setInternalUpiId] = useState('passenger@okaxis');

     const cardNumber = controlledCardNumber ?? internalCardNumber;
     const setCardNumber = (val: string) => {
          setInternalCardNumber(val);
          onCardNumberChange?.(val);
     };

     const cardHolder = controlledCardHolder ?? internalCardHolder;
     const setCardHolder = (val: string) => {
          setInternalCardHolder(val);
          onCardHolderChange?.(val);
     };

     const expiry = controlledExpiry ?? internalExpiry;
     const setExpiry = (val: string) => {
          setInternalExpiry(val);
          onExpiryChange?.(val);
     };

     const cvv = controlledCvv ?? internalCvv;
     const setCvv = (val: string) => {
          setInternalCvv(val);
          onCvvChange?.(val);
     };

     const upiId = controlledUpiId ?? internalUpiId;
     const setUpiId = (val: string) => {
          setInternalUpiId(val);
          onUpiIdChange?.(val);
     };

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
               <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                              <span className="text-[10px] font-bold uppercase tracking-wider bg-primary text-on-primary px-2 py-0.5 rounded-full">
                                   Instant
                              </span>
                         </div>
                         <div>
                              <p className="font-bold text-sm text-foreground">Sandbox Demo Pay</p>
                              <p className="text-xs text-outline mt-0.5">1-Click instant test checkout</p>
                         </div>
                    </div>

                    {/* Credit / Debit Card */}
                    <div
                         onClick={() => onSelectMethod('CARD')}
                         className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                              selectedMethod === 'CARD'
                                   ? 'border-primary bg-primary/5 shadow-xs'
                                   : 'border-outline-variant/30 hover:border-outline-variant/60 bg-surface'
                         }`}
                    >
                         <div className="flex items-center justify-between mb-2">
                              <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                                   <CreditCard className="w-5 h-5" />
                              </div>
                         </div>
                         <div>
                              <p className="font-bold text-sm text-foreground">Credit / Debit Card</p>
                              <p className="text-xs text-outline mt-0.5">Visa, Mastercard, RuPay</p>
                         </div>
                    </div>

                    {/* UPI */}
                    <div
                         onClick={() => onSelectMethod('UPI')}
                         className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                              selectedMethod === 'UPI'
                                   ? 'border-primary bg-primary/5 shadow-xs'
                                   : 'border-outline-variant/30 hover:border-outline-variant/60 bg-surface'
                         }`}
                    >
                         <div className="flex items-center justify-between mb-2">
                              <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                                   <Smartphone className="w-5 h-5" />
                              </div>
                         </div>
                         <div>
                              <p className="font-bold text-sm text-foreground">UPI / QR</p>
                              <p className="text-xs text-outline mt-0.5">GPay, PhonePe, Paytm</p>
                         </div>
                    </div>
               </div>

               {/* Method Specific Interactive Inputs */}
               {selectedMethod === 'CARD' && (
                    <div className="bg-surface-variant/30 border border-outline-variant/30 rounded-xl p-5 flex flex-col gap-4 mt-1">
                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <TextField className="w-full flex flex-col gap-1">
                                   <Label className="text-xs font-semibold">Cardholder Name</Label>
                                   <Input
                                        value={cardHolder}
                                        onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                                        placeholder="JOHN DOE"
                                        className="h-10 text-sm font-medium"
                                   />
                              </TextField>
                              <TextField className="w-full flex flex-col gap-1">
                                   <Label className="text-xs font-semibold">Card Number</Label>
                                   <Input
                                        value={cardNumber}
                                        onChange={(e) => setCardNumber(e.target.value)}
                                        placeholder="4242 •••• •••• 4242"
                                        className="h-10 text-sm font-mono"
                                   />
                              </TextField>
                         </div>
                         <div className="grid grid-cols-2 gap-4">
                              <TextField className="w-full flex flex-col gap-1">
                                   <Label className="text-xs font-semibold">Expiry (MM/YY)</Label>
                                   <Input
                                        value={expiry}
                                        onChange={(e) => setExpiry(e.target.value)}
                                        placeholder="12/28"
                                        className="h-10 text-sm font-mono"
                                   />
                              </TextField>
                              <TextField className="w-full flex flex-col gap-1">
                                   <Label className="text-xs font-semibold">CVV</Label>
                                   <Input
                                        value={cvv}
                                        onChange={(e) => setCvv(e.target.value)}
                                        placeholder="123"
                                        type="password"
                                        maxLength={4}
                                        className="h-10 text-sm font-mono"
                                   />
                              </TextField>
                         </div>
                    </div>
               )}

               {selectedMethod === 'UPI' && (
                    <div className="bg-surface-variant/30 border border-outline-variant/30 rounded-xl p-5 flex flex-col gap-3 mt-1">
                         <TextField className="w-full flex flex-col gap-1">
                              <Label className="text-xs font-semibold">UPI ID / VPA</Label>
                              <Input
                                   value={upiId}
                                   onChange={(e) => setUpiId(e.target.value)}
                                   placeholder="username@okhdfcbank"
                                   className="h-10 text-sm"
                              />
                         </TextField>
                         <p className="text-xs text-outline">
                              A verified payment transaction request for ₹{totalAmount.toLocaleString('en-IN')} will be submitted to your UPI handle upon confirmation.
                         </p>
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
