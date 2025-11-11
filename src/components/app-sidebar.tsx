"use client"

import * as React from "react"
import {
  Calendar,
  CalendarCheck,
  ChartNoAxesCombined,
  ChefHat,
  CircleUserRound,
  File,
  FileChartLine,
  FileText,
  LayoutDashboard,
  PackageSearch,
  Settings,
  ShoppingCart,
  SquareActivity,
  Store,
  Truck,
} from "lucide-react"

import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import { useParams, usePathname } from "next/navigation"
import cookies from "js-cookie"

type NavItem = {
  title: string
  url: string
  icon?: any
  isActive?: boolean
  roles?: string[]
  items?: NavItem[]
}

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()
  const params = useParams()
  const { state } = useSidebar()

  const companyId = params.id as string

  const [email, setEmail] = React.useState("")
  const [name, setName] = React.useState("")
  const [roleId, setRoleId] = React.useState("")

  React.useEffect(() => {
    const user = cookies.get("user")
    if (!user) return

    try {
      const data = JSON.parse(user)
      setName(data.name || "")
      setEmail(data.email || "")
      setRoleId(String(data.role_id || ""))
    } catch (error) {
      console.error("Error parsing user cookie", error)
    }
  }, [])

  // Mapea tal cual tu tabla
  const ROLE = {
    SUPER_ADMIN: "1",
    ADMIN: "2",
    MANAGER: "3",
    COLLABORATOR: "4",
    CLIENT: "5",
    MAESTRO_CEREMONIA: "6",
  } as const

  const baseUrl = `/admin/${companyId}`

  const navMain: NavItem[] = [
    {
      title: "Dashboard",
      url: "dashboard",
      icon: LayoutDashboard,
      roles: [ROLE.SUPER_ADMIN, ROLE.ADMIN],
    },
    {
      title: "Agenda",
      url: "event-quote",
      icon: Calendar,
      roles: [ROLE.SUPER_ADMIN, ROLE.ADMIN],
    },
    {
      title: "Ventas",
      url: "sales",
      icon: ShoppingCart,
      roles: [ROLE.SUPER_ADMIN, ROLE.ADMIN],
    },
    {
      title: "Servicios",
      url: "#",
      icon: SquareActivity,
      roles: [ROLE.SUPER_ADMIN, ROLE.ADMIN],
      items: [
        {
          title: "Categoria de servicios",
          url: "category-services",
        },
        {
          title: "Servicios",
          url: "services-for-clients",
        },
      ],
    },
    {
      title: "Productos",
      url: "#",
      icon: PackageSearch,
      roles: [ROLE.SUPER_ADMIN, ROLE.ADMIN],
      items: [
        {
          title: "Categoria de productos",
          url: "category-products",
        },
        {
          title: "Productos",
          url: "products",
        },
      ],
    },
    {
      title: "Arma tu menú",
      url: "menu",
      icon: ChefHat,
      roles: [ROLE.SUPER_ADMIN, ROLE.ADMIN],
    },
    {
      title: "Cotizaciones",
      url: "proforma-quotes",
      icon: File,
      roles: [ROLE.SUPER_ADMIN, ROLE.ADMIN],
    },
    {
      title: "Logistica",
      url: "logistic",
      icon: Truck,
      roles: [ROLE.SUPER_ADMIN, ROLE.ADMIN],
    },
    {
      title: "Clientes",
      url: "customer",
      icon: CircleUserRound,
      roles: [ROLE.SUPER_ADMIN, ROLE.ADMIN],
    },
    {
      title: "Inventario",
      url: "kardex",
      icon: FileChartLine,
      roles: [ROLE.SUPER_ADMIN, ROLE.ADMIN],
    },
    {
      title: "Reportes",
      url: "reports",
      icon: ChartNoAxesCombined,
      roles: [ROLE.SUPER_ADMIN, ROLE.ADMIN],
    },
    {
      title: "Comprobantes Electronicos",
      url: "electronic-voucher",
      icon: FileText,
      roles: [ROLE.SUPER_ADMIN, ROLE.ADMIN],
    },
    {
      title: "Mi sucursal",
      url: "commerce",
      icon: Store,
      roles: [ROLE.SUPER_ADMIN, ROLE.ADMIN],
    },
    {
      title: "Configuración",
      url: "#",
      icon: Settings,
      roles: [ROLE.SUPER_ADMIN, ROLE.ADMIN],
      items: [
        {
          title: "Empresa",
          url: "settings/company",
        },
        {
          title: "Sucursales",
          url: "settings/establishment",
        },
        {
          title: "Colaboradores",
          url: "settings/users",
        },
        {
          title: "Proveedores",
          url: "settings/providers",
        },
        {
          title: "Locales",
          url: "settings/local",
        },
        {
          title: "Tipos de eventos",
          url: "settings/type-events",
        },
        {
          title: "Paquetes",
          url: "settings/package-events",
        },
      ],
    },
  ]

  const filterByRole = (items: NavItem[], role: string): NavItem[] => {
    return items
      .filter((item) => {
        if (item.roles && item.roles.length > 0) {
          return item.roles.includes(role)
        }
        // sin roles definidos -> visible para todos
        return true
      })
      .map((item) => {
        const fullItemUrl =
          item.url.startsWith("#") || item.url.startsWith("http")
            ? item.url
            : `${baseUrl}/${item.url}`

        const children = item.items ? filterByRole(item.items, role) : undefined

        const isActive = fullItemUrl === pathname
        const isParentActive = children?.some((sub) => sub.isActive)

        return {
          ...item,
          url: fullItemUrl,
          isActive: isActive || !!isParentActive,
          items: children,
        }
      })
      .filter((item) => {
        // no mostrar padres "#" sin hijos visibles
        if (item.url === "#" && (!item.items || item.items.length === 0)) {
          return false
        }
        return true
      })
  }

  // Mientras no tengo rol, no muestro menú (evita parpadeo con cosas que no le tocan)
  const navMainItems = roleId ? filterByRole(navMain, roleId) : []

  const data = {
    user: {
      name,
      email,
    },
    teams: [
      {
        name: "Acme Inc",
        logo: CalendarCheck,
        plan: "Enterprise",
      },
    ],
  }

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMainItems} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
