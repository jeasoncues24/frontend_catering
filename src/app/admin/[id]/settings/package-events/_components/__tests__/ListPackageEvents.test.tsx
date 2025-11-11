import React from "react"
import { render, screen } from "@testing-library/react"
import "@testing-library/jest-dom"
import ListPackageEvents from "../ListPackageEvents"
import { usePackage } from "@/hooks/use-package"

// --- Mocks globales ---

// Router
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: jest.fn(),
  }),
}))

// Hooks
jest.mock("@/hooks/use-type-events", () => ({
  useActiveTypeEvent: () => ({
    activeEvents: [],
    isLoading: false,
    error: null,
  }),
}))

jest.mock("@/hooks/use-local-event", () => ({
  useLocalesActives: () => ({
    activesLocales: [],
  }),
}))

jest.mock("@/hooks/use-package", () => ({
  usePackage: jest.fn(),
}))

const mockedUsePackage = usePackage as jest.Mock

// Servicios
jest.mock("@/services/packages/packageProvider", () => ({
  createPackage: jest.fn(),
}))

// Modal (para no montar todo el Dialog real)
jest.mock("../PackageEventModal", () => ({
  CreatePackageEventModal: ({ open }: { open: boolean }) =>
    open ? <div>Modal Crear Paquete</div> : null,
}))

// Toast
jest.mock("@/components/ui/custom-toast", () => ({
  customToast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}))

describe("ListPackageEvents", () => {
  const companyId = "company-123"
  const establishmentId = "branch-123"

  beforeEach(() => {
    jest.clearAllMocks()
  })

  test("renderiza encabezado, buscador y botón Crear paquetes", () => {
    mockedUsePackage.mockReturnValue({ packages: [] })

    render(
      <ListPackageEvents
        companyId={companyId}
        establishmentId={establishmentId}
      />
    )

    expect(screen.getByText(/Paquetes de eventos/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/Buscar paquete/i)).toBeInTheDocument()
    expect(screen.getByText(/Crear paquetes/i)).toBeInTheDocument()
  })

  test("cuando no hay paquetes muestra mensaje vacío y botón Crear mi primer paquete", () => {
    mockedUsePackage.mockReturnValue({ packages: [] })

    render(
      <ListPackageEvents
        companyId={companyId}
        establishmentId={establishmentId}
      />
    )

    expect(screen.getByText(/No tienes paquetes aún/i)).toBeInTheDocument()
    expect(
      screen.getByText(/Crear mi primer paquete/i)
    ).toBeInTheDocument()
  })

  test("cuando hay paquetes muestra tabla con columnas y datos", () => {
    mockedUsePackage.mockReturnValue({
      packages: [
        {
          id: "pack-1",
          name: "Paquete standard para matrimonio",
          description: "Paquete standard",
          price_person: 150,
          quantity_person: 100,
          total_package: 15000,
          localEvent: { name: "Fundo Elio" },
          event: { name: "Matrimonio" },
          isGift: 0,
          status: 1,
          isDetail: 0,
        },
      ],
    })

    render(
      <ListPackageEvents
        companyId={companyId}
        establishmentId={establishmentId}
      />
    )

    // Columnas clave
    expect(screen.getByText("Nombres")).toBeInTheDocument()
    expect(screen.getByText("Precio por persona")).toBeInTheDocument()
    expect(screen.getByText("Total del paquete")).toBeInTheDocument()

    // Datos del paquete mock
    expect(
      screen.getByText(/Paquete standard para matrimonio/i)
    ).toBeInTheDocument()
    expect(screen.getByText("150")).toBeInTheDocument()
    expect(screen.getByText("15000")).toBeInTheDocument()
  })
})
