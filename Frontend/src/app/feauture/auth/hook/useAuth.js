import {setError,setLoading,setUser} from '../state/auth.slice.js'
import { register } from '../services/auth.services.js'
import { useDispatch } from 'react-redux'
export const useAuth=()=>{
    const dispatch=useDispatch()
    async function Handleregister({email,contact,fullname,password,isSeller=false}){
        const data=await register({email,contact,password,fullname,isSeller})
        dispatch(setUser(data.user))
    }
 return{Handleregister}

}