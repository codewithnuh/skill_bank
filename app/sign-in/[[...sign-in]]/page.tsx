import { SignIn } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="flex justify-center  items-center mt-10">
      <SignIn signUpUrl="/sign-un" oauthFlow={"redirect"} />
    </div>
  );
}
