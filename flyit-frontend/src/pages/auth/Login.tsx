import FlyitLogo from '../../components/ui/FlyitLogo';
import React, { useState } from 'react';
import { Card, Input, Button, Typography, Label, Spinner } from '@heroui/react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../routing/constants';
import homeBackground from '../../assets/home_background.jpg';
import { useLogin } from '../../features/auth/hooks/useLogin';

const Login: React.FC = () => {
     const [email, setEmail] = useState('');
     const [password, setPassword] = useState('');
     const { login } = useAuth();
     const navigate = useNavigate();
     const [searchParams] = useSearchParams();
     const redirectUrl = searchParams.get('redirect');

     const { execute } = useLogin();
     const [loading, setLoading] = useState(false);
     const [error, setError] = useState<string | undefined>();

     const handleLogin = async () => {
          setLoading(true);
          const result = await execute({ email, password });
          setLoading(false);

          if (result.success && result.data) {
               login(result.data); // Update AuthContext

               // Smart Redirection based on actual API data and redirect parameter
               if (result.data.user.role === 'ROLE_AIRLINE_OWNER') {
                    navigate(ROUTES.OWNER_DASHBOARD);
               } else if (redirectUrl && redirectUrl.startsWith('/')) {
                    navigate(redirectUrl);
               } else {
                    navigate(ROUTES.HOME);
               }
          } else {
               setError(result.error || "An unexpected error occurred.");
               console.error(result.error);
          }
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
                         <Typography type="h3" className="font-bold text-tertiary">Welcome Back</Typography>
                         <Typography type="body" className="text-outline text-sm mt-1">Sign in to manage your flights</Typography>
                    </div>

                    <div className="flex flex-col gap-5">
                         {/* Error Callout */}
                         {error && (
                              <div className="p-3 bg-danger/10 border border-danger/30 rounded-md text-danger text-sm font-medium text-center">
                                   {error}
                              </div>
                         )}

                         {/* Email Field */}
                         <div className="flex flex-col gap-1.5">
                              <Label htmlFor="email" className="font-medium text-tertiary">Email Address</Label>
                              <Input
                                   id="email"
                                   type="email"
                                   placeholder="admin@flyit.com"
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

                         <Button
                              variant="primary"
                              className="w-full h-12 font-bold text-lg mt-4 rounded-md bg-primary text-on-primary hover:bg-primary/90"
                              onPress={handleLogin}
                              isPending={loading}
                         >
                              {({ isPending }) => (
                                   <>
                                        {isPending ? <Spinner color="current" size="sm" /> : null}
                                        Sign In
                                   </>
                              )}

                         </Button>

                         <div className="text-center mt-2">
                              <Typography type="body" className="text-sm text-outline">
                                   Don't have an account?
                                   <span
                                        className="text-primary font-bold cursor-pointer hover:underline ml-1"
                                        onClick={() => navigate(`${ROUTES.SIGNUP}${redirectUrl ? `?redirect=${encodeURIComponent(redirectUrl)}` : ''}`)}
                                   >
                                        Sign up
                                   </span>
                              </Typography>
                         </div>
                    </div>
               </Card>
          </div>
     );
};

export default Login;
