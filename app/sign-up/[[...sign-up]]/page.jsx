import { SignUp } from '@clerk/nextjs';
import Link from 'next/link';

export default function SignUpPage() {
  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{
        background: 'radial-gradient(ellipse at 50% 30%, rgba(16,185,129,0.1) 0%, transparent 60%), #060c1a',
      }}
    >
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <Link href="/" className="inline-block font-teko text-3xl font-bold gradient-text">
            ⚡ JATTAL WARRIORS
          </Link>
          <p className="text-slate-400 text-sm mt-1">Join the battle today</p>
        </div>
        <SignUp forceRedirectUrl="/home" />
      </div>
    </div>
  );
}
