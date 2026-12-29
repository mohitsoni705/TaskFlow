import api from "./api.ts" ;

export const loginUser:any = ({name , email , password}:any)=>api.post("/login",{
    name,
    email,
    password
})
export const signup:any = ({name , email , password}:any)=>api.post("/signup",{
    name,
    email,
    password
})
export const updateUser:any = ({name}:any)=>api.patch(`/auth/update`,{
    name,
})
export const requestEmailChange:any = (email:string)=>api.post("/auth/email-change/request", { email });
export const verifyEmailChange:any = (otp:string)=>api.post("/auth/email-change/verify", { otp });
export const deleteAccount:any = ()=>api.delete("/auth/account");
