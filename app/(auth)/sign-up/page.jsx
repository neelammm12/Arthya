import AuthForm from "@/components/auth-form";

export const metadata = { title: "Create account" };

export default function SignUpPage() {
  return <AuthForm isSignUp />;
}
