"use client"

import Link from "next/link"
import { useAuth } from "@/context/AuthContext"
import { useRouter } from "next/navigation"

export function Header() {
  const { user, logout } = useAuth()
  const router = useRouter()

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  return (
    <header style={{ backgroundColor: "#012c4e" }} className="shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/portfolios" className="text-2xl font-bold text-white">
          Estação da Luz
        </Link>

        <div className="flex items-center gap-4">
          {user && (
            <>
              <span className="text-sm text-gray-100">{user.name}</span>
              <button
                onClick={handleLogout}
                className="px-3 py-1 rounded text-sm font-medium text-white"
                style={{ backgroundColor: "#ead292", color: "#012c4e" }}
              >
                Sair
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
