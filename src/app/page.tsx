import Hero from "@/components/Hero";
import { stackServerApp } from "@/stack";

export default async function Home() {
  const user = await stackServerApp.getUser();
  const app = stackServerApp.urls;
  return (
    <div>
      <Hero signedIn={!!user} signInUrl={app.signIn} />
    </div>
  );
}
