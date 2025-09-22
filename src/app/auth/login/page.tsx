"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Eye, EyeOff } from "lucide-react"
import BannerLogin from "./_components/BannerLogin"
import clsx from "clsx"
import { Loading } from "@/components/loading"
import { customToast } from "@/components/ui/custom-toast"
import Cookies from "js-cookie"


export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(false)
  const [pending, setPending] = useState(false);
  const [isDisable, setIsDisable] = useState(true);


    useEffect(() => {
            if ( email !== '' && password !== '' ) {
                setIsDisable(false);
            } else {
                setIsDisable(true);
            }
    }, [email, password])

    const handleSubmit = async (e: React.FormEvent) => {
        console.log("enviando")
        e.preventDefault()

        if ( email === '' || password === '' ) {
            return customToast.error({
                title: "Error al iniciar sesión",
                description: `Debe ingresar correo y contraseña para iniciar sesión`,
            })
        } 

        const params = {
            email,
            password
        };

        try {
            const endpoint = process.env.NODE_ENV === 'production'
                ? process.env.NEXT_PUBLIC_ENDPOINT_API_PROD
                : process.env.NEXT_PUBLIC_ENDPOINT_API_DEV;

            const response = await fetch(`${endpoint}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(params),
            });

            const data = await response.json();

            if (response.status === 500) {
                setPending(false);
                return customToast.error({
                    title: "Error al iniciar sesión",
                    description: `${data.message}, vuelve a intentarlo`,
                })
            }

         
            setPending(true);
            const token = data.data.token;
            const uuid = data.data.user;
            const refreshToken = data.data.refreshToken;

            const user = JSON.stringify(data.data.user);
            const expiresInMinutes = 120;
            const expiresAt = new Date();

            expiresAt.setMinutes(expiresAt.getMinutes() + expiresInMinutes);

            Cookies.set('authtoken', token, { expires: expiresAt });
            Cookies.set('authtoken_expires', expiresAt.toISOString(), { expires: expiresAt });
            Cookies.set('refreshToken', refreshToken, { expires: expiresAt });
            Cookies.set('user', user, { expires: expiresAt })

            if (uuid.company && uuid.company.id) {
                if ( uuid.role_id === 1 || uuid.role_id === 2 ) {
                    window.location.replace(`/admin/${uuid.company.id}/branch-management`);
                } else {
                    window.location.replace(`/admin/${uuid.company.id}/event-quote`);
                }
            }
        } catch ( error ) {
            customToast.error({
                title: "Error al iniciar sesión",
                description: `Ocurrió un problema al intentar iniciar sesión. Por favor, inténtalo de nuevo.`,
            })
            setPending(false)
        }

    }

    return (
        <div className="min-h-screen flex">
            <div className="flex-1 bg-white flex items-center justify-center p-8">
                <div className="w-full max-w-md space-y-8">
                <div className="text-center space-y-2">
                    <h1 className="text-3xl font-bold text-black">Iniciar sesión</h1>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                        <Label htmlFor="email" className="text-sm font-semibold text-black">
                            Correo
                        </Label>
                        <Input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                        />
                        </div>

                        <div className="space-y-2">
                        <Label htmlFor="password" className="text-sm font-semibold text-black">
                            Contraseña
                        </Label>
                        <div className="relative">
                            <Input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-black"
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                        </div>

                        <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                            <Checkbox
                            id="remember"
                            checked={rememberMe}
                            onCheckedChange={(checked) => setRememberMe(checked === true)}
                            />
                            <Label htmlFor="remember" className="text-sm text-black">
                            Recuérdame
                            </Label>
                        </div>
                        </div>

                        <Button 
                            type="submit"
                            className={clsx({
                                "w-full mt-4 h-12  rounded-xl text-center" : !pending && !isDisable, 
                                "bg-black/100 text-white border-gray-200  rounded-xl h-12 mt-4 w-full" : pending || isDisable
                            })}
                        >
                            { pending ? (
                                <Loading
                                    description="Ingresando"
                                />
                            ) : (
                                "Ingresar"
                            )}
                        </Button>

                        <div className="text-center">
                            <button className="text-sm text-gray-600 hover:text-black">¿Olvidaste tu contraseña?</button>
                        </div>
                </form>
                </div>
            </div>

            <div className="flex-1 bg-black flex items-center justify-center p-8 relative overflow-hidden">

                <div className="absolute top-8 right-8">
                <div className="text-white text-xl font-bold">Catering</div>
                </div>

                <BannerLogin />
            </div>
        </div>
    )
}
