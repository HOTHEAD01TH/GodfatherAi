import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full">
        <SignUp signInUrl="/sign-in" redirectUrl="/dashboard" routing="hash" />
      </div>
    </div>
  );
} 