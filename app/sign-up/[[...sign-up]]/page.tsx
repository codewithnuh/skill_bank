import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="flex justify-center  items-center mt-10">
      <SignUp signInUrl="/sign-in" oauthFlow={"redirect"} />
    </div>
  );
}
