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
import { NavProjects } from "@/components/nav-projects"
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
import cookies from "js-cookie";


export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {

  const pathname = usePathname()
  const params = useParams()

  const companyId = params.id as string
  const [isEmail, setIsEmail] = React.useState("")
  const [isUser, setIsUser] = React.useState("");
  const [isRol, setIsRol] = React.useState("");


  React.useEffect(() => {
    const user = cookies.get("user");
    if (user) {
      const data = JSON.parse(user ?? "");
      setIsUser(data.name);
      setIsRol(data.role_id);
      setIsEmail(data.email);
    }
  }, [])

  const data = {
    user: {
      name: isUser,
      email: isEmail
    },
    teams: [
      {
        name: "Acme Inc",
        logo: CalendarCheck,
        plan: "Enterprise",
      },
    ],
    navMain:  [
      {
        title: "Dashboard",
        url: "dashboard",
        icon: LayoutDashboard,
        isActive: true,
      },
      {
        title: "Agenda",
        url: "event-quote",
        icon: Calendar,
      },
      {
        title: "Ventas",
        url: "sales",
        icon: ShoppingCart
      },
      {
        title: "Servicios",
        url: "#",
        icon: SquareActivity,
        items: [
          {
            title: "Categoria de servicios",
            url: "category-services"
          },
          {
            title: "Servicios",
            url: "services-for-clients"
          }
        ]
      },
      {
        title: "Productos",
        url: "#",
        icon: PackageSearch,
        items: [
          {
            title: "Categoria de productos",
            url: "category-products"
          },
          {
            title: "Productos",
            url: "products"
          }
        ]
      },
      {
        title: "Arma tu menú",
        url: "menu",
        icon: ChefHat,
        // items: [
        //   {
        //     title: "Tipos de menú",
        //     url: "type-menu"
        //   },
        //   {
        //     title: "Estructura de menú",
        //     url: "menu-structure"
        //   },
        //   {
        //     title: "Componentes de menú",
        //     url: "component-menu"
        //   }
        // ]
      },
      {
        title: "Cotizaciones",
        url: "proforma-quotes",
        icon: File
      },
      {
        title: "Logistica",
        url: "logistic",
        icon: Truck
      },
      {
        title: "Clientes",
        url: "customer",
        icon: CircleUserRound
      },
      {
        title: "Inventario",
        url: "kardex",
        icon: FileChartLine
      },
      {
        title: "Reportes",
        url: "reports",
        icon: ChartNoAxesCombined
      },
      {
        title: "Comprobantes Electronicos",
        url: "electronic-voucher",
        icon: FileText
      },
      {
        title: "Mi sucursal",
        url: "commerce",
        icon: Store
      },
      {
        title: "Configuración",
        url: "#",
        icon: Settings,
        items: [
          {
            title: "Empresa",
            url: "settings/company"
          },
          {
            title: "Sucursales",
            url: "settings/establishment"
          },
          {
            title: "Colaboradores",
            url: "settings/users"
          },
          {
            title: "Proveedores",
            url: "settings/providers"
          },
          {
            title: "Locales",
            url: "settings/local"
          },
          {
            title: "Tipos de eventos",
            url: "settings/type-events"
          },
          {
            title: "Paquetes",
            url: "settings/package-events"
          },
        ]
      },
    ] 

  }

  const { state } = useSidebar()
  const baseUrl = `/admin/${companyId}`

  const navMainItems = Array.isArray(data.navMain) ? data.navMain.map((item) => {
    const fullItemUrl = item.url.startsWith("#") ? item.url : `${baseUrl}/${item.url}`
    const isActive = fullItemUrl === pathname
    const isParentActive = item.items?.some((subItem) => {
      const fullSubUrl = subItem.url.startsWith("#") ? subItem.url : `${baseUrl}/${subItem.url}`
      return fullSubUrl === pathname
    })

    return {
      ...item,
      url: fullItemUrl,
      isActive: isActive || isParentActive,
      items: item.items?.map((subItem) => {
        const fullSubUrl = subItem.url.startsWith("#") ? subItem.url : `${baseUrl}/${subItem.url}`
        return {
          ...subItem,
          url: fullSubUrl,
          isActive: pathname === fullSubUrl,
        }
      }),
    }
  }) : []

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
