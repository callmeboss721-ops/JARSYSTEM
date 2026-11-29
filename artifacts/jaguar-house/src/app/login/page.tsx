import { Welcome } from "@/components/brand/welcome";

type LoginPageProps = {
  searchParams: Promise<{ mode?: string | string[]; club?: string | string[] }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { mode, club } = await searchParams;
  const resolvedClub = club === "cannabis" ? "cannabis" : "kratom";
  return (
    <Welcome
      initialTab={mode === "register" ? "register" : "login"}
      initialClub={resolvedClub}
    />
  );
}
