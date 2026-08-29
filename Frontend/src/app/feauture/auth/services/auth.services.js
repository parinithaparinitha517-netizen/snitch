import axios from 'axios'
const authApiInstance=axios.create({
    baseURL:"http://localhost:3000/api/auth",
    withCredentials:true,
})
export async function register({email,contact,fullname,password,isSeller}){
    const response=await authApiInstance("/register",{eamil,contact,fullname,password,isSeller})

    return response.data
}
