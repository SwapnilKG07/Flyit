import FlyitLogo from '../../components/ui/FlyitLogo';
import React, { useState } from 'react';
import { Card, Input, Button, Typography, Checkbox, Label, Spinner } from '@heroui/react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../routing/constants';
import homeBackground from '../../assets/home_background.jpg';
import type { UserRole } from '../../types';
import { useSignup } from '../../features/auth/hooks/useSignup';

const Signup: React.FC = () => {
     const [name, setName] = useState('');
     const [email, setEmail] = useState('');
     const [password, setPassword] = useState('');
     const [isOwner, setIsOwner] = useState(false);

     const { login } = useAuth();
     const navigate = useNavigate();
     const [searchParams] = useSearchParams();
     const redirectUrl = searchParams.get('redirect');
     const { execute } = useSignup();
     const [loading, setLoading] = useState(false);
     const [error, setError] = useState<string>();
     const handleSignup = async () => {
          setLoading(true);
          const selectedRole: UserRole = isOwner ? 'ROLE_AIRLINE_OWNER' : 'ROLE_USER';
          const signupResult = await execute({
               fullName: name,
               email,
               password,
               role: selectedRole,
               'phone': ''
          })
          if (!signupResult.success) {
               setLoading(false);
               setError(signupResult.error);
               return;
          }
          if (signupResult.success && signupResult.authResponse) {
               login(signupResult.authResponse);
          }
          if (selectedRole === 'ROLE_AIRLINE_OWNER') {
               navigate(ROUTES.OWNER_DASHBOARD);
          } else {
               if (redirectUrl && redirectUrl.startsWith('/')) {
               navigate(redirectUrl);
          } else {
               navigate(ROUTES.HOME);
          }
          }
          setLoading(false)
     };

     return (
          <div className="min-h-screen flex items-center justify-center relative px-4 bg-background">
               <div className="absolute inset-0 z-0 overflow-hidden">
                    <div
                         className="w-full h-full bg-cover bg-center absolute inset-0 blur-sm scale-105 opacity-80 dark:opacity-40"
                         style={{ backgroundImage: `url(${homeBackground})` }}
                    />
                    <div className="absolute inset-0 bg-black/40 dark:bg-black/70"></div>
               </div>

               <Card className="relative z-10 w-full max-w-md p-8 bg-surface/90 backdrop-blur-md shadow-2xl border-none rounded-md">
                    <div className="text-center mb-8">
                         <div className="flex justify-center mb-3">
                         <FlyitLogo size="lg" />
                    </div>
                         <Typography type="h3" className="font-bold text-tertiary">Create Account</Typography>
                         <Typography type="body" className="text-outline text-sm mt-1">Join FlyIT to book and manage flights</Typography>
                    </div>

                    <div className="flex flex-col gap-4">
                         
                         {/* Error Callout */}
                         {error && (
                              <div className="p-3 bg-danger/10 border border-danger/30 rounded-md text-danger text-sm font-medium text-center">
                                   {error}
                              </div>
                         )}

                         {/* Name Field */}
                         <div className="flex flex-col gap-1.5">
                              <Label htmlFor="name" className="font-medium text-tertiary">Full Name</Label>
                              <Input
                                   id="name"
                                   type="text"
                                   placeholder="John Doe"
                                   aria-label="Full Name"
                                   value={name}
                                   onChange={(e) => setName(e.target.value)}
                              />
                         </div>

                         {/* Email Field */}
                         <div className="flex flex-col gap-1.5">
                              <Label htmlFor="email" className="font-medium text-tertiary">Email Address</Label>
                              <Input
                                   id="email"
                                   type="email"
                                   placeholder="john@example.com"
                                   aria-label="Email Address"
                                   value={email}
                                   onChange={(e) => setEmail(e.target.value)}
                              />
                         </div>

                         {/* Password Field */}
                         <div className="flex flex-col gap-1.5">
                              <Label htmlFor="password" className="font-medium text-tertiary">Password</Label>
                              <Input
                                   id="password"
                                   type="password"
                                   placeholder="••••••••"
                                   aria-label="Password"
                                   value={password}
                                   onChange={(e) => setPassword(e.target.value)}
                              />
                         </div>
                         {/* Role Toggle */}
                         <div className="flex items-center mt-2 p-3 bg-surface-variant/30 rounded-md border border-outline-variant/50">
                              <Checkbox
                                   id="role-checkbox"
                                   isSelected={isOwner}
                                   onChange={setIsOwner}
                              >
                                   <Checkbox.Content className="flex items-center gap-3 w-full cursor-pointer">
                                        <Checkbox.Control>
                                             <Checkbox.Indicator />
                                        </Checkbox.Control>
                                        <span className="text-sm font-medium text-tertiary select-none">
                                             I am an Airline Partner
                                        </span>
                                   </Checkbox.Content>
                              </Checkbox>
                         </div>
                         <Button
                              variant="primary"
                              className="w-full h-12 font-bold text-lg mt-2 rounded-md bg-primary text-on-primary hover:bg-primary/90"
                              onPress={handleSignup}
                              isPending={loading}
                         >
                              {({ isPending }) => (
                                   <>
                                        {isPending ? <Spinner color="current" size="sm" /> : null}
                                        Create Account
                                   </>
                              )}
                         </Button>

                         <div className="text-center mt-2">
                              <Typography type="body" className="text-sm text-outline">
                                   Already have an account?
                                   <span
                                        className="text-primary font-bold cursor-pointer hover:underline ml-1"
                                        onClick={() => navigate(`${ROUTES.LOGIN}${redirectUrl ? `?redirect=${encodeURIComponent(redirectUrl)}` : ''}`)}
                                   >
                                        Sign in
                                   </span>
                              </Typography>
                         </div>
                    </div>
               </Card>
          </div>
     );
};

export default Signup;
