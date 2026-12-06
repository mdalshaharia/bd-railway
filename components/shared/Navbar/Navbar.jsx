import Image from "next/image";
import Link from "next/link";

const links = [
  { href: "/", label: "Home" },
  { href: "/search", label: "Train Information" },
  { href: "/contact", label: "Contact Us" },
];

const authLinks = [
  { href: "/sign-in", label: "Login" },
  { href: "/sign-up", label: "Register" },
];

const Navbar = () => {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-stone-200 bg-stone-100/95 shadow-sm backdrop-blur">
      <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/images/logo/logo.png"
            alt="Bangladesh Railway logo"
            width={48}
            height={48}
            priority
            className="h-11 w-11 object-contain"
          />
          <span className="text-lg font-bold leading-5 text-[#DA924E]">
            Bangladesh <span className="block">Railway</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-6 text-sm font-medium text-zinc-700 lg:flex">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="transition-colors hover:text-[#DA924E]">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/sign-in"
            className="rounded-md px-3 py-2 text-sm font-medium text-zinc-700 transition-colors hover:text-[#DA924E]"
          >
            Login
          </Link>
          <Link
            href="/sign-up"
            className="rounded-md text-[#DA924E] px-4 py-2 text-sm font-semibold"
          >
            Register
          </Link>
        </div>

        <details className="relative lg:hidden">
          <summary className="flex cursor-pointer list-none items-center rounded-md p-2 text-zinc-700 [&::-webkit-details-marker]:hidden">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h8m-8 6h16"
              />
            </svg>
          </summary>
          <div className="absolute right-0 mt-2 w-56 rounded-md border border-stone-200 bg-white p-2 shadow-lg">
            <ul className="flex flex-col text-sm font-medium text-zinc-700">
              {[...links, ...authLinks].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="block rounded-md px-3 py-2 transition-colors hover:bg-stone-100 hover:text-[#DA924E]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </details>
      </nav>
    </header>
  );
};

export default Navbar;
