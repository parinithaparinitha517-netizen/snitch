import {setError, setLoading, setUser} from '../state/auth.slice.js'
import { login, register } from '../services/auth.services.js'
import { useDispatch } from 'react-redux'

function getErrorMessage(error, fallback) {
    const validationErrors = error.response?.data?.errors
    if (Array.isArray(validationErrors)) {
        const messages = validationErrors
            .map((validationError) => validationError.msg || validationError)
            .filter((message) => typeof message === 'string')

        if (messages.length > 0) {
            return messages.join(', ')
        }
    }

    return error.response?.data?.message || fallback
}

export const useAuth=()=>{
    const dispatch=useDispatch()
    async function Handleregister({email,contact,fullname,password,isSeller=false}){
        dispatch(setLoading(true))
        dispatch(setError(null))

        try {
            const data=await register({email,contact,password,fullname,isSeller})
            dispatch(setUser(data.user))
            return data
        } catch (error) {
            dispatch(setError(getErrorMessage(error, 'Unable to create your account. Please try again.')))
            throw error
        } finally {
            dispatch(setLoading(false))
        }
    }

    async function Handlelogin({email,password}){
        dispatch(setLoading(true))
        dispatch(setError(null))

        try {
            const data=await login({email,password})
            dispatch(setUser(data.user))
            return data
        } catch (error) {
            dispatch(setError(getErrorMessage(error, 'Unable to sign in. Please try again.')))
            throw error
        } finally {
            dispatch(setLoading(false))
        }
    }

    return{Handleregister,Handlelogin}

}
