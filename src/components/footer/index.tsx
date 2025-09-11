"use client";

import Link from "next/link";

const logout = () => {
  fetch("/api/auth/logout", { method: "POST" }).then(() => {
    location.href = "/";
  });
};

export default function Footer() {
  return (
    <footer className="row-start-3 flex gap-[24px] flex-wrap items-center justify-center">
      <Link href="#" onClick={logout}>
        Logout
      </Link>
    </footer>
  );
}
