import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(180deg, #fff7ed 0%, #ffffff 60%)",
    }}>
      <SignIn />
    </div>
  );
}

