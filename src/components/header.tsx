'use client';

import { Bell, CircleHelp, LogOut, Search, Settings, Eye, CircleUser, Store } from 'lucide-react'
import { useEffect, useState } from "react"
import cookies from "js-cookie"
import { usePathname, useSearchParams } from "next/navigation";
import { useBranchStore } from "@/store/branchStore";
import { Skeleton } from "@/components/ui/skeleton";
import { Branch } from '@/interfaces/branch.interface';
import { SidebarTrigger } from './ui/sidebar';
import { Separator } from './ui/separator';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from './ui/breadcrumb';
import { Button } from './ui/button';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from './ui/dropdown-menu';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';

// Tipos para las notificaciones
interface Notification {
    id: string;
    type: 'reminder' | 'event' | 'alert';
    title: string;
    message: string;
    date: Date;
    read: boolean;
}

function HeaderComponent() {
    const [branch, setBranch] = useState<Branch | null>(null);
    const [company, setCompany] = useState<string>("");
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [dropdownOpen, setDropdownOpen] = useState(false)
    const [notificationsOpen, setNotificationsOpen] = useState(false)
    const [isEmail, setIsEmail] = useState("")
    const [isUser, setIsUser] = useState("");
    const isOpen = useBranchStore((state) => state.isOpen);

    // Estado para las notificaciones
    const [notifications, setNotifications] = useState<Notification[]>([
        {
            id: '1',
            type: 'reminder',
            title: 'Recordatorio',
            message: 'Tienes una reunión con el equipo de ventas',
            date: new Date(),
            read: false
        },
        {
            id: '2',
            type: 'event',
            title: 'Evento mañana',
            message: 'Presentación de resultados trimestrales a las 10:00 AM',
            date: new Date(Date.now() + 86400000), // mañana
            read: false
        },
        {
            id: '3',
            type: 'reminder',
            title: 'Recordatorio',
            message: 'Revisar inventario de productos',
            date: new Date(),
            read: false
        },
        {
            id: '4',
            type: 'event',
            title: 'Evento próximo',
            message: 'Capacitación del personal el viernes',
            date: new Date(Date.now() + 172800000), // pasado mañana
            read: true
        }
    ]);

    const unreadCount = notifications.filter(n => !n.read).length;

    useEffect(() => {
        const user = cookies.get("user");
        if (user) {
          const data = JSON.parse(user ?? "");
          const userBranch = data.company?.firstEstablishment || null;
          const companyIdForUser = data.company?.trade_name || "";
          setCompany(companyIdForUser)
          setBranch(userBranch);
          setIsUser(data.name);
          setIsEmail(data.email)
        }
    }, [pathname, searchParams]);

    const handleLogout = async () => {
        const { clearBranch } = useBranchStore.getState();
        clearBranch();
        // await logout()
        setDropdownOpen(false)
    }

    const markAsRead = (id: string) => {
        setNotifications(prev => 
            prev.map(n => n.id === id ? { ...n, read: true } : n)
        );
    }

    const markAllAsRead = () => {
        setNotifications(prev => 
            prev.map(n => ({ ...n, read: true }))
        );
    }

    const formatDate = (date: Date) => {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const isToday = date.toDateString() === today.toDateString();
        const isTomorrow = date.toDateString() === tomorrow.toDateString();
        
        if (isToday) return 'Hoy';
        if (isTomorrow) return 'Mañana';
        
        return date.toLocaleDateString('es-ES', { 
            day: 'numeric', 
            month: 'short' 
        });
    }

    const getNotificationIcon = (type: string) => {
        switch(type) {
            case 'reminder':
                return '🔔';
            case 'event':
                return '📅';
            case 'alert':
                return '⚠️';
            default:
                return '📌';
        }
    }

    return (
        <>
            <style jsx>{`
                .header-shadow {
                    box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
                }
                
                .button-hover {
                    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                }
                
                .button-hover:hover {
                    transform: translateY(-1px);
                    box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.15);
                }
                
                .avatar-glow {
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }
                
                .avatar-glow:hover {
                    transform: scale(1.05);
                    box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.2);
                }
                
                .dropdown-appear {
                    animation: dropdownAppear 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                }
                
                @keyframes dropdownAppear {
                    from {
                        opacity: 0;
                        transform: scale(0.95) translateY(-10px);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1) translateY(0);
                    }
                }
                
                .popover-smooth {
                    animation: popoverSmooth 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                }
                
                @keyframes popoverSmooth {
                    from {
                        opacity: 0;
                        transform: scale(0.9) translateY(5px);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1) translateY(0);
                    }
                }
                
                .breadcrumb-link {
                    transition: all 0.2s ease-in-out;
                }
                
                .breadcrumb-link:hover {
                    color: #3b82f6;
                    transform: translateX(2px);
                }
                
                .separator-fade {
                    transition: opacity 0.3s ease-in-out;
                }
                
                .view-page-button {
                    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                    background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
                }
                
                .view-page-button:hover {
                    background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
                    transform: translateY(-1px);
                    box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.1);
                }
                
                .help-button {
                    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                }
                
                .help-button:hover {
                    background-color: rgba(59, 130, 246, 0.1);
                    transform: scale(1.05);
                }
                
                .notification-button {
                    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                    position: relative;
                }
                
                .notification-button:hover {
                    background-color: rgba(59, 130, 246, 0.1);
                    transform: scale(1.05);
                }
                
                .notification-badge {
                    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
                }
                
                @keyframes pulse {
                    0%, 100% {
                        opacity: 1;
                    }
                    50% {
                        opacity: 0.8;
                    }
                }
                
                .notification-item {
                    transition: all 0.15s ease-in-out;
                    cursor: pointer;
                }
                
                .notification-item:hover {
                    background-color: rgba(59, 130, 246, 0.05);
                }
                
                .notification-unread {
                    background-color: rgba(59, 130, 246, 0.03);
                }
                
                .dropdown-item {
                    transition: all 0.15s ease-in-out;
                }
                
                .dropdown-item:hover {
                    background-color: rgba(59, 130, 246, 0.05);
                    transform: translateX(4px);
                }
            `}</style>
            
            <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-4 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12 header-shadow bg-white/80 backdrop-blur-sm">
                <div className="flex items-center gap-2 px-4">
                    <SidebarTrigger className="-ml-1 button-hover hover:bg-gray-100 rounded-md" />
                    <Separator orientation="vertical" className="mr-2 h-4 separator-fade" />
                    <Breadcrumb>
                        <BreadcrumbList>
                        
                            <BreadcrumbSeparator className="hidden md:block separator-fade" />
                            <BreadcrumbItem className="hidden md:block">
                                <div className="flex items-center gap-2">
                                    {branch ? (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-8 px-2 view-page-button border-gray-200 text-black font-semibold"
                                        >
                                            <Store className="w-4 h-4 mr-1 transition-transform duration-200 group-hover:scale-110 text-gray-500" />
                                            {branch?.name ? branch.name : <Skeleton className="h-6 w-32 rounded" />}
                                        </Button>
                                    ) : (
                                        <Skeleton className="h-8 w-32 rounded" />
                                    )}
                                </div>
                            </BreadcrumbItem>
                            <BreadcrumbItem>
                                <BreadcrumbPage>
                                    <div className="relative w-96">
                                        {/* <SearchInput /> */}
                                    </div>
                                </BreadcrumbPage>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>
                </div>

                <div className="flex items-center gap-3">
                    {/* Botón de Notificaciones */}
                    <Popover open={notificationsOpen} onOpenChange={setNotificationsOpen}>
                        <PopoverTrigger asChild>
                            <Button 
                                variant="ghost" 
                                size="icon"
                                className="notification-button rounded-full relative"
                            >
                                <Bell className="h-6 w-6 text-gray-700" />
                                {unreadCount > 0 && (
                                    <Badge 
                                        className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-red-500 text-white text-xs notification-badge"
                                    >
                                        {unreadCount}
                                    </Badge>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent 
                            className="w-[380px] p-0 rounded-xl shadow-xl border-gray-200 popover-smooth" 
                            align="end"
                        >
                            <div className="flex items-center justify-between p-4 border-b border-gray-100">
                                <h3 className="font-semibold text-gray-900">Notificaciones</h3>
                                {unreadCount > 0 && (
                                    <Button 
                                        variant="ghost" 
                                        size="sm" 
                                        className="text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50 h-7"
                                        onClick={markAllAsRead}
                                    >
                                        Marcar todas como leídas
                                    </Button>
                                )}
                            </div>
                            
                            <ScrollArea className="h-[400px]">
                                {notifications.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                                        <Bell className="h-12 w-12 text-gray-300 mb-3" />
                                        <p className="text-sm text-gray-500">No tienes notificaciones</p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-gray-100">
                                        {notifications.map((notification) => (
                                            <div
                                                key={notification.id}
                                                className={`notification-item p-4 ${!notification.read ? 'notification-unread' : ''}`}
                                                onClick={() => markAsRead(notification.id)}
                                            >
                                                <div className="flex gap-3">
                                                    {/* <div className="flex-shrink-0 text-2xl mt-0.5">
                                                        {getNotificationIcon(notification.type)}
                                                    </div> */}
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-start justify-between gap-2 mb-1">
                                                            <p className="text-sm font-semibold text-gray-900">
                                                                {notification.title}
                                                            </p>
                                                            {!notification.read && (
                                                                <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1.5"></div>
                                                            )}
                                                        </div>
                                                        <p className="text-sm text-gray-600 mb-2 leading-relaxed">
                                                            {notification.message}
                                                        </p>
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                                                                {formatDate(notification.date)}
                                                            </span>
                                                            <span className="text-xs text-gray-400">
                                                                {notification.date.toLocaleTimeString('es-ES', { 
                                                                    hour: '2-digit', 
                                                                    minute: '2-digit' 
                                                                })}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </ScrollArea>
                            
                            {notifications.length > 0 && (
                                <div className="p-3 border-t border-gray-100">
                                    <Button 
                                        variant="ghost" 
                                        className="w-full text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                    >
                                        Ver todas las notificaciones
                                    </Button>
                                </div>
                            )}
                        </PopoverContent>
                    </Popover>

                    <Popover>
                        <PopoverTrigger asChild>
                            <Button 
                                variant="ghost" 
                                size="icon"
                                className="help-button rounded-full shadow-4xl"
                            >
                                <CircleHelp className="h-8 w-8 text-black" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="bg-gray-900 text-white text-sm font-medium p-3 rounded-xl shadow-xl border-0 w-48 popover-smooth">
                            <div className="flex items-start gap-2">
                                <CircleHelp className="h-4 w-4 mt-0.5 text-blue-400 flex-shrink-0" />
                                <p className="leading-relaxed">
                                    Puedes enviarnos un mensaje para resolver tus dudas.
                                </p>
                            </div>
                        </PopoverContent>
                    </Popover>

                    <div className="flex justify-start gap-4 items-center">

                        <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="p-0 rounded-full" onClick={() => setDropdownOpen(true)}>
                                    {isUser ? (
                                        <Avatar className="h-10 w-10 cursor-pointer avatar-glow">
                                            <AvatarFallback className="font-semibold bg-black text-white border-2">
                                                {isUser?.charAt(0).toUpperCase() || ''}
                                            </AvatarFallback>
                                        </Avatar>
                                    ) : (
                                        <Skeleton className="h-10 w-10 rounded-full" />
                                    )}
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-[280px] mt-4 rounded-xl shadow-xl border-gray-200 dropdown-appear" align="end">
                                <DropdownMenuLabel className="p-4">
                                    <div className="flex justify-start gap-3 items-center">
                                        <Avatar className="h-10 w-10">
                                            <AvatarFallback className="font-semibold bg-black text-white text-lg">
                                                {isUser?.charAt(0).toUpperCase() || ''}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="flex flex-col space-y-1">
                                            <p className="text-sm font-semibold leading-none text-gray-900">{isUser}</p>
                                            <p className="text-xs text-gray-500 leading-none">{isEmail}</p>
                                        </div>
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator className="bg-gray-100" />
                                <DropdownMenuItem className="cursor-pointer text-gray-600 font-medium p-3 dropdown-item rounded-lg mx-1">
                                    <CircleUser size={18} className="text-gray-500 mr-3" /> 
                                    Cuenta
                                </DropdownMenuItem>
                                <DropdownMenuItem className="cursor-pointer text-gray-600 font-medium p-3 dropdown-item rounded-lg mx-1 mb-1" onClick={handleLogout}>
                                    <LogOut size={18} className="text-gray-500 mr-3" /> 
                                    Salir
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </header>
        </>
    )
}

export default HeaderComponent