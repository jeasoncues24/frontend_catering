import React from "react"
import { render, screen, waitFor, cleanup } from "@testing-library/react"
import "@testing-library/jest-dom"
import { AppSidebar } from "@/components/app-sidebar"
import cookies from "js-cookie"

// mock de next/navigation
jest.mock("next/navigation", () => ({
  usePathname: jest.fn(() => "/admin/1/dashboard"),
  useParams: jest.fn(() => ({ id: "1" })),
}))

// mock de js-cookie
jest.mock("js-cookie", () => ({
  get: jest.fn(),
}))

// mock de componentes de UI del sidebar
jest.mock("@/components/ui/sidebar", () => ({
  Sidebar: ({ children }: any) => <div data-testid="sidebar">{children}</div>,
  SidebarHeader: ({ children }: any) => <div>{children}</div>,
  SidebarContent: ({ children }: any) => <div>{children}</div>,
  SidebarFooter: ({ children }: any) => <div>{children}</div>,
  SidebarRail: () => null,
  useSidebar: () => ({ state: "expanded" }),
}))

// mock NavMain para listar títulos de items
jest.mock("@/components/nav-main", () => ({
  NavMain: ({ items }: any) => (
    <nav>
      {items.map((item: any) => (
        <div key={item.title}>{item.title}</div>
      ))}
    </nav>
  ),
}))

// mock TeamSwitcher / NavUser
jest.mock("@/components/team-switcher", () => ({
  TeamSwitcher: () => <div>TeamSwitcher</div>,
}))

jest.mock("@/components/nav-user", () => ({
  NavUser: ({ user }: any) => <div>{user?.name || "User"}</div>,
}))

describe("AppSidebar - roles", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    cleanup()
  })

  test("ADMIN (role_id=2) ve Configuración y módulos de admin", async () => {
    ;(cookies.get as jest.Mock).mockReturnValue(
      JSON.stringify({
        name: "Admin User",
        email: "admin@test.com",
        role_id: 2,
      })
    )

    render(<AppSidebar />)

    await waitFor(() => {
      expect(screen.getByTestId("sidebar")).toBeInTheDocument()
    })

    expect(screen.getByText("Dashboard")).toBeInTheDocument()
    expect(screen.getByText("Configuración")).toBeInTheDocument()
    expect(screen.getByText("Ventas")).toBeInTheDocument()
  })

  test("CLIENT (role_id=5) no ve opciones de admin", async () => {
    ;(cookies.get as jest.Mock).mockReturnValue(
      JSON.stringify({
        name: "Client User",
        email: "client@test.com",
        role_id: 5,
      })
    )

    render(<AppSidebar />)

    await waitFor(() => {
      expect(screen.getByTestId("sidebar")).toBeInTheDocument()
    })

    expect(screen.queryByText("Configuración")).not.toBeInTheDocument()
    expect(screen.queryByText("Dashboard")).not.toBeInTheDocument()
    expect(screen.queryByText("Ventas")).not.toBeInTheDocument()
  })
})
