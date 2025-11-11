import React from "react"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import "@testing-library/jest-dom"
import LoginPage from "../page"
import Cookies from "js-cookie"
import { customToast } from "@/components/ui/custom-toast"

// --- Mocks ---

jest.mock("js-cookie", () => ({
  set: jest.fn(),
}))

jest.mock("@/components/ui/custom-toast", () => ({
  customToast: {
    error: jest.fn(),
  },
}))

jest.mock("@/components/loading", () => ({
  Loading: ({ description }: { description: string }) => (
    <div>{description}</div>
  ),
}))

jest.mock("../_components/BannerLogin", () => ({
  __esModule: true,
  default: () => <div>BannerLogin</div>,
}))

// Silenciar el ruido de "Not implemented: navigation" de jsdom SIN tocar window.location
const originalConsoleError = console.error
beforeAll(() => {
  jest.spyOn(console, "error").mockImplementation((...args) => {
    const msg = args[0]?.toString?.() || ""
    if (msg.includes("Not implemented: navigation (except hash changes)")) {
      return
    }
    // @ts-ignore
    originalConsoleError(...args)
  })
})

afterAll(() => {
  ;(console.error as jest.Mock).mockRestore()
})

describe("LoginPage", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    // @ts-ignore
    global.fetch = jest.fn()
  })

  test("muestra toast de error si se intenta enviar con campos vacíos", async () => {
    render(<LoginPage />)

    const button = screen.getByRole("button", { name: /ingresar/i })
    fireEvent.click(button)

    await waitFor(() => {
      expect(customToast.error).toHaveBeenCalledTimes(1)
      expect(customToast.error).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Error al iniciar sesión",
          description:
            "Debe ingresar correo y contraseña para iniciar sesión",
        })
      )
    })

    expect(global.fetch).not.toHaveBeenCalled()
  })

  test("login exitoso: llama al endpoint de login y guarda cookies", async () => {
    ;(global.fetch as jest.Mock).mockResolvedValue({
      status: 200,
      json: async () => ({
        data: {
          token: "fake-token",
          refreshToken: "fake-refresh",
          user: {
            id: 10,
            name: "Admin User",
            email: "admin@test.com",
            role_id: 1,
            company: { id: 999 },
          },
        },
      }),
    } as any)

    render(<LoginPage />)

    fireEvent.change(screen.getByLabelText(/correo/i), {
      target: { value: "admin@test.com" },
    })

    fireEvent.change(screen.getByLabelText(/contraseña/i), {
      target: { value: "123456" },
    })

    const button = screen.getByRole("button", { name: /ingresar/i })
    fireEvent.click(button)

    await waitFor(() => {
      // 1) Se llamó al fetch una vez
      expect(global.fetch).toHaveBeenCalledTimes(1)

      const [calledUrl, options] = (global.fetch as jest.Mock).mock.calls[0]

      // 2) El endpoint termina en /auth/login (no nos casamos con el dominio)
      expect(String(calledUrl)).toMatch(/\/auth\/login$/)

      // 3) Método, headers y body correctos
      expect(options).toEqual(
        expect.objectContaining({
          method: "POST",
          headers: { "Content-Type": "application/json" },
        })
      )

      expect(JSON.parse(options.body as string)).toEqual({
        email: "admin@test.com",
        password: "123456",
      })

      // 4) Cookies seteadas
      expect(Cookies.set).toHaveBeenCalledWith(
        "authtoken",
        "fake-token",
        expect.any(Object)
      )
      expect(Cookies.set).toHaveBeenCalledWith(
        "refreshToken",
        "fake-refresh",
        expect.any(Object)
      )
      expect(Cookies.set).toHaveBeenCalledWith(
        "user",
        expect.any(String),
        expect.any(Object)
      )
    })

    // En flujo exitoso no debe haber toast de error
    expect(customToast.error).not.toHaveBeenCalled()
  })
})
