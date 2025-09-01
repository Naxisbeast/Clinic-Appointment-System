import { useState } from 'react'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { SignInForm } from '@/components/auth/SignInForm'
import { SignUpForm } from '@/components/auth/SignUpForm'

export const Auth = () => {
  const [isSignUp, setIsSignUp] = useState(false)

  return (
    <AuthLayout
      title={isSignUp ? 'Create Account' : 'Welcome Back'}
      subtitle={isSignUp ? 'Sign up to get started with CASS' : 'Sign in to your CASS account'}
    >
      {isSignUp ? (
        <SignUpForm onToggleMode={() => setIsSignUp(false)} />
      ) : (
        <SignInForm onToggleMode={() => setIsSignUp(true)} />
      )}
    </AuthLayout>
  )
}