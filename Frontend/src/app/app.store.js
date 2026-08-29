import { configureStore } from "@reduxjs/toolkit";
import authReducer from '../app/feauture/auth/state/auth.slice.js'
export const store=configureStore({
    reducer:{
        auth:authReducer
    },

    
})