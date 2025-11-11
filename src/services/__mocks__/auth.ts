export const loginService = jest.fn(async (email: string, password: string) => {
  if (email === "admin@test.com" && password === "123456") {
    return { token: "fake-token" }
  }
  throw new Error("Credenciales inválidas")
})
